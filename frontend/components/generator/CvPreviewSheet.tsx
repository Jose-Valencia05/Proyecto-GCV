"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { CvPrintLayout, CvPrintPage } from "@/lib/cv-print";
import { previewCv } from "@/lib/export-cv";

export function CvPreviewSheet({ children, sessionKey, layout, onLayoutChange }: {
    children: ReactNode;
    sessionKey: string;
    layout: CvPrintLayout;
    onLayoutChange: (layout: CvPrintLayout) => void;
}) {
    const [retry, setRetry] = useState(0);
    const request = useMemo(() => ({ children, sessionKey, layout, retry }), [children, sessionKey, layout, retry]);
    const [result, setResult] = useState<{ request: typeof request; pages: CvPrintPage[]; error?: string }>();
    const busy = result?.request !== request;
    const error = busy ? undefined : result?.error;
    const pages = result?.request.sessionKey === sessionKey ? result.pages : [];

    useEffect(() => {
        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            try {
                const { pages } = await previewCv(request.sessionKey, request.layout, controller.signal);
                if (!controller.signal.aborted) setResult({ request, pages });
            } catch (error) {
                if (controller.signal.aborted) return;
                const message = error instanceof Error ? error.message : "No se pudo preparar la vista previa.";
                setResult((previous) => ({ request, pages: previous?.pages ?? [], error: message }));
            }
        }, 450);
        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [request]);

    return (
        <>
            <div hidden className={layout === "compact" ? "cv-print-source cv-print-compact" : "cv-print-source"}>
                {children}
            </div>
            <div className="cv-preview-page no-print">
                <h2 className="mb-3 font-editorial text-3xl font-normal tracking-tight text-on-surface">Vista previa</h2>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-on-surface-variant">
                    <span aria-live="polite">
                        {busy ? "Preparando vista previa…" : pages.length ? `A4 · ${pages.length} ${pages.length === 1 ? "hoja" : "hojas"}` : "A4"}
                    </span>
                    <label className="flex items-center gap-2">
                        Ajuste de impresión
                        <select
                            value={layout}
                            onChange={(event) => onLayoutChange(event.target.value === "compact" ? "compact" : "normal")}
                            className="min-h-10 rounded-lg border border-input bg-surface px-2 py-1.5 text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                        >
                            <option value="normal">Normal</option>
                            <option value="compact">Compacto</option>
                        </select>
                    </label>
                </div>
                {error && (
                    <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-surface-bright p-3 text-sm text-on-surface">
                        {error}
                        <button type="button" className="font-semibold text-primary underline" onClick={() => setRetry((attempt) => attempt + 1)}>
                            Reintentar
                        </button>
                    </div>
                )}
                <div className="space-y-5" aria-busy={busy}>
                    {busy && pages.length === 0 && <div aria-hidden="true" className="aspect-[210/297] animate-pulse bg-surface-container" />}
                    {pages.map(({ image, links }, index) => (
                        <figure key={index} className="relative m-0 bg-white ring-1 ring-surface-bright/70 shadow-lg">
                            {/* Preview images are already sized and encoded by the PDF renderer. */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={image} alt={`Página ${index + 1} de ${pages.length} del CV`} className="block aspect-[210/297] w-full" />
                            {links.map(({ url, x, y, width, height }, linkIndex) => (
                                <a
                                    key={linkIndex}
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={url}
                                    title={url}
                                    className="absolute rounded-sm hover:ring-1 hover:ring-primary focus-visible:ring-2 focus-visible:ring-primary"
                                    style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${width * 100}%`, height: `${height * 100}%` }}
                                />
                            ))}
                        </figure>
                    ))}
                </div>
            </div>
        </>
    );
}
