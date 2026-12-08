"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, PencilLine } from "lucide-react";
import { useAuthStore } from "../../store/useAuthStore";
import { useCvStore } from "../../store/useCvStore";
import { toast } from "@/hooks/use-toast";
import { useCvPhoto } from "@/hooks/use-cv-photo";
import Header from "../../components/generator/Header";
import SidebarAssets from "../../components/generator/SidebarAssets";
import Editor from "../../components/generator/Editor";
import LivePreview from "../../components/generator/LivePreview";
import type { CvPrintLayout } from "@/lib/cv-print";

export default function GeneratorPage() {
    const router = useRouter();
    const initializeAuth = useAuthStore((state) => state.initialize);
    const sessionKey = useAuthStore((state) => state.sessionKey);
    
    const fetchWorkspace = useCvStore((state) => state.fetchWorkspace);
    const photoReference = useCvStore((state) => state.data.header.photoUrl);
    const includesPhoto = useCvStore((state) => state.data.templateType === "ORIGINAL" && state.data.header.includePhoto);

    const [authChecked, setAuthChecked] = useState(false);
    const [authError, setAuthError] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [photosOpen, setPhotosOpen] = useState<boolean | null>(null);
    const [mobilePanel, setMobilePanel] = useState<"editor" | "preview">("editor");
    const [printLayout, setPrintLayout] = useState<CvPrintLayout>("normal");
    const [workspace, setWorkspace] = useState<{ sessionKey: string; attempt: number; loaded: boolean }>();
    const isCurrentAttempt = workspace?.sessionKey === sessionKey && workspace.attempt === attempt;
    const photo = useCvPhoto(photoReference, isCurrentAttempt && workspace.loaded ? sessionKey : null);

    useEffect(() => {
        if (authChecked) return;
        let cancelled = false;
        void initializeAuth().then(() => {
            if (!cancelled) setAuthChecked(true);
        }).catch(() => {
            if (!cancelled) setAuthError(true);
        });
        return () => { cancelled = true; };
    }, [authChecked, attempt, initializeAuth]);

    // Hydration check
    useEffect(() => {
        if (!authChecked) return;
        
        if (!sessionKey) {
            router.replace("/auth?next=%2Fgenerator");
            return;
        }

        let cancelled = false;
        void fetchWorkspace(sessionKey).then((loaded) => {
            if (!cancelled) setWorkspace({ sessionKey, attempt, loaded });
        });
        return () => { cancelled = true; };
    }, [authChecked, sessionKey, router, fetchWorkspace, attempt]);

    // Autosave Debounce
    useEffect(() => {
        if (!authChecked || !sessionKey || !isCurrentAttempt || !workspace.loaded) return;

        let timeoutId: ReturnType<typeof setTimeout>;
        const unsubscribe = useCvStore.subscribe((state, prevState) => {
            if (state.data === prevState.data || state.isHydrating || prevState.isHydrating) return;

            clearTimeout(timeoutId);
            timeoutId = setTimeout(async () => {
                const saved = await useCvStore.getState().saveMyCV(sessionKey);
                if (!saved && useAuthStore.getState().sessionKey === sessionKey) {
                    toast({
                        title: "No se pudo guardar el borrador",
                        description: useCvStore.getState().saveError,
                        variant: "destructive",
                    });
                }
            }, 1500);
        });

        return () => {
            unsubscribe();
            clearTimeout(timeoutId);
        };
    }, [authChecked, sessionKey, isCurrentAttempt, workspace?.loaded]);

    if (authError) {
        return (
            <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-4 text-center">
                <p role="alert" className="font-editorial text-3xl text-on-surface">No se pudo verificar tu sesión.</p>
                <button type="button" onClick={() => { setAuthError(false); setAttempt((value) => value + 1); }} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-container">
                    Volver a intentar
                </button>
            </main>
        );
    }

    if (!authChecked || (sessionKey && !isCurrentAttempt)) {
        return (
            <div className="flex min-h-dvh w-full items-center justify-center bg-background p-4">
                <div role="status" className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-8 py-7">
                    <div aria-hidden="true" className="h-8 w-8 rounded-full border-[3px] border-primary/20 border-t-primary motion-safe:animate-spin" />
                    <p className="text-sm text-on-surface-variant">Cargando tu perfil…</p>
                </div>
            </div>
        );
    }

    if (!sessionKey) {
        return null;
    }

    if (!workspace?.loaded) {
        return (
            <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background p-4 text-center">
                <p role="alert" className="font-editorial text-3xl text-on-surface">No se pudo cargar tu perfil.</p>
                <button type="button" onClick={() => setAttempt((value) => value + 1)} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-on-primary hover:bg-primary-container">
                    Volver a intentar
                </button>
            </main>
        );
    }

    return (
        <div className="cv-editor-workspace flex h-dvh w-full flex-col overflow-hidden bg-background">
            <Header photosOpen={photosOpen} printLayout={printLayout}
                photoLoading={includesPhoto && photo.loading} photoError={includesPhoto ? photo.error : undefined}
                onTogglePhotos={() => setPhotosOpen((open) => !(open ?? window.matchMedia("(min-width: 1024px)").matches))} />
            <h1 className="no-print sr-only">Mi currículum</h1>
            <div role="group" aria-label="Vista del espacio de trabajo" className="no-print grid shrink-0 grid-cols-2 gap-1 border-b border-border bg-surface-container p-1.5 md:hidden">
                <button type="button" aria-controls="cv-editor-panel" aria-pressed={mobilePanel === "editor"} onClick={() => setMobilePanel("editor")}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold text-on-surface-variant aria-pressed:bg-surface aria-pressed:text-primary aria-pressed:shadow-sm">
                    <PencilLine size={16} aria-hidden="true" /> Editor
                </button>
                <button type="button" aria-controls="cv-preview-panel" aria-pressed={mobilePanel === "preview"} onClick={() => setMobilePanel("preview")}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold text-on-surface-variant aria-pressed:bg-surface aria-pressed:text-primary aria-pressed:shadow-sm">
                    <FileText size={16} aria-hidden="true" /> Vista previa
                </button>
            </div>

            <main className="cv-editor-main relative flex min-h-0 flex-1 overflow-hidden">
                <aside id="cv-photo-panel" className={`no-print absolute inset-y-0 left-0 z-20 h-full w-[min(220px,80vw)] shrink-0 lg:static lg:w-[15%] lg:min-w-[200px] ${
                    photosOpen === false ? "hidden" : photosOpen ? "block" : "hidden lg:block"
                }`}>
                    <SidebarAssets photoSrc={photo.src} photoError={photo.error} photoLoading={photo.loading} />
                </aside>
                
                <div id="cv-editor-panel" className={`no-print h-full w-full min-w-0 md:block md:w-[42%] md:min-w-[300px] lg:w-[37%] xl:max-w-[540px] ${mobilePanel === "editor" ? "" : "hidden"}`}>
                    <Editor />
                </div>
                
                <div id="cv-preview-panel" className={`print-full-width h-full min-w-0 flex-1 md:block ${mobilePanel === "preview" ? "" : "hidden"}`}>
                    <LivePreview printLayout={printLayout} onPrintLayoutChange={setPrintLayout} photoSrc={photo.src} />
                </div>
            </main>
        </div>
    );
}
