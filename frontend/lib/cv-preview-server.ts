import { createCanvas } from "@napi-rs/canvas";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { CvPrintLink, CvPrintPage } from "./cv-print";

export async function renderCvPreview(pdf: Uint8Array, signal: AbortSignal): Promise<CvPrintPage[]> {
    signal.throwIfAborted();
    const task = getDocument({ data: new Uint8Array(pdf) });
    const cancel = () => { void task.destroy().catch(() => {}); };
    signal.addEventListener("abort", cancel, { once: true });
    try {
        const document = await task.promise;
        const pages: CvPrintPage[] = [];

        for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
            signal.throwIfAborted();
            const page = await document.getPage(pageNumber);
            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
            const canvasContext = canvas.getContext("2d") as unknown as CanvasRenderingContext2D;
            await page.render({ canvas: null, canvasContext, viewport }).promise;

            const links: CvPrintLink[] = [];
            for (const annotation of await page.getAnnotations()) {
                if (typeof annotation.url !== "string" || !/^https?:\/\//i.test(annotation.url) || !annotation.rect) continue;
                const [left, bottom, right, top] = annotation.rect;
                const [x1, y1] = viewport.convertToViewportPoint(left, bottom);
                const [x2, y2] = viewport.convertToViewportPoint(right, top);
                links.push({
                    url: annotation.url,
                    x: Math.min(x1, x2) / canvas.width,
                    y: Math.min(y1, y2) / canvas.height,
                    width: Math.abs(x2 - x1) / canvas.width,
                    height: Math.abs(y2 - y1) / canvas.height,
                });
            }

            const image = await canvas.encode("webp", 92);
            pages.push({ image: `data:image/webp;base64,${image.toString("base64")}`, links });
            page.cleanup();
        }
        return pages;
    } finally {
        signal.removeEventListener("abort", cancel);
        await task.destroy();
    }
}
