"use client";

import { useEffect } from "react";

export function LegacyAuthCleanup() {
    useEffect(() => {
        try {
            localStorage.removeItem("cv_auth_token");
            localStorage.removeItem("cv_auth_user");
        } catch {
            // A blocked storage API does not prevent cookie-based authentication.
        }
        const url = new URL(window.location.href);
        if (url.pathname === "/generator" && url.searchParams.has("token")) {
            url.searchParams.delete("token");
            window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
        }
    }, []);
    return null;
}
