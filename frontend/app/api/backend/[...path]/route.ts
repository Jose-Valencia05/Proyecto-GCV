import { backendRequestHeaders, backendUrl, sessionCookie } from "@/lib/backend-server";

export const runtime = "nodejs";

const apiGroups = new Set(["auth", "cv", "summaries", "tags", "wallet"]);
const oauthPath = /^\/(?:oauth2\/authorization|login\/oauth2\/code)\/(?:google|github)$/;

async function forward(request: Request, context: { params: Promise<{ path: string[] }> }) {
    const { path } = await context.params;
    if (!path.every((part) => /^[a-z0-9_.-]+$/i.test(part) && part !== "." && part !== "..")) {
        return new Response(null, { status: 404 });
    }
    const pathname = "/" + path.join("/");
    const oauth = request.method === "GET" && oauthPath.test(pathname);
    if (!oauth && (path[0] !== "api" || !apiGroups.has(path[1]))) return new Response(null, { status: 404 });

    try {
        const init: RequestInit & { duplex?: "half" } = {
            method: request.method,
            headers: backendRequestHeaders(request),
            cache: "no-store",
            redirect: "manual",
            signal: AbortSignal.any([request.signal, AbortSignal.timeout(20_000)]),
        };
        if (request.body) {
            init.body = request.body;
            init.duplex = "half";
        }
        const upstream = await fetch(backendUrl(pathname + new URL(request.url).search), init);
        const headers = new Headers({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
        const type = upstream.headers.get("content-type");
        if (type) headers.set("content-type", type);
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
