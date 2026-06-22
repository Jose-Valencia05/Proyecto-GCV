"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../store/useAuthStore";
import { useCvStore, CvStore } from "../../store/useCvStore";
import Header from "../../components/generator/Header";
import SidebarAssets from "../../components/generator/SidebarAssets";
import Editor from "../../components/generator/Editor";
import LivePreview from "../../components/generator/LivePreview";

export default function GeneratorPage() {
    const router = useRouter();
    const initializeAuth = useAuthStore((state) => state.initialize);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const token = useAuthStore((state) => state.token);
    
    const fetchMyCV = useCvStore((state: CvStore) => state.fetchMyCV);
    const fetchTags = useCvStore((state: CvStore) => state.fetchTags);
    const fetchSummaries = useCvStore((state: CvStore) => state.fetchSummaries);
    const isHydrating = useCvStore((state: CvStore) => state.isHydrating);

    const [authChecked, setAuthChecked] = useState(false);

    // Initial Auth Load
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const urlToken = urlParams.get("token");

        const setupAuth = async () => {
            if (urlToken) {
                await useAuthStore.getState().fetchProfile(urlToken);
                // Clear the token from the URL to avoid sharing it
                window.history.replaceState({}, document.title, "/generator");
                setAuthChecked(true);
            } else {
                initializeAuth();
                setAuthChecked(true);
            }
        };

        setupAuth();
    }, [initializeAuth]);

    // Hydration check
    useEffect(() => {
        if (!authChecked) return;
        
        if (!isAuthenticated) {
            router.push("/");
        } else if (token) {
            Promise.all([
                fetchMyCV(token),
                fetchTags(token),
                fetchSummaries(token)
            ]);
        }
    }, [authChecked, isAuthenticated, token, router, fetchMyCV, fetchTags, fetchSummaries]);

    // Autosave Debounce
    useEffect(() => {
        if (!authChecked || !isAuthenticated || !token) return;

        let timeoutId: NodeJS.Timeout;
        const unsubscribe = useCvStore.subscribe((state: CvStore, prevState: CvStore) => {
            // Check if data actually changed and not just hydrating
            if (state.data !== prevState.data && !state.isHydrating) {
                clearTimeout(timeoutId);
                timeoutId = setTimeout(() => {
                    useCvStore.getState().saveMyCV(token);
                }, 1500);
            }
        });

        return () => {
            unsubscribe();
            clearTimeout(timeoutId);
        };
    }, [authChecked, isAuthenticated, token]);

    if (!authChecked || (isAuthenticated && isHydrating)) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                    <p className="text-on-surface-variant font-label text-sm uppercase tracking-widest">Hydrating Workspace...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="h-screen w-full flex flex-col overflow-hidden bg-background">
            <Header />
            
            <main className="flex-1 flex overflow-hidden">
                {/* Column 1: Assets (15% ~ col-span-2) */}
                <div className="hidden lg:block w-[15%] min-w-[200px] h-full">
                    <SidebarAssets />
                </div>
                
                {/* Column 2: Editor (35% ~ col-span-4) */}
                <div className="w-full md:w-[40%] lg:w-[35%] min-w-[300px] h-full">
                    <Editor />
                </div>
                
                {/* Column 3: Live Preview (50% ~ col-span-6) */}
                <div className="flex-1 h-full min-w-[400px]">
                    <LivePreview />
                </div>
            </main>
        </div>
    );
}
