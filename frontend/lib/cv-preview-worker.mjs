import { createCanvas } from "@napi-rs/canvas";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { parentPort, workerData } from "node:worker_threads";

async function renderPages(pdf) {
    const task = getDocument({ data: pdf });
    try {
        const document = await task.promise;
        const pages = [];

        for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber++) {
            const page = await document.getPage(pageNumber);
            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
            const canvasContext = canvas.getContext("2d");
            await page.render({ canvas: null, canvasContext, viewport }).promise;

            const links = [];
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
        await task.destroy();
    }
}

parentPort.postMessage(await renderPages(workerData));
