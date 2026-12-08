import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { compileFunction } from "node:vm";
import ts from "typescript";
import * as limits from "../lib/request-rate-limit.ts";
import * as deadlines from "../lib/until-aborted.ts";
import * as richText from "../lib/cv-rich-text.ts";

const require = createRequire(import.meta.url);
const backend = {
    backendRequestHeaders: (request) => new Headers(request.headers),
    backendUrl: (path) => "http://spring.invalid" + path,
    sessionCookie: "GCV_SESSION",
};

function loadModule(path, { fetch, now, env = {}, modules = {} }) {
    const file = new URL(path, import.meta.url);
    const source = readFileSync(file, "utf8");
    const { outputText } = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    });
    const dependencies = {
        "@/lib/backend-server": backend,
        "@/lib/request-rate-limit": limits,
        "@/lib/until-aborted": deadlines,
        ...modules,
    };
    const route = {};
    const compile = compileFunction(outputText, ["exports", "require", "fetch", "performance", "process", "console"], {
        filename: file.pathname,
    });
    compile(
        route, (name) => dependencies[name] ?? require(name), fetch, { now }, { env, cwd: process.cwd },
        { warn: () => {}, error: () => {} },
    );
    return route;
}

const cvInput = loadModule("../lib/cv-api-input.ts", { modules: { "./cv-rich-text": richText } });

function loadRoute(path, options) {
    return loadModule(path, { ...options, modules: { "@/lib/cv-api-input": cvInput, ...options.modules } }).POST;
}

test("registration applies the origin and service limits with Retry-After", async () => {
    let clock = 1_000;
    let forwarded = 0;
    const post = loadRoute("../app/api/backend/[...path]/route.ts", {
        now: () => clock,
        env: { CV_TRUST_TAILSCALE_PROXY: "true" },
        fetch: async () => {
            forwarded++;
            return Response.json({}, { status: 201 });
        },
    });
    const register = (address) => post(new Request("https://gcv.example/api/backend/api/auth/register", {
        method: "POST", headers: { "X-Forwarded-For": address },
    }), { params: Promise.resolve({ path: ["api", "auth", "register"] }) });

    for (let i = 0; i < 5; i++) assert.equal((await register("192.0.2.1")).status, 201);
    const originLimit = await register("192.0.2.1");
    assert.equal(originLimit.status, 429);
    assert.equal(originLimit.headers.get("Retry-After"), "600");
    for (let i = 2; i <= 26; i++) assert.equal((await register(`192.0.2.${i}`)).status, 201);
    const serviceLimit = await register("192.0.2.27");
    assert.equal(serviceLimit.status, 429);
    assert.equal(serviceLimit.headers.get("Retry-After"), "600");
    assert.equal(forwarded, 30);
    clock += 600_000;
    assert.equal((await register("192.0.2.1")).status, 201);
});

test("login and password confirmation share an origin limit apart from registration", async () => {
    const post = loadRoute("../app/api/backend/[...path]/route.ts", {
        now: () => 1_000,
        env: { CV_TRUST_TAILSCALE_PROXY: "true" },
        fetch: async () => Response.json({}, { status: 401 }),
    });
    const auth = (operation, address) => post(new Request("https://gcv.example/api/backend/api/auth/" + operation, {
        method: "POST", headers: { "X-Forwarded-For": address },
    }), { params: Promise.resolve({ path: ["api", "auth", operation] }) });

    for (let i = 0; i < 12; i++) assert.equal((await auth("login", "192.0.2.1")).status, 401);
    const response = await auth("password", "192.0.2.1");
    assert.equal(response.status, 429);
    assert.equal(response.headers.get("retry-after"), "600");
    assert.equal((await auth("register", "192.0.2.1")).status, 401);
    assert.equal((await auth("login", "192.0.2.2")).status, 401);
});

test("the server sanitizes rich text before passing edited records to Spring", async () => {
    const outputs = [];
    const post = loadRoute("../app/api/backend/[...path]/route.ts", {
        now: () => 1_000,
        fetch: async (_, options) => {
            outputs.push(JSON.parse(options.body));
            return Response.json({});
        },
    });
    const save = (path, data) => post(new Request("https://gcv.example/api/backend/" + path.join("/"), {
        method: "POST",
        body: JSON.stringify(data),
    }), { params: Promise.resolve({ path }) });
    const description = '<p style="color: red"><strong>Desarrollo</strong></p><button>Etiqueta</button>';
    assert.equal((await save(["api", "cv", "me"], { experience: [{ description }] })).status, 200);
    assert.equal((await save(["api", "summaries"], { content: description })).status, 200);
    assert.deepEqual(outputs, [
        { experience: [{ description: "<p><strong>Desarrollo</strong></p>Etiqueta" }] },
        { content: "<p><strong>Desarrollo</strong></p>Etiqueta" },
    ]);
});

test("the PDF HTML sanitizer keeps text formatting and uses the narrow image policy", () => {
    const { sanitizeCvPdfHtml } = loadModule("../lib/cv-pdf-server.ts", {
        modules: { "./cv-rich-text": richText, "./cv-print": {} },
    });
    const html = '<div class="cv-document cv-harvard"><p><strong>Desarrollo</strong></p>'
        + '<ol start="2"><li>Pruebas</li></ol><button>Etiqueta</button>'
        + '<img src="https://example.test/asset.png" alt="Prueba" /></div>';
    assert.equal(sanitizeCvPdfHtml(html), '<div class="cv-document cv-harvard"><p><strong>Desarrollo</strong></p>'
        + '<ol start="2"><li>Pruebas</li></ol>Etiqueta</div>');
});

test("writes reuse the CSRF token until Spring explicitly rejects it", async () => {
    let fetches = 0;
    let writes = 0;
    let reject = false;
    const { backendFetch } = loadModule("../lib/session-http.ts", {
        fetch: async (url, init) => {
            if (url.endsWith("/auth/csrf")) return Response.json({ csrf: String(++fetches) });
            writes++;
            assert.equal(init.headers.get("X-CSRF-TOKEN"), String(fetches));
            if (reject) {
                reject = false;
                return new Response(null, { status: 403, headers: { "X-CSRF-Invalid": "1" } });
            }
            return new Response(null, { status: 204 });
        },
    });
    const write = () => backendFetch("/api/summaries", { method: "POST", body: "{}" }, "account-test");
    await Promise.all([write(), write()]);
    assert.equal(fetches, 1);
    reject = true;
    assert.equal((await write()).status, 204);
    assert.equal(fetches, 2);
    assert.equal(writes, 4);
});

test("preview and download limits are independent per account and previews keep the balance", async () => {
    let clock = 1_000;
    let credits = 8;
    let charges = 0;
    let previewTimesOut = false;
    const post = loadRoute("../app/api/pdf/route.ts", {
        now: () => clock,
        fetch: async (url, options) => {
            const sessionKey = options.headers.get("X-CV-Session");
            if (url.endsWith("/auth/me")) {
                return Response.json({ sessionKey, user: { id: sessionKey.startsWith("account-1") ? 1 : 2, downloadCredits: credits } });
            }
            assert.ok(url.endsWith("/wallet/consume"));
            charges++;
            return Response.json({ downloadCredits: --credits });
        },
        modules: {
            "@/lib/session-http": { csrfHeader: "X-CSRF-TOKEN", sessionHeader: "X-CV-Session" },
            "@/lib/cv-pdf-server": { renderCvPdf: async () => new Uint8Array([37, 80, 68, 70]), resetPrintBrowser: () => {} },
            "@/lib/cv-preview-server": {
                renderCvPreview: async () => {
                    if (previewTimesOut) throw new DOMException("Preview deadline", "TimeoutError");
                    return [{ image: "data:image/webp;base64,cHJldmlldw==", links: [] }];
                },
            },
        },
    });
    const pdf = (mode, sessionKey = "account-1") => post(new Request(`https://gcv.example/api/pdf?mode=${mode}`, {
        method: "POST",
        headers: {
            Cookie: "GCV_SESSION=test", "X-CV-Session": sessionKey, "X-CSRF-TOKEN": "test", "Content-Type": "text/html",
        },
        body: "<div>CV de prueba</div>",
    }));

    previewTimesOut = true;
    const timeouts = await Promise.all([pdf("preview"), pdf("preview")]);
    assert.deepEqual(timeouts.map((response) => response.status), [504, 504]);
    previewTimesOut = false;
    for (let i = 2; i < 24; i++) assert.equal((await pdf("preview")).status, 200);
    const previewLimit = await pdf("preview", "account-1-fresh-session");
    assert.equal(previewLimit.status, 429);
    assert.equal(previewLimit.headers.get("Retry-After"), "60");
    assert.equal((await pdf("preview", "account-2")).status, 200);
    assert.equal(charges, 0);
    assert.equal(credits, 8);

    for (let i = 0; i < 6; i++) {
        const download = await pdf("download");
        assert.equal(download.status, 200);
        assert.equal(download.headers.get("X-Download-Credits"), String(7 - i));
    }
    const downloadLimit = await pdf("download");
    assert.equal(downloadLimit.status, 429);
    assert.equal(downloadLimit.headers.get("Retry-After"), "60");
    assert.equal(charges, 6);
    clock += 60_000;
    assert.equal((await pdf("preview")).status, 200);
    assert.equal(credits, 2);
});
