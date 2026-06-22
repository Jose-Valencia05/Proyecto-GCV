"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

import { useState } from "react";
import { useCvStore, TagItem, CvStore } from "../../store/useCvStore";
import { useAuthStore } from "../../store/useAuthStore";

export function SettingsPanel() {
  const token = useAuthStore((state) => state.token) || "";
  const user = useAuthStore((state) => state.user);
  const data = useCvStore((state: CvStore) => state.data);
  const updateTemplateType = useCvStore((state: CvStore) => state.updateTemplateType);
  const saveMyCV = useCvStore((state: CvStore) => state.saveMyCV);
  const tags = useCvStore((state: CvStore) => state.tags);
  const createTag = useCvStore((state: CvStore) => state.createTag);
  const updateTag = useCvStore((state: CvStore) => state.updateTag);
  const deleteTagApi = useCvStore((state: CvStore) => state.deleteTagApi);

  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState("#3b82f6");

  const handleCreateTag = async () => {
    if (newTagName.trim()) {
      await createTag(token, { name: newTagName, colorCode: newTagColor });
      setNewTagName("");
      setNewTagColor("#3b82f6");
    }
  };
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="flex items-center gap-2 p-2 rounded-lg text-on-surface-variant hover:bg-surface-variant/50 transition-colors">
          <span className="material-symbols-outlined text-xl">settings</span>
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] bg-surface text-on-surface border-outline/20">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif">Configuración</DialogTitle>
          <DialogDescription className="text-on-surface-variant">
            Ajusta tus preferencias de cuenta y formato de CV.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Tabs defaultValue="account" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-surface-variant text-on-surface-variant">
              <TabsTrigger value="account" className="data-[state=active]:bg-primary data-[state=active]:text-on-primary">Cuenta</TabsTrigger>
              <TabsTrigger value="format" className="data-[state=active]:bg-primary data-[state=active]:text-on-primary">Formato</TabsTrigger>
              <TabsTrigger value="connections" className="data-[state=active]:bg-primary data-[state=active]:text-on-primary">Conexiones</TabsTrigger>
              <TabsTrigger value="tags" className="data-[state=active]:bg-primary data-[state=active]:text-on-primary">Etiquetas</TabsTrigger>
              <TabsTrigger value="privacy" className="data-[state=active]:bg-primary data-[state=active]:text-on-primary">Privacidad</TabsTrigger>
            </TabsList>
            <TabsContent value="account" className="mt-4 space-y-4">
              <div className="space-y-1">
                <h3 className="text-lg font-medium">Información de Cuenta</h3>
                <p className="text-sm text-on-surface-variant">
                  Actualiza tu correo y contraseña.
                </p>
              </div>
              {/* Account Settings Form Mock */}
              <div className="grid gap-2">
                <label className="text-sm font-medium">Correo Electrónico</label>
                <input disabled type="email" value={user?.email || ""} className="p-2 bg-surface-variant/50 border border-outline/20 rounded-md" />
              </div>
            </TabsContent>
            <TabsContent value="format" className="mt-4 space-y-4">
              <div className="space-y-1">
                <h3 className="text-lg font-medium">Formato de Documento</h3>
                <p className="text-sm text-on-surface-variant">
                  Opciones predeterminadas para exportar tu CV.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <button
                  onClick={async () => {
                      updateTemplateType('ORIGINAL');
                      await saveMyCV(token);
                  }}
                  className={`p-4 border rounded-xl flex flex-col items-center gap-2 transition-all ${data.templateType === 'ORIGINAL' ? 'border-primary bg-primary/10 ring-2 ring-primary/20' : 'border-outline/20 hover:border-primary/50'}`}
                >
                  <div className="w-16 h-20 bg-white border border-outline/30 shadow-sm flex flex-col p-1 gap-1">
                    <div className="w-full h-2 bg-navy rounded-sm"></div>
                    <div className="flex gap-1 flex-1">
                      <div className="w-1/3 h-full bg-surface-variant/30"></div>
                      <div className="w-2/3 h-full bg-surface-variant/10"></div>
                    </div>
                  </div>
                  <span className="font-medium text-sm">Original</span>
                </button>

                <button
                  onClick={async () => {
                      updateTemplateType('HARVARD');
                      await saveMyCV(token);
                  }}
                  className={`p-4 border rounded-xl flex flex-col items-center gap-2 transition-all ${data.templateType === 'HARVARD' ? 'border-primary bg-primary/10 ring-2 ring-primary/20' : 'border-outline/20 hover:border-primary/50'}`}
                >
                  <div className="w-16 h-20 bg-white border border-outline/30 shadow-sm flex flex-col p-2 gap-1.5">
                    <div className="w-full h-1 bg-black rounded-sm mb-1"></div>
                    <div className="w-full h-[2px] bg-outline/30"></div>
                    <div className="w-3/4 h-[2px] bg-outline/30"></div>
                  </div>
                  <span className="font-medium text-sm">Harvard</span>
                </button>

                <button
                  onClick={async () => {
                      updateTemplateType('FAANG');
                      await saveMyCV(token);
                  }}
                  className={`p-4 border rounded-xl flex flex-col items-center gap-2 transition-all ${data.templateType === 'FAANG' ? 'border-primary bg-primary/10 ring-2 ring-primary/20' : 'border-outline/20 hover:border-primary/50'}`}
                >
                  <div className="w-16 h-20 bg-white border border-outline/30 shadow-sm flex flex-col p-2 gap-1.5">
                    <div className="w-1/2 h-1.5 bg-gray-900 rounded-sm mb-1"></div>
                    <div className="flex justify-between items-center w-full">
                      <div className="w-1/3 h-1 bg-gray-800"></div>
                      <div className="w-1/4 h-1 bg-gray-400"></div>
                    </div>
                    <div className="w-full h-[2px] bg-outline/20"></div>
                  </div>
                  <span className="font-medium text-sm">FAANG</span>
                </button>
              </div>
            </TabsContent>
            <TabsContent value="tags" className="mt-4 space-y-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
              <div className="space-y-1">
                <h3 className="text-lg font-medium">Gestión de Etiquetas</h3>
                <p className="text-sm text-on-surface-variant">
                  Crea y personaliza etiquetas para organizar tu contenido.
                </p>
              </div>

              <div className="flex gap-2 items-center">
                <input
                  type="color"
                  value={newTagColor}
                  onChange={(e) => setNewTagColor(e.target.value)}
                  className="w-10 h-10 p-1 bg-surface-variant/50 border border-outline/20 rounded-md cursor-pointer"
                />
                <input
                  type="text"
                  placeholder="Nueva Etiqueta"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  className="flex-1 p-2 bg-surface-variant/50 border border-outline/20 rounded-md outline-none"
                />
                <Button onClick={handleCreateTag} className="bg-primary text-on-primary hover:bg-primary/90">
                  Añadir
                </Button>
              </div>

              <div className="space-y-2 mt-4">
                {tags.map((tag: any) => (
                  <div key={tag.id} className="flex justify-between items-center p-2 border border-outline/20 rounded-md bg-surface-container-lowest">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: tag.colorCode }}></div>
                      <span className="font-medium text-sm">{tag.name}</span>
                    </div>
                    <button onClick={() => deleteTagApi(token, tag.id)} className="text-on-surface-variant hover:text-error transition-colors">
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                  </div>
                ))}
                {tags.length === 0 && (
                  <div className="text-sm text-center text-on-surface-variant p-4">No hay etiquetas creadas.</div>
                )}
              </div>
            </TabsContent>
            <TabsContent value="connections" className="mt-4">
              Enlaza tu cuenta con LinkedIn o GitHub (Próximamente).
            </TabsContent>
            <TabsContent value="privacy" className="mt-4">
              Gestión de datos y opciones de visibilidad pública.
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
