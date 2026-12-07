type ApiErrorBody = { error?: unknown; message?: unknown };

export async function readApiJson<T>(response: Response, fallback: string): Promise<T> {
    const body = (await response.text()).trim();
    const contentType = response.headers.get("content-type") ?? "";
    let payload: unknown;

    if (/\bjson\b/i.test(contentType) && body) {
        try {
            payload = JSON.parse(body);
        } catch {
            throw new Error(fallback);
        }
    }

    if (!response.ok) {
        const error = payload && typeof payload === "object" ? payload as ApiErrorBody : undefined;
        const message = [error?.message, error?.error].find((value) => typeof value === "string" && value.trim());
        const plainText = contentType.includes("text/plain") && body.length <= 250 && !body.startsWith("<") ? body : "";
        throw new Error(response.status < 500 ? String(message || plainText || fallback) : fallback);
    }

    if (!payload || typeof payload !== "object") throw new Error(fallback);
    return payload as T;
}
