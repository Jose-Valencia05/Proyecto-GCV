import path from "node:path";
import { Worker } from "node:worker_threads";
import type { CvPrintPage } from "./cv-print";
import { untilAborted } from "./until-aborted";

export async function renderCvPreview(pdf: Uint8Array, signal: AbortSignal): Promise<CvPrintPage[]> {
    const deadline = AbortSignal.any([signal, AbortSignal.timeout(15_000)]);
    deadline.throwIfAborted();
    const worker = new Worker(path.join(process.cwd(), "lib", "cv-preview-worker.mjs"), { workerData: pdf });
    const pages = new Promise<CvPrintPage[]>((resolve, reject) => {
        worker.once("message", resolve);
        worker.once("messageerror", reject);
        worker.once("error", reject);
        worker.once("exit", (code) => reject(new Error(`El proceso de vista previa terminó sin responder (${code}).`)));
    });

    try {
        return await untilAborted(pages, deadline);
    } finally {
        try {
            await untilAborted(worker.terminate(), AbortSignal.timeout(2_000));
        } catch {
            // The route must release its slot even if native work delays termination.
            worker.unref();
            console.warn("GCV PDF: finalización de conversión pendiente");
        }
    }
}
