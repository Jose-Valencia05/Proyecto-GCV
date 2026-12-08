import { backendRequestHeaders, backendUrl } from "@/lib/backend-server";
import { csrfHeader, sessionHeader } from "@/lib/session-http";
import { renderCvPdf, resetPrintBrowser } from "@/lib/cv-pdf-server";
import { renderCvPreview } from "@/lib/cv-preview-server";
import { RequestRateLimit, tooManyRequests } from "@/lib/request-rate-limit";
import { untilAborted } from "@/lib/until-aborted";

export const runtime = "nodejs";

const maxBodyBytes = 5_000_000;
const previewRate = new RequestRateLimit<number>(24, 60_000);
const downloadRate = new RequestRateLimit<number>(6, 60_000);
let rendering = 0;

function failure(error: string, status: number) {
    return Response.json({ error }, { status });
}

async function readHtml(request: Request, signal: AbortSignal) {
    if (!request.body) return null;
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let length = 0;
    let complete = false;
    try {
        while (true) {
            const { done, value } = await untilAborted(reader.read(), signal);
            if (done) {
                complete = true;
                break;
            }
            length += value.byteLength;
            if (length > maxBodyBytes) return null;
            chunks.push(value);
        }
    } finally {
        if (!complete) void reader.cancel().catch(() => {});
        reader.releaseLock();
    }
    const body = Buffer.concat(chunks).toString("utf8");
    return body.trim() ? body : null;
}

export function HEAD() {
    return new Response(null, { status: 204 });
}

export async function POST(request: Request) {
    const headers = backendRequestHeaders(request);
    const sessionKey = headers.get(sessionHeader);
    if (!headers.has("cookie") || !sessionKey) return failure("Inicia sesión para preparar el CV.", 401);
    if (!headers.has(csrfHeader)) return failure("No se pudo verificar la solicitud.", 403);
    if (!request.headers.get("content-type")?.startsWith("text/html")) return failure("El documento debe enviarse en HTML.", 415);
    const options = { headers, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10_000) } as const;
    const query = new URL(request.url).searchParams;
    const preview = query.get("mode") === "preview";
    const layout = query.get("layout") === "compact" ? "compact" : "normal";

    let phase = "sesión";
    try {
        const profile = await fetch(backendUrl("/api/auth/me"), options);
        if (!profile.ok) return failure("No se pudo verificar tu sesión.", profile.status);
        const account = await profile.json();
        if (account.sessionKey !== sessionKey) return failure("Inicia sesión para preparar el CV.", 401);
        const accountId = account.user?.id;
        if (!Number.isSafeInteger(accountId) || accountId <= 0 || typeof account.user?.downloadCredits !== "number") {
            return failure("No se pudo verificar la cuenta.", 502);
        }

        const rate = preview ? previewRate : downloadRate;
        const now = performance.now();
        const wait = rate.retryAfter(accountId, now);
        if (wait > 0) {
            return tooManyRequests(preview
                ? "Has solicitado demasiadas vistas previas. Espera un momento y vuelve a intentarlo."
                : "Has solicitado demasiadas descargas. Espera un momento y vuelve a intentarlo.", wait);
        }
        if (!preview && account.user.downloadCredits <= 0) return failure("Te faltan créditos de descarga.", 402);
        if (rendering >= 2) {
            return Response.json({ error: "El exportador está ocupado. Inténtalo de nuevo." }, {
                status: 503,
                headers: { "Retry-After": "2", "Cache-Control": "no-store" },
            });
        }

        rate.record(accountId, now);
        rendering++;
        try {
            phase = "lectura del HTML";
            const html = await readHtml(request, AbortSignal.any([request.signal, AbortSignal.timeout(10_000)]));
            if (!html) return failure("La plantilla está vacía o supera el tamaño de descarga.", 400);

            phase = "impresión";
            const printDeadline = AbortSignal.timeout(40_000);
            const printSignal = AbortSignal.any([request.signal, printDeadline]);
            const pdf = await untilAborted(renderCvPdf(html, layout, printSignal), printDeadline)
                .catch(error => {
                    if (printDeadline.aborted) resetPrintBrowser();
                    throw error;
                });
            request.signal.throwIfAborted();

            if (preview) {
                phase = "conversión a imágenes";
                const pages = await renderCvPreview(pdf, request.signal);
                return Response.json({ pages }, { headers: { "Cache-Control": "no-store" } });
            }

            phase = "confirmación del crédito";
            const debit = await fetch(backendUrl("/api/wallet/consume"), { ...options, method: "POST", signal: AbortSignal.timeout(10_000) });
            if (debit.headers.get("x-csrf-invalid") === "1") {
                return Response.json({ error: "La sesión cambió. Intenta de nuevo." },
                    { status: 403, headers: { "X-CSRF-Invalid": "1", "Cache-Control": "no-store" } });
            }
            if (!debit.ok) return failure("No se pudo confirmar el crédito de descarga.", debit.status);
            const balance = await debit.json();
            if (typeof balance.downloadCredits !== "number") return failure("No se pudo verificar el saldo actualizado.", 502);

            return new Response(new Uint8Array(pdf), { headers: {
                "Content-Type": "application/pdf",
                "Cache-Control": "no-store",
                "X-Download-Credits": String(balance.downloadCredits),
            } });
        } finally {
            rendering--;
        }
    } catch (error) {
        if (request.signal.aborted) return failure("Se canceló la preparación del CV.", 400);
        if (error instanceof Error && error.name === "TimeoutError") {
            console.warn("GCV PDF: tiempo agotado", { phase, preview });
            const status = phase === "lectura del HTML" ? 408 : 504;
            return failure("Se agotó el tiempo para preparar el CV. Inténtalo de nuevo.", status);
        }
        console.error("No se pudo generar el PDF", { phase, preview, error: error instanceof Error ? error.name : "Error" });
        return failure(preview ? "No se pudo generar la vista previa. Inténtalo de nuevo." : "No se pudo generar el PDF. Inténtalo de nuevo.", 500);
    }
}
