"use client";

import { useRef, useState } from "react";
import { ImageIcon, Info, LoaderCircle, Trash2, Upload } from "lucide-react";
import { useCvStore, CvStore } from "../../store/useCvStore";
import { useAuthStore } from "../../store/useAuthStore";
import { backendFetch } from "@/lib/session-http";
import { readApiJson } from "@/lib/api-response";
import { PhotoCropDialog, type CropPhoto } from "./PhotoCropDialog";

export default function SidebarAssets({ photoSrc, photoError, photoLoading }: {
    photoSrc?: string;
    photoError?: string;
    photoLoading: boolean;
}) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const uploadPending = useRef(false);
    const [isDragging, setIsDragging] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string>();
    const [cropPhoto, setCropPhoto] = useState<CropPhoto>();
    const readingPhoto = useRef(false);
    
    const sessionKey = useAuthStore(state => state.sessionKey);
    const photoUrl = useCvStore((state: CvStore) => state.data.header.photoUrl);
    const includePhoto = useCvStore((state: CvStore) => state.data.header.includePhoto);
    const updateHeader = useCvStore((state: CvStore) => state.updateHeader);

    const handleFile = async (file: File) => {
        if (!sessionKey || uploadPending.current) return;

        uploadPending.current = true;
        setIsUploading(true);
        setUploadError(undefined);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await backendFetch("/api/cv/upload-photo", {
                method: 'POST',
                body: formData
            }, sessionKey);
            if (res.status === 401) useAuthStore.getState().forgetSession(sessionKey);

            if (res.status === 413) throw new Error("La fotografía debe pesar como máximo 5 MB.");
            const data = await readApiJson<{ url: string }>(res, "No se pudo subir la fotografía.");
            if (useAuthStore.getState().sessionKey === sessionKey) updateHeader("photoUrl", data.url);
        } catch (error) {
            if (useAuthStore.getState().sessionKey === sessionKey) {
                setUploadError(error instanceof Error ? error.message : "No se pudo subir la fotografía.");
            }
        } finally {
            uploadPending.current = false;
            setIsUploading(false);
        }
    };

    const choosePhoto = async (file: File) => {
        if (!sessionKey || readingPhoto.current || uploadPending.current || cropPhoto) return;
        setUploadError(undefined);
        if (file.size > 5 * 1024 * 1024) {
            setUploadError("La fotografía debe pesar como máximo 5 MB.");
            return;
        }
        if (!(file.type === "image/jpeg" || file.type === "image/png" || (!file.type && /\.(?:jpe?g|png)$/i.test(file.name)))) {
            setUploadError("Elige una fotografía JPEG o PNG.");
            return;
        }
        readingPhoto.current = true;
        try {
            const image = await createImageBitmap(file);
            try {
                if (image.width > 4096 || image.height > 4096) {
                    setUploadError("La fotografía debe medir hasta 4096 píxeles por lado.");
                } else if (image.width === image.height) {
                    await handleFile(file);
                } else if (useAuthStore.getState().sessionKey === sessionKey) {
                    setCropPhoto({ file, width: image.width, height: image.height });
                }
            } finally {
                image.close();
            }
        } catch {
            setUploadError("No se pudo leer la fotografía.");
        } finally {
            readingPhoto.current = false;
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
            void choosePhoto(file);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (file) {
            void choosePhoto(file);
        }
    };

    return (
        <div className="flex h-full flex-col gap-5 overflow-y-auto border-r border-border bg-surface-container-low p-4 shadow-lg lg:shadow-none">
            {cropPhoto && <PhotoCropDialog photo={cropPhoto} onClose={() => setCropPhoto(undefined)} onUpload={handleFile} />}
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
                    accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                />
                
                <button type="button"
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className={`w-full py-4 border-2 border-dashed ${isDragging ? 'border-primary bg-primary/20' : 'border-primary/40 hover:border-primary bg-primary/5 hover:bg-primary/10'} transition-colors rounded-lg flex flex-col items-center justify-center gap-2 text-primary cursor-pointer mb-4`}
                >
                    {isUploading ? <LoaderCircle size={20} className="motion-safe:animate-spin" aria-hidden="true" /> : <Upload size={20} aria-hidden="true" />}
                    <span className="text-xs font-bold text-center px-2">
                        {isUploading ? 'Subiendo...' : 'Arrastra o Haz Clic para Subir Fotografía'}
                    </span>
                </button>
                {uploadError && <p role="alert" className="text-sm text-error">{uploadError}</p>}
            </div>

            <div>
                <h3 className="text-xs font-bold font-display uppercase tracking-wider text-on-surface-variant mb-4">Foto seleccionada</h3>
                
                <div className="flex justify-center">
                    <div className="w-32 h-32 aspect-square bg-surface-container-highest rounded-md flex items-center justify-center relative overflow-hidden group border border-surface-container-high">
                        {photoSrc ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={photoSrc} alt="Fotografía del CV" className="w-full h-full object-cover" />
                        ) : photoLoading ? (
                            <LoaderCircle size={24} className="motion-safe:animate-spin" role="status" aria-label="Cargando fotografía" />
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
                {photoError && <p role="alert" className="mt-2 text-sm text-error">{photoError}</p>}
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
