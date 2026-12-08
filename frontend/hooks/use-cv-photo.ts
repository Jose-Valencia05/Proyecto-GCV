import { useEffect, useMemo, useState } from "react";
import { backendFetch } from "@/lib/session-http";

const photoReference = /^(?:(?:https?:\/\/[^/?#]+)?\/uploads\/|\/api\/cv\/photos\/)([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}(?:\.[a-z0-9]{1,12})?)$/i;
type PhotoRequest = { reference: string; sessionKey: string };

export function useCvPhoto(reference: string, sessionKey: string | null) {
    const request = useMemo(() => reference && sessionKey ? { reference, sessionKey } : null, [reference, sessionKey]);
    const [result, setResult] = useState<{ request: PhotoRequest; src?: string; error?: string }>();

    useEffect(() => {
        if (!request) return;
        const controller = new AbortController();
        let src: string | undefined;

        async function loadPhoto(request: PhotoRequest) {
            const fileName = photoReference.exec(request.reference)?.[1];
            if (!fileName) throw new Error();
            const response = await backendFetch("/api/cv/photos/" + fileName, {
                signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]),
            }, request.sessionKey);
            if (!response.ok || response.headers.get("content-type") !== "image/png") throw new Error();
            const photo = await response.blob();
            if (controller.signal.aborted) return;
            src = URL.createObjectURL(photo);
            setResult({ request, src });
        }

        void loadPhoto(request).catch(() => {
            if (!controller.signal.aborted) {
                setResult({ request, error: "No se pudo cargar la fotografía. Vuelve a subirla o desactívala." });
            }
        });
        return () => {
            controller.abort();
            if (src) URL.revokeObjectURL(src);
        };
    }, [request]);

    const current = result?.request === request ? result : undefined;
    return { src: current?.src, error: current?.error, loading: !!request && !current };
}
