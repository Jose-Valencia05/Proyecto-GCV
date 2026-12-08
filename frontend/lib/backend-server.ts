import { csrfHeader, sessionHeader } from "./session-http";

export const sessionCookie = "GCV_SESSION";

export function backendUrl(path: string) {
    const base = process.env.CV_BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
    return base.replace(/\/$/, "") + path;
}

export function backendRequestHeaders(request: Request) {
    const headers = new Headers();
    const cookie = request.headers.get("cookie")?.split(";").map((part) => part.trim())
        .find((part) => part.startsWith(sessionCookie + "="));
    if (cookie) headers.set("cookie", cookie);
    for (const name of ["content-type", "accept", csrfHeader, sessionHeader]) {
        const value = request.headers.get(name);
        if (value) headers.set(name, value);
    }
    return headers;
}
