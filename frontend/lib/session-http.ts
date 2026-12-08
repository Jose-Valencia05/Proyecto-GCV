export const sessionHeader = "X-CV-Session";
export const csrfHeader = "X-CSRF-TOKEN";
const backendProxy = "/api/backend";
let csrf: { key: string | undefined; request: Promise<string> } | undefined;

function requestCsrf(key: string | undefined) {
    if (csrf && csrf.key === key) return csrf;
    const request = fetch(backendProxy + "/api/auth/csrf", { cache: "no-store", signal: AbortSignal.timeout(10_000) })
        .then(async (response) => {
        const data = response.ok ? await response.json() : null;
        if (typeof data?.csrf !== "string") throw new Error("No se pudo verificar la solicitud.");
        return data.csrf as string;
    }).catch((error) => {
        if (csrf?.request === request) csrf = undefined;
        throw error;
    });
    csrf = { key, request };
    return csrf;
}

export async function sessionFetch(url: string, init: RequestInit = {}, sessionKey?: string) {
    const headers = new Headers(init.headers);
    if (sessionKey) headers.set(sessionHeader, sessionKey);
    const method = (init.method ?? "GET").toUpperCase();
    const send = () => fetch(url, { ...init, headers, cache: "no-store", redirect: "error", credentials: "same-origin" });
    if (method === "GET" || method === "HEAD") return send();
    const token = requestCsrf(sessionKey);
    headers.set(csrfHeader, await token.request);
    init.signal?.throwIfAborted();
    const response = await send();
    if (response.headers.get("x-csrf-invalid") !== "1") return response;
    if (csrf === token) csrf = undefined;
    // Spring explicitly rejected this request before any write took place.
    headers.set(csrfHeader, await requestCsrf(sessionKey).request);
    init.signal?.throwIfAborted();
    return send();
}

export function backendFetch(path: string, init?: RequestInit, sessionKey?: string) {
    return sessionFetch(backendProxy + path, init, sessionKey);
}
