import { backendRequestHeaders, backendUrl } from "@/lib/backend-server";
import { csrfHeader, sessionHeader } from "@/lib/session-http";
import { renderCvPdf } from "@/lib/cv-pdf-server";
import { renderCvPreview } from "@/lib/cv-preview-server";

export const runtime = "nodejs";

const maxBodyBytes = 5_000_000;
let rendering = 0;

function failure(error: string, status: number) {
    return Response.json({ error }, { status });
}

async function readHtml(request: Request) {
    if (!request.body) return null;
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let length = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            length += value.byteLength;
            if (length > maxBodyBytes) {
                await reader.cancel();
                return null;
            }
            chunks.push(value);
        }
    } finally {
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

    try {
        const profile = await fetch(backendUrl("/api/auth/me"), options);
        if (!profile.ok) return failure("No se pudo verificar tu sesión.", profile.status);
        const account = await profile.json();
        if (account.sessionKey !== sessionKey) return failure("Inicia sesión para preparar el CV.", 401);
        if (typeof account.user?.downloadCredits !== "number") return failure("No se pudo verificar el saldo.", 502);
        if (!preview && account.user.downloadCredits <= 0) return failure("Te faltan créditos de descarga.", 402);
        if (rendering >= 2) return failure("El exportador está ocupado. Inténtalo de nuevo.", 503);

        rendering++;
        try {
            const html = await readHtml(request);
            if (!html) return failure("La plantilla está vacía o supera el tamaño de descarga.", 400);
            const pdf = await renderCvPdf(html, layout, request.signal);
            if (request.signal.aborted) return failure("Se canceló la descarga.", 400);
            if (preview) {
                const pages = await renderCvPreview(pdf, request.signal);
                return Response.json({ pages }, { headers: { "Cache-Control": "no-store" } });
            }

            const debit = await fetch(backendUrl("/api/wallet/consume"), { ...options, method: "POST", signal: AbortSignal.timeout(10_000) });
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
        console.error("No se pudo generar el PDF", error instanceof Error ? error.name : "Error");
        return failure(preview ? "No se pudo generar la vista previa. Inténtalo de nuevo." : "No se pudo generar el PDF. Inténtalo de nuevo.", 500);
    }
}
