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
import { Settings, Trash2 } from "lucide-react";

import { useState } from "react";
import { useCvStore, type CvStore } from "../../store/useCvStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useToast } from "@/hooks/use-toast";

export function SettingsPanel() {
  const sessionKey = useAuthStore((state) => state.sessionKey) || "";
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const data = useCvStore((state: CvStore) => state.data);
  const updateTemplateType = useCvStore((state: CvStore) => state.updateTemplateType);
  const tags = useCvStore((state: CvStore) => state.tags);
  const createTag = useCvStore((state: CvStore) => state.createTag);
  const deleteTagApi = useCvStore((state: CvStore) => state.deleteTagApi);
  const { toast } = useToast();

  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState("#3b82f6");
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await logout();
    } catch {
      toast({ title: "No se pudo cerrar sesión", variant: "destructive" });
    } finally {
      setSigningOut(false);
    }
  };

  const handleCreateTag = async () => {
    const name = newTagName.trim();
    if (sessionKey && name) {
      if (!await createTag(sessionKey, { name, colorCode: newTagColor })) {
        toast({ title: "No se pudo crear la etiqueta", variant: "destructive" });
        return;
      }
      setNewTagName("");
      setNewTagColor("#3b82f6");
    }
  };

  const handleDeleteTag = async (id: number) => {
    if (!sessionKey || !await deleteTagApi(sessionKey, id)) {
      toast({ title: "No se pudo eliminar la etiqueta", variant: "destructive" });
    }
  };
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" aria-label="Configuración" className="grid min-h-11 min-w-11 place-items-center rounded-lg text-on-surface-variant hover:bg-surface-variant">
          <Settings size={19} aria-hidden="true" />
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[600px] overflow-y-auto rounded-2xl border-border bg-surface p-4 text-on-surface sm:p-6">
        <DialogHeader className="pr-9 text-left">
          <DialogTitle className="font-editorial text-3xl font-normal">Configuración</DialogTitle>
          <DialogDescription className="text-on-surface-variant">
            Ajusta tus preferencias de cuenta y formato de CV.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Tabs defaultValue="account" className="w-full">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-xl bg-surface-variant p-1 text-on-surface-variant min-[400px]:grid-cols-3 sm:grid-cols-5">
              <TabsTrigger value="account" className="min-h-10 data-[state=active]:bg-surface data-[state=active]:text-primary">Cuenta</TabsTrigger>
              <TabsTrigger value="format" className="min-h-10 data-[state=active]:bg-surface data-[state=active]:text-primary">Formato</TabsTrigger>
              <TabsTrigger value="connections" className="min-h-10 data-[state=active]:bg-surface data-[state=active]:text-primary">Conexiones</TabsTrigger>
              <TabsTrigger value="tags" className="min-h-10 data-[state=active]:bg-surface data-[state=active]:text-primary">Etiquetas</TabsTrigger>
              <TabsTrigger value="privacy" className="min-h-10 data-[state=active]:bg-surface data-[state=active]:text-primary">Privacidad</TabsTrigger>
            </TabsList>
            <TabsContent value="account" className="mt-4 space-y-4">
              <div className="space-y-1">
                <h3 className="text-lg font-medium">Información de Cuenta</h3>
                <p className="text-sm text-on-surface-variant">
                  Consulta el correo asociado a tu cuenta.
                </p>
              </div>
              {/* Account Settings Form Mock */}
              <div className="grid gap-2">
                <label htmlFor="settings-email" className="text-sm font-medium">Correo electrónico</label>
                <input id="settings-email" readOnly type="email" value={user?.email || ""} className="min-w-0 rounded-lg border border-input bg-surface-container p-2" />
              </div>
              <Button type="button" variant="outline" onClick={handleLogout} disabled={signingOut}>
                Cerrar sesión
              </Button>
            </TabsContent>
            <TabsContent value="format" className="mt-4 space-y-4">
              <div className="space-y-1">
                <h3 className="text-lg font-medium">Formato de Documento</h3>
                <p className="text-sm text-on-surface-variant">
                  Opciones predeterminadas para exportar tu CV.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                  type="button" aria-pressed={data.templateType === "ORIGINAL"}
                  onClick={() => updateTemplateType('ORIGINAL')}
                  className={`p-4 border rounded-xl flex flex-col items-center gap-2 transition-all ${data.templateType === 'ORIGINAL' ? 'border-primary bg-primary/10 ring-2 ring-primary/20' : 'border-outline/20 hover:border-primary/50'}`}
                >
                  <div className="w-16 h-20 bg-white border border-outline/30 shadow-sm flex flex-col p-1 gap-1">
                    <div className="w-full h-2 bg-[#002060] rounded-sm"></div>
                    <div className="flex gap-1 flex-1">
                      <div className="w-1/3 h-full bg-surface-variant/30"></div>
                      <div className="w-2/3 h-full bg-surface-variant/10"></div>
                    </div>
                  </div>
                  <span className="font-medium text-sm">Original</span>
                </button>

                <button
                  type="button" aria-pressed={data.templateType === "HARVARD"}
                  onClick={() => updateTemplateType('HARVARD')}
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
                  type="button" aria-pressed={data.templateType === "FAANG"}
                  onClick={() => updateTemplateType('FAANG')}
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
                  className="min-w-0 flex-1 rounded-lg border border-input bg-surface-container p-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                />
                <Button onClick={handleCreateTag} className="bg-primary text-on-primary hover:bg-primary/90">
                  Añadir
                </Button>
              </div>

              <div className="space-y-2 mt-4">
                {tags.map((tag) => (
                  <div key={tag.id} className="flex justify-between items-center p-2 border border-outline/20 rounded-md bg-surface-container-lowest">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: tag.colorCode }}></div>
                      <span className="font-medium text-sm">{tag.name}</span>
                    </div>
                    <button onClick={() => handleDeleteTag(tag.id)} aria-label={`Eliminar etiqueta ${tag.name}`} className="text-on-surface-variant hover:text-error transition-colors">
                      <Trash2 size={16} aria-hidden="true" />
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
