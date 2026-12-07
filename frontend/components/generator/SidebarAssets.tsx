"use client";

import { useRef, useState } from "react";
import { ImageIcon, Info, LoaderCircle, Trash2, Upload } from "lucide-react";
import { useCvStore, CvStore } from "../../store/useCvStore";
import { useAuthStore } from "../../store/useAuthStore";
import { API_URL } from "@/lib/config";
import { readApiJson } from "@/lib/api-response";

export default function SidebarAssets() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    
    const token = useAuthStore(state => state.token);
    const photoUrl = useCvStore((state: CvStore) => state.data.header.photoUrl);
    const includePhoto = useCvStore((state: CvStore) => state.data.header.includePhoto);
    const updateHeader = useCvStore((state: CvStore) => state.updateHeader);

    const handleFile = async (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Por favor sube una imagen válida');
            return;
        }

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch(`${API_URL}/api/cv/upload-photo`, {
                method: 'POST',
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: formData
            });

            if (res.ok) {
                const data = await readApiJson<{ url: string }>(res, "No se pudo leer la URL de la imagen.");
                updateHeader('photoUrl', data.url);
            } else {
                alert('Error al subir la imagen');
            }
        } catch (e) {
            console.error('Upload error:', e);
            alert('Error de conexión al subir imagen');
        } finally {
            setIsUploading(false);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) {
            handleFile(file);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFile(file);
        }
    };

    return (
        <div className="flex h-full flex-col gap-5 overflow-y-auto border-r border-border bg-surface-container-low p-4 shadow-lg lg:shadow-none">
            <div>
                <h2 className="mb-4 font-editorial text-2xl font-normal">Fotografía</h2>
                <label className="mb-4 flex cursor-pointer items-center gap-2 text-sm font-medium text-on-surface">
                    <input type="checkbox" checked={includePhoto} className="accent-primary"
                        onChange={(event) => updateHeader("includePhoto", event.target.checked)} />
                    Mostrar fotografía en el CV
                </label>
                
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                />
                
                <button type="button"
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-full py-4 border-2 border-dashed ${isDragging ? 'border-primary bg-primary/20' : 'border-primary/40 hover:border-primary bg-primary/5 hover:bg-primary/10'} transition-colors rounded-lg flex flex-col items-center justify-center gap-2 text-primary cursor-pointer mb-4`}
                >
                    {isUploading ? <LoaderCircle size={20} className="motion-safe:animate-spin" aria-hidden="true" /> : <Upload size={20} aria-hidden="true" />}
                    <span className="text-xs font-bold text-center px-2">
                        {isUploading ? 'Subiendo...' : 'Arrastra o Haz Clic para Subir Fotografía'}
                    </span>
                </button>
            </div>

            <div>
                <h3 className="text-xs font-bold font-display uppercase tracking-wider text-on-surface-variant mb-4">Foto seleccionada</h3>
                
                <div className="flex justify-center">
                    <div className="w-32 h-32 aspect-square bg-surface-container-highest rounded-md flex items-center justify-center relative overflow-hidden group border border-surface-container-high">
                        {photoUrl ? (
                            <img src={photoUrl} alt="CV Photo" className="w-full h-full object-cover" />
                        ) : (
                            <ImageIcon size={28} className="text-on-surface-variant opacity-60" aria-hidden="true" />
                        )}
                        {photoUrl && (
                            <button type="button" aria-label="Quitar fotografía" className="absolute right-1 top-1 grid h-9 w-9 place-items-center rounded-lg bg-surface text-error shadow-sm hover:bg-error-container" onClick={() => updateHeader("photoUrl", "")}>
                                <Trash2 size={16} aria-hidden="true" />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-auto">
                <div className="p-4 bg-surface-container rounded-lg text-xs text-on-surface-variant">
                    <div className="flex items-center gap-2 mb-2">
                        <Info size={15} className="shrink-0 text-primary" aria-hidden="true" />
                        <strong className="text-on-surface">Tips de Fotografía</strong>
                    </div>
                    Usa una fotografía con fondo neutro y luz frontal para mantener la estética profesional.
                </div>
            </div>
        </div>
    );
}
