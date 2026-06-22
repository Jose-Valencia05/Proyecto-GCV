"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCvStore } from "../../store/useCvStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useToast } from "@/hooks/use-toast";
import { API_URL } from "@/lib/config";
import { SettingsPanel } from "./SettingsPanel";
import { PaywallDialog } from "./PaywallDialog";

import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

export default function Header() {
    const pathname = usePathname();
    const { saveMyCV, isSaving } = useCvStore();
    const { token, user, updateCredits } = useAuthStore();
    const { toast } = useToast();
    
    const [isExporting, setIsExporting] = useState(false);
    const [showPaywall, setShowPaywall] = useState(false);

    const handleSave = async () => {
        if (!token) {
            toast({ title: "Error", description: "No has iniciado sesión", variant: "destructive" });
            return;
        }
        const success = await saveMyCV(token);
        if (success) {
            toast({ title: "Éxito", description: "Borrador guardado correctamente" });
        } else {
            toast({ title: "Error", description: "Error al guardar el borrador", variant: "destructive" });
        }
    };

    const handleExport = async () => {
        if (!token || !user) return;

        if (user.downloadCredits <= 0) {
            setShowPaywall(true);
            return;
        }

        setIsExporting(true);
        toast({ title: "Generando PDF", description: "Por favor espera..." });
        
        try {
            const res = await fetch(`${API_URL}/api/wallet/consume`, {
                method: "POST",
                headers: { "Authorization": `Bearer ${token}` }
            });
            
            const data = await res.json();
            
            if (res.ok) {
                updateCredits(data.downloadCredits);
                
                // Generación de PDF
                const element = document.getElementById("cv-export-node");
                if (element) {
                    const canvas = await html2canvas(element, { scale: 2, useCORS: true });
                    const imgData = canvas.toDataURL("image/png");
                    
                    const pdf = new jsPDF({
                        orientation: "portrait",
                        unit: "mm",
                        format: "a4"
                    });
                    
                    const pdfWidth = pdf.internal.pageSize.getWidth();
                    const pageHeight = pdf.internal.pageSize.getHeight();
                    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
                    
                    let heightLeft = pdfHeight;
                    let position = 0;

                    pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
                    heightLeft -= pageHeight;

                    while (heightLeft > 0) {
                        position = position - pageHeight;
                        pdf.addPage();
                        pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
                        heightLeft -= pageHeight;
                    }
                    
                    pdf.save("CV_Generado.pdf");
                    
                    toast({ title: "Éxito", description: "PDF Exportado Exitosamente" });
                } else {
                    toast({ title: "Error", description: "No se pudo encontrar el CV para exportar", variant: "destructive" });
                }
            } else if (res.status === 402) {
                setShowPaywall(true);
            } else {
                toast({ title: "Error", description: data.error || "Fallo en la exportación", variant: "destructive" });
            }
        } catch (e) {
            toast({ title: "Error", description: "Error de conexión", variant: "destructive" });
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <>
            <header className="sticky top-0 z-50 w-full h-16 bg-[#001039] border-b border-surface-container shadow-sm flex items-center justify-between px-6">
                <div className="flex items-center gap-4">
                    <div className="text-lg font-manrope font-bold text-[#C9AD6A]">CV_Generator_V2</div>
                    <div className="h-4 w-px bg-surface-container-highest mx-2"></div>
                    <nav className="flex gap-4">
                        <Link 
                            href="/generator" 
                            className={`text-sm font-bold transition-colors ${pathname === '/generator' ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
                        >
                            Generador
                        </Link>
                    </nav>
                </div>

                <div className="flex items-center gap-4">
                    <button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-surface-container-low transition-colors text-sm font-bold text-on-surface-variant hover:text-on-surface ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <span className={`material-symbols-outlined text-sm ${isSaving ? 'animate-spin' : ''}`}>
                            {isSaving ? "sync" : "save"}
                        </span>
                        {isSaving ? "Guardando..." : "Guardar"}
                    </button>
                    
                    <button 
                        onClick={handleExport}
                        disabled={isExporting}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-primary text-on-primary hover:bg-primary/90 transition-colors text-sm font-bold shadow-md disabled:opacity-50"
                    >
                        <span className="material-symbols-outlined text-sm">
                            {isExporting ? 'hourglass_empty' : 'download'}
                        </span>
                        Exportar PDF ({user?.downloadCredits || 0})
                    </button>
                    
                    <div className="h-6 w-px bg-surface-container-highest mx-2"></div>
                    <SettingsPanel />
                </div>
            </header>

            <PaywallDialog isOpen={showPaywall} onClose={() => setShowPaywall(false)} />
        </>
    );
}
