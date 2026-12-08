import { sanitizeCvRichText } from "./cv-rich-text";

export function acceptsCvRichText(path: string, method: string) {
    return (method === "POST" && (path === "/api/cv/me" || path === "/api/summaries"))
        || (method === "PUT" && /^\/api\/summaries\/\d+$/.test(path));
}

export async function sanitizedCvInput(request: Request, path: string) {
    const stream = request.body?.getReader();
    if (!stream) return Response.json({ error: "Falta el contenido." }, { status: 400 });
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let text = "";
    let bytes = 0;
    try {
        while (true) {
            const { done, value } = await stream.read();
            if (done) break;
            bytes += value.byteLength;
            if (bytes > 1_000_000) {
                await stream.cancel();
                return Response.json({ error: "El contenido supera el tamaño permitido." }, { status: 413 });
            }
            text += decoder.decode(value, { stream: true });
        }
        const input = JSON.parse(text + decoder.decode());
        if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error();
        if (path === "/api/cv/me") {
            if (Array.isArray(input.experience)) {
                for (const job of input.experience) {
                    if (typeof job?.description === "string") job.description = sanitizeCvRichText(job.description);
                }
            }
        } else if (typeof input.content === "string") {
            input.content = sanitizeCvRichText(input.content);
        }
        return JSON.stringify(input);
    } catch {
        return Response.json({ error: "El contenido debe ser JSON válido." }, { status: 400 });
    } finally {
        stream.releaseLock();
    }
}
