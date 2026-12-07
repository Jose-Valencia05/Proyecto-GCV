"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useAuthStore } from "../../store/useAuthStore";
import { useToast } from "@/hooks/use-toast";

interface PaywallDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

export function PaywallDialog({ isOpen, onClose }: PaywallDialogProps) {
    const { buyStarterPack, buyRefill } = useAuthStore();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);

    const handlePurchase = async (type: "starter-pack" | "refill") => {
        setLoading(true);
        try {
            if (type === "starter-pack") {
                await buyStarterPack();
            } else {
                await buyRefill();
            }
            toast({ title: "Pago exitoso", description: "Tus créditos han sido actualizados." });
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
                        Necesitas créditos de descarga para exportar tu CV a PDF. Elige el paquete que mejor se adapte a ti.
                    </DialogDescription>
                </DialogHeader>
                
                <div className="grid gap-3">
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
                                {loading ? "Procesando..." : "Comprar"}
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
                                {loading ? "Procesando..." : "Comprar"}
                            </button>
                        </div>
                    </div>
                    <p className="text-xs text-on-surface-variant">Los pagos están en modo de prueba.</p>
                </div>
            </DialogContent>
        </Dialog>
    );
}
