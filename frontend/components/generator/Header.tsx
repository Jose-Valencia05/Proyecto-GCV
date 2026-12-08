"use client";

import { useRef, useState } from "react";
import { Camera, Download, LoaderCircle, Save } from "lucide-react";
import { GcvBrand } from "@/components/GcvBrand";
import { hasPendingCvChanges, useCvStore } from "../../store/useCvStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useToast } from "@/hooks/use-toast";
import { exportCv } from "@/lib/export-cv";
import type { CvPrintLayout } from "@/lib/cv-print";
import { SettingsPanel } from "./SettingsPanel";
import { PaywallDialog } from "./PaywallDialog";

export default function Header({ photosOpen, onTogglePhotos, printLayout, photoLoading, photoError }: {
    photosOpen: boolean | null;
    onTogglePhotos: () => void;
    printLayout: CvPrintLayout;
    photoLoading: boolean;
    photoError?: string;
}) {
    const { saveMyCV, isSaving, summarySaving, summaryError, saveError, savePendingSummaries } = useCvStore();
    const cvPending = useCvStore(hasPendingCvChanges);
    const { sessionKey, user, updateCredits } = useAuthStore();
    const { toast } = useToast();
    
    const [isExporting, setIsExporting] = useState(false);
    const exportPending = useRef(false);
    const [showPaywall, setShowPaywall] = useState(false);

    const handleSave = async () => {
        if (!sessionKey) {
            toast({ title: "Error", description: "No has iniciado sesión", variant: "destructive" });
            return;
        }
        const [success] = await Promise.all([saveMyCV(sessionKey), savePendingSummaries(sessionKey)]);
        if (success && !useCvStore.getState().summaryError) {
            toast({ title: "Éxito", description: "Borrador guardado correctamente" });
        } else {
            toast({
                title: "No se pudo guardar el borrador",
                description: useCvStore.getState().saveError ?? useCvStore.getState().summaryError,
                variant: "destructive",
            });
        }
    };

    const handleExport = async () => {
        if (!sessionKey || !user || exportPending.current || photoLoading) return;
        if (photoError) {
            toast({ title: "No se pudo exportar el PDF", description: photoError, variant: "destructive" });
            return;
        }

        if (user.downloadCredits <= 0) {
            setShowPaywall(true);
            return;
        }

        const name = useCvStore.getState().data.header.name;
        exportPending.current = true;
        setIsExporting(true);

        try {
            const downloadResult = await exportCv(sessionKey, printLayout);
            if (useAuthStore.getState().sessionKey !== sessionKey) return;
            if (!downloadResult) {
                updateCredits(0);
                setShowPaywall(true);
                return;
            }
            const { blob, downloadCredits } = downloadResult;
            updateCredits(downloadCredits);

            const url = URL.createObjectURL(blob);
            const download = document.createElement("a");
            download.href = url;
            download.download = `${name.trim().replace(/\s+/g, "_") || "CV"}.pdf`;
            document.body.appendChild(download);
            download.click();
            download.remove();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            toast({ title: "PDF descargado" });
        } catch (error) {
            toast({ title: "No se pudo exportar el PDF", description: error instanceof Error ? error.message : undefined, variant: "destructive" });
        } finally {
            exportPending.current = false;
            setIsExporting(false);
        }
    };

    const credits = user?.downloadCredits ?? 0;

    return (
        <>
            <header className="no-print z-30 flex min-h-[70px] w-full shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border bg-surface px-3 py-2 sm:px-6">
                <GcvBrand descriptor="Mi currículum" />
                <div className="flex basis-full items-center gap-1.5 sm:basis-auto sm:gap-2">
                    <span role="status" className="hidden text-xs text-on-surface-variant sm:inline">
                        {isSaving || summarySaving ? "Guardando…" : saveError || summaryError ? "Cambios sin guardar"
                            : cvPending ? "Cambios pendientes" : "Borrador guardado"}
                    </span>
                    <button type="button" aria-controls="cv-photo-panel" aria-expanded={photosOpen ?? undefined}
                        aria-label={photosOpen === null ? "Alternar panel de fotos" : photosOpen ? "Ocultar panel de fotos" : "Mostrar panel de fotos"}
                        onClick={onTogglePhotos}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-highest sm:px-3">
                        <Camera size={16} aria-hidden="true" />
                        <span className="hidden sm:inline">Fotos</span>
                    </button>
                    <button type="button"
                        onClick={handleSave}
                        disabled={isSaving}
                        aria-label={isSaving ? "Guardando borrador" : "Guardar borrador"}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold text-on-surface-variant hover:bg-surface-container-highest disabled:opacity-60 sm:px-3"
                    >
                        {isSaving ? <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" /> : <Save size={16} aria-hidden="true" />}
                        <span className="hidden sm:inline">{isSaving ? "Guardando…" : "Guardar"}</span>
                    </button>
                    <button type="button"
                        onClick={handleExport}
                        disabled={isExporting || photoLoading}
                        aria-label={`Exportar PDF (${credits})`}
                        aria-busy={isExporting || photoLoading}
                        className="ml-auto inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary px-3 text-sm font-bold text-on-primary hover:bg-primary-container disabled:opacity-60"
                    >
                        {isExporting ? <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
                        <span><span className="hidden sm:inline">Exportar </span>PDF ({credits})</span>
                    </button>
                    <SettingsPanel />
                </div>
            </header>

            <PaywallDialog isOpen={showPaywall} onClose={() => setShowPaywall(false)} />
        </>
    );
}
