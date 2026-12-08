import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { compileFunction } from "node:vm";
import ts from "typescript";
import * as limits from "../lib/request-rate-limit.ts";
import * as deadlines from "../lib/until-aborted.ts";

const require = createRequire(import.meta.url);
const backend = {
    backendRequestHeaders: (request) => new Headers(request.headers),
    backendUrl: (path) => "http://spring.invalid" + path,
    sessionCookie: "GCV_SESSION",
};

function loadRoute(path, { fetch, now, env = {}, modules = {} }) {
    const file = new URL(path, import.meta.url);
    const source = readFileSync(file, "utf8");
    const { outputText } = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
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
        route, (name) => dependencies[name] ?? require(name), fetch, { now }, { env },
        { warn: () => {}, error: () => {} },
    );
    return route.POST;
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
