import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire("/app/package.json");
const { chromium } = require("playwright-core");
const { getDocument } = await import("/app/node_modules/pdfjs-dist/legacy/build/pdf.mjs");
const origin = process.env.GCV_PILOT_TEST_ORIGIN ?? "http://localhost:3000";
const input = [];
for await (const piece of process.stdin) input.push(piece);
const [account] = JSON.parse(Buffer.concat(input).toString("utf8"));
assert.match(account.email, /^piloto-gcv-[a-f0-9]+-1@example\.test$/);

const browser = await chromium.launch({ headless: true, chromiumSandbox: true });
try {
    const page = await browser.newPage({ acceptDownloads: true, viewport: { width: 1600, height: 960 } });
    page.setDefaultTimeout(45_000);
    await page.goto(origin + "/auth");
    await page.getByLabel("Correo electrónico", { exact: true }).fill(account.email);
    await page.getByLabel("Contraseña", { exact: true }).fill(account.password);
    await page.getByRole("button", { name: "Entrar a mi perfil" }).click();
    await page.waitForURL("**/generator");
    const cookies = await page.context().cookies(origin);
    assert.ok(cookies.some((cookie) => cookie.name === "GCV_SESSION" && cookie.httpOnly && cookie.secure));

    const initial = await page.evaluate(async () => {
        const prefix = "/api/backend/api";
        const profile = await fetch(prefix + "/auth/me").then((response) => response.json());
        const headers = { "X-CV-Session": profile.sessionKey };
        const request = async (path, payload) => {
            if (payload === undefined) {
                const response = await fetch(prefix + path, { headers });
                if (!response.ok) throw new Error(path + " HTTP " + response.status);
                return response.json();
            }
            const { csrf } = await fetch(prefix + "/auth/csrf").then((response) => response.json());
            const response = await fetch(prefix + path, {
                method: "POST",
                headers: { ...headers, "X-CSRF-TOKEN": csrf, "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!response.ok) throw new Error(path + " HTTP " + response.status);
            return response.json();
        };
        const wallet = await request("/wallet/purchase/status");
        if (wallet.available !== false) throw new Error("Las compras están habilitadas.");
        const cv = await request("/cv/me");
        if (!cv.experience.length) {
            const tags = await request("/tags");
            if (!tags.some(({ name }) => name === "Backend")) {
                await request("/tags", { name: "Backend", colorCode: "#4367a3" });
            }
            await request("/cv/me", {
                ...cv,
                templateType: "ORIGINAL",
                header: { ...cv.header, title: "Ingeniería de software", includePhoto: false },
                experience: [
                    {
                        id: "exp-demo-1", company: "Empresa de prueba", title: "Desarrollo de API",
                        startMonth: "Marzo", startYear: "2025", isCurrent: true,
                        tags: ["Backend"], description: "<p>Desarrollo de un catálogo ficticio y pruebas de integración.</p>",
                    },
                    {
                        id: "exp-demo-2", company: "Segunda experiencia", title: "Docencia",
                        startMonth: "Enero", startYear: "2024", endMonth: "Febrero", endYear: "2025",
                        tags: [], description: "<p>Taller de tecnologías web.</p>",
                    },
                ],
            });
        }
        return profile.user.downloadCredits;
    });
    assert.ok(initial >= 3);
    await page.reload();
    const filter = page.getByRole("button", { name: "Etiquetas del CV", exact: true });
    await filter.click();
    await page.getByRole("button", { name: "Backend", exact: true }).click();
    await filter.click();
    const source = page.locator(".cv-print-source");
    assert.equal(await source.getByText("Segunda experiencia", { exact: true }).count(), 0);
    assert.equal(await source.getByText("Empresa de prueba", { exact: true }).count(), 1);

    let balance = initial;
    for (const [label, css] of [["Original", "original"], ["Harvard", "harvard"], ["FAANG", "faang"]]) {
        await page.getByRole("button", { name: "Configuración", exact: true }).click();
        await page.getByRole("tab", { name: "Formato", exact: true }).click();
        await page.getByRole("button", { name: label, exact: true }).click();
        await page.keyboard.press("Escape");
        await page.getByRole("dialog").waitFor({ state: "detached" });
        await source.locator(".cv-" + css).waitFor({ state: "attached" });
        await page.locator('.cv-preview-page [aria-busy="false"] figure').first().waitFor();

        const pending = page.waitForEvent("download", { timeout: 65_000 });
        await page.getByRole("button", { name: `Exportar PDF (${balance})`, exact: true }).click();
        const download = await pending;
        const pdf = await readFile(await download.path());
        assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
        const task = getDocument({ data: new Uint8Array(pdf) });
        try {
            const rendered = await task.promise;
            const first = await rendered.getPage(1);
            assert.ok(Math.abs(first.view[2] - 595.28) < 1 && Math.abs(first.view[3] - 841.89) < 1);
            const text = (await first.getTextContent()).items.map((item) => item.str).join(" ");
            assert.match(text, /Empresa de prueba/);
            assert.doesNotMatch(text, /Segunda experiencia/);
        } finally {
            await task.destroy();
        }
        balance--;
        await page.getByRole("button", { name: `Exportar PDF (${balance})`, exact: true }).waitFor();
        console.log(`${label}: PDF A4 descargado con la etiqueta aplicada. Saldo ${balance}.`);
    }
    console.log("Sesión segura, vista previa y descargas verificadas. Compra y recarga desactivadas.");
} finally {
    await browser.close();
}
