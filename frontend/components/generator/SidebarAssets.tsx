"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useCvStore, CvStore } from "../../store/useCvStore";
import { useAuthStore } from "../../store/useAuthStore";
import { Switch } from "@/components/ui/switch";
import { API_URL } from "@/lib/config";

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
                const data = await res.json();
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
        <div className="h-full bg-surface-container-low border-r border-surface-container-highest p-4 flex flex-col gap-6">
            <div>
                <h3 className="text-xs font-bold font-display uppercase tracking-wider text-on-surface-variant mb-4">Recursos</h3>
                
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                />
                
                <div 
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-full py-4 border-2 border-dashed ${isDragging ? 'border-primary bg-primary/20' : 'border-primary/40 hover:border-primary bg-primary/5 hover:bg-primary/10'} transition-colors rounded-lg flex flex-col items-center justify-center gap-2 text-primary cursor-pointer mb-4`}
                >
                    <span className={`material-symbols-outlined ${isUploading ? 'animate-bounce' : ''}`}>
                        {isUploading ? 'cloud_upload' : 'upload_file'}
                    </span>
                    <span className="text-xs font-bold text-center px-2">
                        {isUploading ? 'Subiendo...' : 'Arrastra o Haz Clic para Subir Fotografía'}
                    </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-surface-container rounded-lg">
                    <label htmlFor="photo-switch" className="text-sm font-medium text-on-surface cursor-pointer flex-1">
                        Mostrar fotografía
                    </label>
                    <Switch 
                        id="photo-switch" 
                        checked={includePhoto} 
                        onCheckedChange={(checked) => updateHeader('includePhoto', checked)} 
                    />
                </div>
            </div>

            <div>
                <h3 className="text-xs font-bold font-display uppercase tracking-wider text-on-surface-variant mb-4">Fotografía (tab_asset)</h3>
                
                <div className="flex justify-center">
                    <div className="w-32 h-32 aspect-square bg-surface-container-highest rounded-md flex items-center justify-center relative overflow-hidden group border border-surface-container-high">
                        {photoUrl ? (
                            <img src={photoUrl} alt="CV Photo" className="w-full h-full object-cover" />
                        ) : (
                            <span className="material-symbols-outlined text-on-surface-variant opacity-50 text-4xl">image</span>
                        )}
                        {photoUrl && (
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer" onClick={() => updateHeader('photoUrl', '')}>
                                <span className="material-symbols-outlined text-error font-bold">delete</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-auto">
                <div className="p-4 bg-surface-container rounded-lg text-xs text-on-surface-variant">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="material-symbols-outlined text-sm text-primary">info</span>
                        <strong className="text-on-surface">Tips de Fotografía</strong>
                    </div>
                    Usa una fotografía con fondo neutro y luz frontal para mantener la estética profesional.
                </div>
            </div>
        </div>
    );
}
