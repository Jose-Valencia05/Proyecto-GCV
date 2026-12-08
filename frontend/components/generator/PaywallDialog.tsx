"use client";

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { readApiJson } from "@/lib/api-response";
import { backendFetch } from "@/lib/session-http";
import { useAuthStore } from "../../store/useAuthStore";
import { useToast } from "@/hooks/use-toast";

interface PaywallDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

export function PaywallDialog({ isOpen, onClose }: PaywallDialogProps) {
    const { sessionKey, buyStarterPack, buyRefill } = useAuthStore();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<{ sessionKey: string; available: boolean; error?: boolean }>();
    const purchaseStatus = status?.sessionKey === sessionKey ? status : undefined;

    useEffect(() => {
        if (!isOpen || !sessionKey) return;
        const controller = new AbortController();
        void backendFetch("/api/wallet/purchase/status", {
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10_000)]),
        }, sessionKey).then((response) => readApiJson<{ available: boolean }>(response, "No se pudo consultar la compra de créditos."))
            .then(({ available }) => {
                if (!controller.signal.aborted) setStatus({ sessionKey, available: available === true });
            }).catch(() => {
                if (!controller.signal.aborted) setStatus({ sessionKey, available: false, error: true });
            });
        return () => controller.abort();
    }, [isOpen, sessionKey]);

    const handlePurchase = async (type: "starter-pack" | "refill") => {
        if (!purchaseStatus?.available) return;
        setLoading(true);
        try {
            if (type === "starter-pack") {
                await buyStarterPack();
            } else {
                await buyRefill();
            }
            toast({ title: "Compra de prueba completada", description: "Tus créditos han sido actualizados." });
            onClose();
        } catch (error) {
            toast({ title: "Error", description: error instanceof Error ? error.message : "Error de conexión", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[425px] overflow-y-auto rounded-2xl border-border bg-surface p-4 text-on-surface sm:p-6">
                <DialogHeader className="pr-9 text-left">
                    <DialogTitle className="font-editorial text-3xl font-normal">Créditos agotados</DialogTitle>
                    <DialogDescription className="text-on-surface-variant font-body mt-2">
                        Necesitas créditos de descarga para exportar tu CV a PDF.
                    </DialogDescription>
                </DialogHeader>
                {!purchaseStatus?.available && (
                    <p role="status" className="text-sm text-on-surface-variant">
                        {!purchaseStatus ? "Consultando disponibilidad de compra…" : purchaseStatus.error
                            ? "No se pudo consultar la compra de créditos." : "La compra de créditos está deshabilitada."}
                    </p>
                )}
                {purchaseStatus?.available && <div className="grid gap-3">
                    <div className="flex flex-col gap-2 rounded-xl border border-surface-bright bg-surface-container-highest p-4">
                        <h3 className="text-base font-bold">Paquete inicial</h3>
                        <p className="text-sm text-on-surface-variant">10 descargas en PDF.</p>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-editorial text-3xl text-primary">$50 <span className="font-body text-xs font-semibold text-on-surface-variant">MXN</span></span>
                            <button 
                                onClick={() => handlePurchase("starter-pack")}
                                disabled={loading}
                                className="min-h-11 rounded-lg bg-primary px-4 text-sm font-bold text-on-primary hover:bg-primary-container disabled:opacity-50"
                            >
                                {loading ? "Procesando…" : "Simular compra"}
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4">
                        <h3 className="text-base font-bold">Recarga simple</h3>
                        <p className="text-sm text-on-surface-variant">1 descarga en PDF.</p>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-editorial text-3xl text-primary">$10 <span className="font-body text-xs font-semibold text-on-surface-variant">MXN</span></span>
                            <button 
                                onClick={() => handlePurchase("refill")}
                                disabled={loading}
                                className="min-h-11 rounded-lg border border-input px-4 text-sm font-bold text-primary hover:bg-surface-container-highest disabled:opacity-50"
                            >
                                {loading ? "Procesando…" : "Simular recarga"}
                            </button>
                        </div>
                    </div>
                    <p className="text-xs text-on-surface-variant">Modo de prueba. No se realizan cargos.</p>
                </div>}
            </DialogContent>
        </Dialog>
    );
}
