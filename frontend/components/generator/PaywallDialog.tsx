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
    const { user, buyStarterPack, buyRefill } = useAuthStore();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);

    // If never bought, they have 0 credits but might be a new user needing Starter Pack.
    // Actually, we can just show Starter Pack and Refill.
    const isNewUser = user?.downloadCredits === 0;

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
        } catch (e: any) {
            toast({ title: "Error", description: e.message || "Error de conexión", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[425px] bg-surface-container-low border-surface-container-highest">
                <DialogHeader>
                    <DialogTitle className="text-xl font-headline text-on-surface">Créditos Agotados</DialogTitle>
                    <DialogDescription className="text-on-surface-variant font-body mt-2">
                        Necesitas créditos de descarga para exportar tu CV a PDF. Elige el paquete que mejor se adapte a ti.
                    </DialogDescription>
                </DialogHeader>
                
                <div className="grid gap-6 py-4">
                    <div className="border border-primary/20 bg-primary/5 rounded-lg p-5 flex flex-col gap-3 relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-primary text-on-primary text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-bl-lg">
                            Recomendado
                        </div>
                        <h4 className="font-bold text-lg text-primary font-display">Paquete Inicial</h4>
                        <p className="text-sm text-on-surface-variant">Obtén 10 descargas para iterar tu CV a la perfección.</p>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-2xl font-bold font-headline text-on-surface">50 MXN</span>
                            <button 
                                onClick={() => handlePurchase("starter-pack")}
                                disabled={loading}
                                className="px-4 py-2 bg-primary text-on-primary text-sm font-bold rounded shadow-md hover:bg-primary/90 disabled:opacity-50"
                            >
                                {loading ? "Procesando..." : "Comprar"}
                            </button>
                        </div>
                    </div>

                    <div className="border border-surface-container-highest bg-surface-container rounded-lg p-5 flex flex-col gap-3">
                        <h4 className="font-bold text-lg text-on-surface font-display">Recarga Simple</h4>
                        <p className="text-sm text-on-surface-variant">¿Solo necesitas un cambio rápido? Obtén 1 descarga.</p>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-2xl font-bold font-headline text-on-surface">10 MXN</span>
                            <button 
                                onClick={() => handlePurchase("refill")}
                                disabled={loading}
                                className="px-4 py-2 bg-surface-container-highest text-on-surface text-sm font-bold rounded shadow-md hover:bg-surface-container-highest/80 disabled:opacity-50"
                            >
                                {loading ? "Procesando..." : "Comprar"}
                            </button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
