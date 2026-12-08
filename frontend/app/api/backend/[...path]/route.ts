import { isIP } from "node:net";
import { backendRequestHeaders, backendUrl, sessionCookie } from "@/lib/backend-server";
import { RequestRateLimit, tooManyRequests } from "@/lib/request-rate-limit";
import { acceptsCvRichText, sanitizedCvInput } from "@/lib/cv-api-input";

export const runtime = "nodejs";

const apiGroups = new Set(["auth", "cv", "summaries", "tags", "wallet"]);
const oauthPath = /^\/(?:oauth2\/authorization|login\/oauth2\/code)\/(?:google|github)$/;

const registrationWindowMs = 10 * 60 * 1000;
const registrationsByIp = new RequestRateLimit<string>(5, registrationWindowMs);
const registrationsTotal = new RequestRateLimit<string>(30, registrationWindowMs);
const registrationService = "registration";
const loginsByIp = new RequestRateLimit<string>(12, registrationWindowMs);
const loginsTotal = new RequestRateLimit<string>(120, registrationWindowMs);

function limitAuthentication(request: Request, register: boolean) {
    // The pilot publishes Next.js on loopback and Serve/Funnel replaces this header.
    const forwarded = process.env.CV_TRUST_TAILSCALE_PROXY === "true"
        ? request.headers.get("x-forwarded-for") ?? ""
        : "";
    const source = isIP(forwarded) ? forwarded : "unknown";

    const now = performance.now();
    const byIp = register ? registrationsByIp : loginsByIp;
    const total = register ? registrationsTotal : loginsTotal;
    const group = register ? registrationService : "login";
    const wait = Math.max(byIp.retryAfter(source, now), total.retryAfter(group, now));
    if (wait > 0) {
        return tooManyRequests(register ? "Hay demasiados intentos de registro. Inténtalo más tarde."
            : "Hay demasiados intentos de inicio de sesión. Inténtalo más tarde.", wait);
    }
    byIp.record(source, now);
    total.record(group, now);
}

async function forward(request: Request, context: { params: Promise<{ path: string[] }> }) {
    const { path } = await context.params;
    if (!path.every((part) => /^[a-z0-9_.-]+$/i.test(part) && part !== "." && part !== "..")) {
        return new Response(null, { status: 404 });
    }
    const pathname = "/" + path.join("/");
    const oauth = request.method === "GET" && oauthPath.test(pathname);
    if (!oauth && (path[0] !== "api" || !apiGroups.has(path[1]))) return new Response(null, { status: 404 });

    if (request.method === "POST" && (pathname === "/api/auth/register" || pathname === "/api/auth/login"
        || pathname === "/api/auth/password")) {
        const limited = limitAuthentication(request, pathname === "/api/auth/register");
        if (limited) return limited;
    }

    try {
        const init: RequestInit & { duplex?: "half" } = {
            method: request.method,
            headers: backendRequestHeaders(request),
            cache: "no-store",
            redirect: "manual",
            signal: AbortSignal.any([request.signal, AbortSignal.timeout(20_000)]),
        };
        if (acceptsCvRichText(pathname, request.method)) {
            const body = await sanitizedCvInput(request, pathname);
            if (body instanceof Response) return body;
            init.body = body;
            (init.headers as Headers).set("content-type", "application/json");
        } else if (request.body) {
            init.body = request.body;
            init.duplex = "half";
        }
        const upstream = await fetch(backendUrl(pathname + new URL(request.url).search), init);
        const headers = new Headers({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
        const type = upstream.headers.get("content-type");
        if (type) headers.set("content-type", type);
        if (upstream.headers.get("x-csrf-invalid") === "1") headers.set("x-csrf-invalid", "1");
        const location = upstream.headers.get("location");
        if (oauth && location) {
            const endpoint = new URL(backendUrl("/"));
            const redirect = new URL(location, endpoint);
            if (redirect.origin === endpoint.origin && redirect.pathname === "/generator") {
                headers.set("location", "/generator");
            } else if (redirect.origin === endpoint.origin && redirect.pathname === "/auth") {
                headers.set("location", "/auth?oauth=error");
            } else if (redirect.origin === "https://accounts.google.com" || redirect.origin === "https://github.com") {
                headers.set("location", redirect.href);
            }
        }
        for (const cookie of upstream.headers.getSetCookie()) {
            if (cookie.startsWith(sessionCookie + "=")) headers.append("set-cookie", cookie);
        }
        return new Response(upstream.body, { status: upstream.status, headers });
    } catch {
        return Response.json({ error: "No se pudo contactar con el servidor." }, { status: 502 });
    }
}

export { forward as GET, forward as POST, forward as PUT, forward as DELETE };
