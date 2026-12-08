export const sessionHeader = "X-CV-Session";
export const csrfHeader = "X-CSRF-TOKEN";
const backendProxy = "/api/backend";

export async function sessionFetch(url: string, init: RequestInit = {}, sessionKey?: string) {
    const headers = new Headers(init.headers);
    if (sessionKey) headers.set(sessionHeader, sessionKey);
    const method = (init.method ?? "GET").toUpperCase();
    if (method !== "GET" && method !== "HEAD") {
        const response = await fetch(backendProxy + "/api/auth/csrf", { cache: "no-store", signal: init.signal });
        const data = response.ok ? await response.json() : null;
        if (typeof data?.csrf !== "string") throw new Error("No se pudo verificar la solicitud.");
        headers.set(csrfHeader, data.csrf);
    }
    return fetch(url, { ...init, headers, cache: "no-store", redirect: "error", credentials: "same-origin" });
}

export function backendFetch(path: string, init?: RequestInit, sessionKey?: string) {
    return sessionFetch(backendProxy + path, init, sessionKey);
}
