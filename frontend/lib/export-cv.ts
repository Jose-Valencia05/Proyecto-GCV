import { readApiJson } from "./api-response";
import { sessionFetch } from "./session-http";
import type { CvPrintLayout, CvPrintPage } from "./cv-print";

let exportRouteReady: Promise<void> | undefined;

export function prepareCvExport() {
    if (process.env.NODE_ENV !== "development") return;
    // Compile the route before the first click so a development reload can't interrupt that download.
    exportRouteReady ??= fetch("/api/pdf", { method: "HEAD" }).then(() => undefined, () => {
        exportRouteReady = undefined;
    });
    return exportRouteReady;
}

async function embedPhoto(source: HTMLImageElement, output: HTMLImageElement, signal?: AbortSignal) {
    try {
        const timeout = AbortSignal.timeout(10_000);
        const response = await fetch(source.currentSrc || source.src, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
        if (!response.ok) throw new Error("Photo unavailable");
        const bitmap = await createImageBitmap(await response.blob());
        const maxDimension = 600;
        const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        try {
            const context = canvas.getContext("2d");
            if (!context) throw new Error("Canvas unavailable");
            context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            output.removeAttribute("srcset");
            output.src = canvas.toDataURL("image/png");
        } finally {
            bitmap.close();
        }
    } catch {
        signal?.throwIfAborted();
        throw new Error("No se pudo incorporar la fotografía. Vuelve a subirla o desactívala para exportar.");
    }
}

async function requestCvPdf(sessionKey: string, layout: CvPrintLayout, mode: "preview" | "download", signal?: AbortSignal) {
    const preview = document.querySelector<HTMLDivElement>(".cv-print-source > .cv-document");
    if (!preview) throw new Error("La vista previa todavía no está lista.");
    const copy = preview.cloneNode(true) as HTMLDivElement;
    const source = preview.querySelector<HTMLImageElement>(".header-photo img");
    const photo = copy.querySelector<HTMLImageElement>(".header-photo img");
    if (source && photo) await embedPhoto(source, photo, signal);
    await prepareCvExport();

    const params = new URLSearchParams({ mode, layout });
    return sessionFetch(`/api/pdf?${params}`, {
        method: "POST",
        headers: { "Content-Type": "text/html; charset=UTF-8" },
        body: copy.outerHTML,
        signal,
    }, sessionKey);
}

export async function previewCv(sessionKey: string, layout: CvPrintLayout, signal: AbortSignal) {
    const response = await requestCvPdf(sessionKey, layout, "preview", signal);
    if (response.status === 503) throw new Error("El generador está ocupado. Espera un momento y vuelve a intentarlo.");
    if (response.status === 504) throw new Error("La vista previa tardó demasiado. Inténtalo de nuevo.");
    return readApiJson<{ pages: CvPrintPage[] }>(response, "No se pudo preparar la vista previa.");
}

export async function exportCv(sessionKey: string, layout: CvPrintLayout) {
    const response = await requestCvPdf(sessionKey, layout, "download");
    if (response.status === 402) return null;
    if (!response.ok) await readApiJson<never>(response, "No se pudo descargar el CV.");
    const credits = response.headers.get("X-Download-Credits");
    if (credits === null || !/^\d+$/.test(credits) || !response.headers.get("Content-Type")?.startsWith("application/pdf")) {
        throw new Error("El servidor no devolvió un PDF válido.");
    }
    return { blob: await response.blob(), downloadCredits: Number(credits) };
}
