"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface CropPhoto {
    file: File;
    width: number;
    height: number;
}

export function PhotoCropDialog({ photo, onClose, onUpload }: {
    photo: CropPhoto;
    onClose: () => void;
    onUpload: (file: File) => Promise<void>;
}) {
    const [position, setPosition] = useState(50);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");
    const preview = useRef<HTMLImageElement>(null);
    const horizontal = photo.width > photo.height;

    useEffect(() => {
        const url = URL.createObjectURL(photo.file);
        if (preview.current) preview.current.src = url;
        return () => URL.revokeObjectURL(url);
    }, [photo.file]);

    async function uploadCrop() {
        setProcessing(true);
        try {
            const image = await createImageBitmap(photo.file);
            try {
                const side = Math.min(image.width, image.height);
                const canvas = document.createElement("canvas");
                canvas.width = canvas.height = Math.min(1024, side);
                const context = canvas.getContext("2d");
                if (!context) throw new Error();
                const x = (image.width - side) * position / 100;
                const y = (image.height - side) * position / 100;
                context.drawImage(image, x, y, side, side, 0, 0, canvas.width, canvas.height);
                const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
                if (!blob) throw new Error();
                void onUpload(new File([blob], "fotografia.png", { type: "image/png" }));
                onClose();
            } finally {
                image.close();
            }
        } catch {
            setError("No se pudo recortar la fotografía.");
            setProcessing(false);
        }
    }

    return (
        <Dialog open onOpenChange={(open) => { if (!open && !processing) onClose(); }}>
            <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-xl">
                <DialogHeader>
                    <DialogTitle>Encuadra tu fotografía</DialogTitle>
                    <DialogDescription>Elige la parte que aparecerá en el espacio cuadrado del CV.</DialogDescription>
                </DialogHeader>
                {/* The browser renders a local blob selected by the user. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img ref={preview} alt="Encuadre de la fotografía" className="mx-auto aspect-square w-full max-w-48 rounded-lg object-cover"
                    style={{ objectPosition: horizontal ? position + "% 50%" : "50% " + position + "%" }} />
                <label className="grid gap-2 text-sm">
                    {horizontal ? "Posición horizontal" : "Posición vertical"}
                    <input type="range" min="0" max="100" value={position} disabled={processing}
                        onChange={(event) => setPosition(event.target.valueAsNumber)} />
                </label>
                {error && <p role="alert" className="text-sm text-error">{error}</p>}
                <div className="flex flex-wrap justify-end gap-2">
                    <Button type="button" variant="outline" disabled={processing}
                        onClick={() => { void onUpload(photo.file); onClose(); }}>Usar original</Button>
                    <Button type="button" disabled={processing} onClick={() => void uploadCrop()}>Usar recorte</Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
