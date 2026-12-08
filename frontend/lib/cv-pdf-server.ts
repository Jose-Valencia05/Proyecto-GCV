import { constants } from "node:fs";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { chromium, type Browser } from "playwright-core";
import sanitizeHtml from "sanitize-html";
import { cvTextTags } from "./cv-rich-text";
import { originalFooterStyles, type CvPrintLayout } from "./cv-print";

const assetsDirectory = path.join(process.cwd(), "public", "cv");
const fontNames = ["playfair-display.woff2", "source-sans-3.woff2", "source-sans-3-italic.woff2"];
let printBrowser: Promise<Browser> | undefined;

export function sanitizeCvPdfHtml(html: string) {
    return sanitizeHtml(html, {
        allowedTags: ["div", "span", "img", "svg", "path", ...cvTextTags],
        allowedAttributes: {
            "*": ["class"],
            div: ["style"],
            a: ["href", "aria-label"],
            img: ["src", "alt"],
            ol: ["start"],
            svg: ["width", "height", "viewBox", "fill"],
            path: ["d", "fill-rule"],
        },
        allowedClasses: { "*": [/^[a-zA-Z][a-zA-Z0-9_-]*$/] },
        allowedStyles: { div: { width: [/^(?:[0-9]{1,2}(?:\.[0-9]+)?|100)%$/] } },
        allowedSchemes: ["http", "https", "mailto", "tel"],
        allowedSchemesByTag: { img: ["data"] },
        allowProtocolRelative: false,
        parser: { lowerCaseAttributeNames: false },
        exclusiveFilter: (frame) => frame.tag === "img" && !/^data:image\/png;base64,[\w+/]+=*$/i.test(frame.attribs.src ?? ""),
    });
}

async function getPrintStyles() {
    const [css, fonts] = await Promise.all([
        readFile(path.join(assetsDirectory, "document.css"), "utf8"),
        Promise.all(fontNames.map((font) => readFile(path.join(assetsDirectory, "fonts", font)))),
    ]);
    return fontNames.reduce((stylesheet, name, index) =>
        stylesheet.replace(`/cv/fonts/${name}`, `data:font/woff2;base64,${fonts[index].toString("base64")}`), css);
}

async function browserExecutable() {
    if (process.env.CV_PDF_CHROMIUM_EXECUTABLE) return process.env.CV_PDF_CHROMIUM_EXECUTABLE;
    if (process.platform !== "win32") return undefined;

    const candidates = [process.env.ProgramW6432, process.env.ProgramFiles, process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA]
        .filter((directory): directory is string => Boolean(directory))
        .flatMap((directory) => ["Google/Chrome/Application/chrome.exe", "Microsoft/Edge/Application/msedge.exe"]
            .map((executable) => path.join(directory, executable)));

    for (const executable of candidates) {
        try {
            await access(executable, constants.F_OK);
            return executable;
        } catch {
            continue;
        }
    }
    return undefined;
}

function getPrintBrowser() {
    if (printBrowser) return printBrowser;
    const launch = browserExecutable().then(async executablePath => {
        const browser = await chromium.launch({ executablePath, headless: true, chromiumSandbox: true, timeout: 15_000 });
        browser.once("disconnected", () => {
            if (printBrowser === launch) printBrowser = undefined;
        });
        return browser;
    }).catch(error => {
        if (printBrowser === launch) printBrowser = undefined;
        throw error;
    });
    printBrowser = launch;
    return launch;
}

export function resetPrintBrowser() {
    const stalled = printBrowser;
    printBrowser = undefined;
    void stalled?.then(browser => browser.close()).catch(() => {});
}

export async function renderCvPdf(html: string, layout: CvPrintLayout, signal: AbortSignal) {
    const content = sanitizeCvPdfHtml(html);
    if (!/^<div class="cv-document cv-(?:original cv-template-wrapper|harvard|faang)">/.test(content)) {
        throw new Error("Falta el contenido de la plantilla");
    }
    signal.throwIfAborted();
    const [styles, browser] = await Promise.all([getPrintStyles(), getPrintBrowser()]);
    signal.throwIfAborted();
    const context = await browser.newContext({ javaScriptEnabled: false, serviceWorkers: "block" });
    let closing: Promise<void> | undefined;
    const close = () => closing ??= context.close();
    const abort = () => { void close().catch(() => {}); };
    signal.addEventListener("abort", abort, { once: true });
    let timeout: NodeJS.Timeout | undefined;
    try {
        signal.throwIfAborted();
        await context.route("**/*", (route) => route.abort());
        const page = await context.newPage();
        await page.emulateMedia({ media: "print" });
        await page.setContent(`<!doctype html><html lang="es"><head><meta charset="utf-8">
            <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'">
            <title>Currículum</title><style>html,body{margin:0;background:white}${styles}</style></head>
            <body${layout === "compact" ? ' class="cv-print-compact"' : ""}>${content}</body></html>`, { waitUntil: "load", timeout: 15_000 });
        const footer = await page.evaluate(() => {
            const element = document.querySelector(".cv-original .cv-footer");
            return element ? {
                name: element.querySelector(".cv-footer-text")?.textContent ?? "",
                year: element.querySelector(".cv-footer-gold")?.textContent ?? "",
            } : null;
        });
        if (footer) await page.evaluate((rules) => {
            const style = document.createElement("style");
            style.textContent = rules;
            document.head.append(style);
        }, originalFooterStyles(footer.name, footer.year));
        const pdf = async () => {
            await page.evaluate(() => document.fonts.ready.then(() => undefined));
            return page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true });
        };
        const deadline = new Promise<never>((_, reject) => {
            timeout = setTimeout(() => reject(new Error("La impresión excedió el tiempo máximo")), 25_000);
        });
        return await Promise.race([pdf(), deadline]);
    } finally {
        signal.removeEventListener("abort", abort);
        clearTimeout(timeout);
        await close();
    }
}
