"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { useCvStore, type CvStore } from "../../store/useCvStore";
import { useAuthStore } from "../../store/useAuthStore";
import { useToast } from "@/hooks/use-toast";
import TagSelector from "./TagSelector";
import { RichTextEditor } from "./RichTextEditor";
import { PeriodFields } from "./PeriodFields";
import { SkillGroupsEditor } from "./SkillGroupsEditor";
import { LANGUAGE_LEVELS, STUDY_STATUSES, currentCvMonth, formatPeriod, sortExperiences, sortLanguages } from "@/lib/cv-fields";
import { hasCvRichText } from "@/lib/cv-rich-text";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Editor() {
    const data = useCvStore((state: CvStore) => state.data);
    const updateHeader = useCvStore((state: CvStore) => state.updateHeader);
    const summaries = useCvStore((state: CvStore) => state.summaries);
    const addSummary = useCvStore((state: CvStore) => state.addSummary);
    const updateSummary = useCvStore((state: CvStore) => state.updateSummary);
    const removeSummary = useCvStore((state: CvStore) => state.removeSummary);
    const availableTags = useCvStore((state: CvStore) => state.tags);
    const exportTags = useCvStore((state) => state.exportTags);
    const setExportTags = useCvStore((state) => state.setExportTags);
    const updateExperience = useCvStore((state: CvStore) => state.updateExperience);
    const removeExperience = useCvStore((state: CvStore) => state.removeExperience);
    const addExperience = useCvStore((state: CvStore) => state.addExperience);

    const updateEducation = useCvStore((state: CvStore) => state.updateEducation);
    const removeEducation = useCvStore((state: CvStore) => state.removeEducation);
    const addEducation = useCvStore((state: CvStore) => state.addEducation);

    const updateCertification = useCvStore((state: CvStore) => state.updateCertification);
    const removeCertification = useCvStore((state: CvStore) => state.removeCertification);
    const addCertification = useCvStore((state: CvStore) => state.addCertification);

    const updateLanguage = useCvStore((state: CvStore) => state.updateLanguage);
    const removeLanguage = useCvStore((state: CvStore) => state.removeLanguage);
    const addLanguage = useCvStore((state: CvStore) => state.addLanguage);

    const [openSection, setOpenSection] = useState<string>("Perfil");
    const [summaryPending, setSummaryPending] = useState(false);

    const sessionKey = useAuthStore((state) => state.sessionKey);
    const summaryDirty = useCvStore((state) => state.summaryDirty);
    const summarySaving = useCvStore((state) => state.summarySaving);
    const summaryError = useCvStore((state) => state.summaryError);
    const savePendingSummaries = useCvStore((state) => state.savePendingSummaries);
    const deleteSummary = useCvStore((state) => state.deleteSummaryApi);
    const { toast } = useToast();

    useEffect(() => {
        if (!sessionKey || summaryDirty.size === 0) return;
        const timer = window.setTimeout(() => void savePendingSummaries(sessionKey), 1500);
        return () => window.clearTimeout(timer);
    }, [summaryDirty, sessionKey, savePendingSummaries]);

    const persistSummary = async (action: (sessionKey: string) => Promise<boolean>, successMessage: string) => {
        if (!sessionKey || summaryPending) return;
        setSummaryPending(true);
        try {
            if (await action(sessionKey)) {
                toast({ title: successMessage });
            } else {
                toast({ title: "No se pudo guardar el cambio en el resumen", variant: "destructive" });
            }
        } finally {
            setSummaryPending(false);
        }
    };

    return (
        <div className="custom-scrollbar flex h-full flex-col overflow-y-auto bg-surface md:border-r md:border-border">
            <div className="p-4 lg:p-6">
                <h2 className="mb-5 font-editorial text-3xl font-normal tracking-tight text-on-surface">Editor de contenido</h2>

                <section className="mb-6 space-y-2">
                    <h3 className="text-sm font-bold text-on-surface">Filtrar CV por etiquetas</h3>
                    <p className="text-xs text-on-surface-variant">
                        Aplica a la vista previa y al PDF. Sin selección se usa el perfil completo.
                    </p>
                    <TagSelector selectedTags={exportTags} onChange={setExportTags} label="Etiquetas del CV" />
                    {exportTags.length > 0 && (
                        <button type="button" onClick={() => setExportTags([])} className="text-xs font-bold text-primary hover:underline">
                            Quitar filtros
                        </button>
                    )}
                </section>

                <div className="space-y-4">
                    {/* Perfil */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            type="button" aria-expanded={openSection === "Perfil"}
                            onClick={() => setOpenSection(openSection === "Perfil" ? "" : "Perfil")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Datos Personales</span>
                            <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-on-surface-variant transition-transform" style={{ transform: openSection === "Perfil" ? "rotate(180deg)" : undefined }} />
                        </button>
                        {openSection === "Perfil" && (
                            <div className="p-4 space-y-4">
                                <div className="space-y-2">
                                    <label htmlFor="cv-profile-name" className="block text-xs font-label uppercase text-on-surface-variant">Nombre Completo</label>
                                    <input id="cv-profile-name"
                                        type="text"
                                        value={data.header.name}
                                        onChange={(e) => updateHeader("name", e.target.value)}
                                        className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="cv-profile-title" className="block text-xs font-label uppercase text-on-surface-variant">Título Profesional</label>
                                    <input id="cv-profile-title"
                                        type="text"
                                        value={data.header.title}
                                        onChange={(e) => updateHeader("title", e.target.value)}
                                        className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label htmlFor="cv-profile-email" className="block text-xs font-label uppercase text-on-surface-variant">Email</label>
                                        <input id="cv-profile-email"
                                            type="email"
                                            value={data.header.email}
                                            onChange={(e) => updateHeader("email", e.target.value)}
                                            className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="cv-profile-phone" className="block text-xs font-label uppercase text-on-surface-variant">Teléfono</label>
                                        <input id="cv-profile-phone"
                                            type="text"
                                            value={data.header.phone}
                                            onChange={(e) => updateHeader("phone", e.target.value)}
                                            className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label htmlFor="cv-profile-linkedin" className="block text-xs font-label uppercase text-on-surface-variant">LinkedIn</label>
                                        <input id="cv-profile-linkedin"
                                            type="text"
                                            aria-label="URL de LinkedIn"
                                            inputMode="url"
                                            maxLength={255}
                                            value={data.header.linkedin}
                                            onChange={(e) => updateHeader("linkedin", e.target.value)}
                                            className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                        />
                                    </div>
                                    <label className="block space-y-2 text-xs font-label uppercase text-on-surface-variant">
                                        URL de Git
                                        <input type="text" inputMode="url" maxLength={255} value={data.header.gitUrl ?? ""}
                                            onChange={(event) => updateHeader("gitUrl", event.target.value)}
                                            className="w-full rounded-md border-none bg-surface-container-highest px-3 py-2 text-sm normal-case text-on-surface focus:ring-1 focus:ring-primary" />
                                    </label>
                                    <div className="space-y-2">
                                        <label htmlFor="cv-profile-location" className="block text-xs font-label uppercase text-on-surface-variant">Ubicación</label>
                                        <input id="cv-profile-location"
                                            type="text"
                                            value={data.header.location}
                                            onChange={(e) => updateHeader("location", e.target.value)}
                                            className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Resumen */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            type="button" aria-expanded={openSection === "Resumen"}
                            onClick={() => setOpenSection(openSection === "Resumen" ? "" : "Resumen")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Resumen Profesional</span>
                            <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-on-surface-variant transition-transform" style={{ transform: openSection === "Resumen" ? "rotate(180deg)" : undefined }} />
                        </button>
                        {openSection === "Resumen" && (
                            <div className="p-4 space-y-6">
                                {summaries.map((sum, index) => (
                                    <div key={sum.editorKey ?? sum.id} className={`p-4 rounded-md space-y-4 relative group border-l-4 ${sum.isActive ? 'bg-surface-container-high border-primary' : 'bg-surface-container border-outline'}`}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-label text-on-surface-variant uppercase">Versión {index + 1}</span>
                                                {sum.isActive && <span className="text-[10px] bg-primary text-on-primary px-2 py-0.5 rounded-full font-bold uppercase">Activo</span>}
                                            </div>
                                            <div className="flex gap-2">
                                                {!sum.isActive && (
                                                    <button
                                                        type="button"
                                                        disabled={summaryPending || summarySaving || !hasCvRichText(sum.content)}
                                                        onClick={() => updateSummary(sum.id, { isActive: true })}
                                                        className="text-xs text-primary hover:underline font-bold disabled:opacity-50"
                                                    >
                                                        Activar
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    disabled={summaryPending || summarySaving}
                                                    aria-label={`Eliminar resumen, versión ${index + 1}`}
                                                    onClick={() => {
                                                        if (!window.confirm(`¿Eliminar la versión ${index + 1} del resumen?`)) return;
                                                        if (sum.id < 0) removeSummary(sum.id);
                                                        else void persistSummary((sessionKey) => deleteSummary(sessionKey, sum.id), "Resumen eliminado");
                                                    }}
                                                    className="text-on-surface-variant hover:text-error transition-colors disabled:opacity-50"
                                                >
                                                    <Trash2 size={16} aria-hidden="true" />
                                                </button>
                                            </div>
                                        </div>
                                        <RichTextEditor
                                            value={sum.content}
                                            onChange={(val) => updateSummary(sum.id, { content: val })}
                                        />
                                        <div className="space-y-2">
                                            <label className="block text-xs font-label uppercase text-on-surface-variant">Etiquetas</label>
                                            <TagSelector 
                                                selectedTags={sum.tags.map((tag) => tag.name)}
                                                onChange={(newTags) => updateSummary(sum.id, {
                                                    tags: availableTags.filter((tag) => newTags.includes(tag.name)),
                                                })}
                                            />
                                        </div>
                                        <p role="status" className="text-xs text-on-surface-variant">
                                            {!hasCvRichText(sum.content) ? "Escribe un resumen para guardarlo."
                                                : summaryDirty.has(sum.id) ? (summarySaving ? "Guardando…" : "Cambios pendientes") : "Guardado"}
                                        </p>
                                    </div>
                                ))}
                                {summaryError && (
                                    <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-error">
                                        {summaryError}
                                        <button type="button" className="underline" disabled={summarySaving}
                                            onClick={() => { if (sessionKey) void savePendingSummaries(sessionKey); }}>Reintentar</button>
                                    </div>
                                )}
                                <button onClick={() => addSummary({ id: -Date.now(), content: "", isActive: summaries.length === 0, tags: [] })} className="w-full py-2 bg-surface-container-highest hover:bg-primary hover:text-on-primary transition-colors text-sm font-bold rounded-md flex items-center justify-center gap-2">
                                    <Plus size={16} aria-hidden="true" />
                                    Agregar Resumen
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Experiencia */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            type="button" aria-expanded={openSection === "Experiencia"}
                            onClick={() => setOpenSection(openSection === "Experiencia" ? "" : "Experiencia")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Experiencia Laboral</span>
                            <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-on-surface-variant transition-transform" style={{ transform: openSection === "Experiencia" ? "rotate(180deg)" : undefined }} />
                        </button>
                        {openSection === "Experiencia" && (
                            <div className="p-4 space-y-6">
                                {sortExperiences(data.experience).map((exp) => (
                                    <details key={exp.editorKey ?? exp.id} open className="group rounded-md border-l-2 border-primary bg-surface-container">
                                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-md px-4 py-3 text-on-surface hover:bg-surface-container-high focus-visible:outline focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                                            <span className="min-w-0 break-words">
                                                <span className="block text-sm font-bold">{exp.company || "Empresa sin nombre"}</span>
                                                {exp.title && <span className="block text-sm">{exp.title}</span>}
                                                <span className="block text-xs text-on-surface-variant">{formatPeriod(exp, exp.isCurrent)}</span>
                                            </span>
                                            <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-on-surface-variant transition-transform group-open:rotate-180" />
                                        </summary>
                                        <div className="space-y-4 border-t border-surface-container-highest p-4">
                                            <div className="flex justify-end">
                                                <button type="button" aria-label="Eliminar experiencia" onClick={() => removeExperience(exp.id)}
                                                    className="text-on-surface-variant hover:text-error">
                                                    <Trash2 size={16} aria-hidden="true" />
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="col-span-2 space-y-2">
                                                    <label className="block text-xs font-label uppercase text-on-surface-variant">Empresa</label>
                                                    <input
                                                        type="text"
                                                        aria-label="Empresa"
                                                        value={exp.company}
                                                        onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                                                        className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                                    />
                                                </div>
                                                <div className="col-span-2">
                                                    <PeriodFields period={exp} hideEnd={exp.isCurrent}
                                                        onChange={(period) => updateExperience(exp.id, period)}>
                                                        <label className="inline-flex items-center gap-2 text-xs text-on-surface">
                                                            <input type="checkbox" checked={exp.isCurrent}
                                                                onChange={(event) => updateExperience(exp.id, { isCurrent: event.target.checked })} />
                                                            Trabajo actual
                                                        </label>
                                                    </PeriodFields>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="block text-xs font-label uppercase text-on-surface-variant">Título / Puesto</label>
                                                <input
                                                    type="text"
                                                    aria-label="Título o puesto"
                                                    value={exp.title}
                                                    onChange={(e) => updateExperience(exp.id, { title: e.target.value })}
                                                    className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="block text-xs font-label uppercase text-on-surface-variant">Etiquetas</label>
                                                <TagSelector
                                                    selectedTags={exp.tags || []}
                                                    onChange={(tags) => updateExperience(exp.id, { tags })}
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <label className="block text-xs font-label uppercase text-on-surface-variant">Descripción (Logros y responsabilidades)</label>
                                                <RichTextEditor
                                                    value={exp.description}
                                                    onChange={(val) => updateExperience(exp.id, { description: val })}
                                                />
                                            </div>
                                        </div>
                                    </details>
                                ))}
                                <button onClick={() => addExperience({ id: `exp-${Date.now()}`, company: "", startMonth: "", startYear: "", endMonth: "", endYear: "", isCurrent: false, title: "", description: "", tags: [] })} className="w-full py-2 bg-surface-container-highest hover:bg-primary hover:text-on-primary transition-colors text-sm font-bold rounded-md flex items-center justify-center gap-2">
                                    <Plus size={16} aria-hidden="true" />
                                    Agregar Experiencia
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Educación */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            type="button" aria-expanded={openSection === "Educación"}
                            onClick={() => setOpenSection(openSection === "Educación" ? "" : "Educación")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Formación Académica</span>
                            <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-on-surface-variant transition-transform" style={{ transform: openSection === "Educación" ? "rotate(180deg)" : undefined }} />
                        </button>
                        {openSection === "Educación" && (
                            <div className="p-4 space-y-6">
                                {data.education.map((edu) => (
                                    <div key={edu.id} className="p-4 bg-surface-container rounded-md border-l-2 border-primary space-y-4 relative group">
                                        <button type="button" aria-label="Eliminar formación académica" onClick={() => removeEducation(edu.id)} className="absolute top-2 right-2 text-on-surface-variant hover:text-error transition-opacity focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100">
                                            <Trash2 size={16} aria-hidden="true" />
                                        </button>
                                        <div className="space-y-2">
                                            <label className="block text-xs font-label uppercase text-on-surface-variant">Grado / Título</label>
                                            <input
                                                type="text"
                                                aria-label="Grado o título"
                                                value={edu.degree}
                                                onChange={(e) => updateEducation(edu.id, { degree: e.target.value })}
                                                className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-xs font-label uppercase text-on-surface-variant">Institución</label>
                                            <input
                                                type="text"
                                                aria-label="Institución"
                                                value={edu.school}
                                                onChange={(e) => updateEducation(edu.id, { school: e.target.value })}
                                                className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-xs uppercase text-on-surface-variant">Estado de los estudios</label>
                                            <Select value={edu.status || "UNSPECIFIED"} onValueChange={(status) =>
                                                updateEducation(edu.id, { status: status === "UNSPECIFIED" ? "" : status })}>
                                                <SelectTrigger aria-label="Estado de los estudios" className="border-none bg-surface-container-highest">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="UNSPECIFIED">Sin especificar</SelectItem>
                                                    {STUDY_STATUSES.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <PeriodFields period={edu} hideEnd={edu.status === "CURRENT" || edu.status === "PAUSED"}
                                            onChange={(period) => updateEducation(edu.id, period)} />
                                        <div className="space-y-2">
                                            <label className="block text-xs font-label uppercase text-on-surface-variant">Nota / Descripción Adicional</label>
                                            <textarea
                                                rows={2}
                                                aria-label="Nota académica"
                                                value={edu.note}
                                                onChange={(e) => updateEducation(edu.id, { note: e.target.value })}
                                                className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                            />
                                        </div>
                                        <label className="flex items-center gap-2 text-sm text-on-surface">
                                            <input type="checkbox" checked={edu.includeInCv !== false}
                                                onChange={(event) => updateEducation(edu.id, { includeInCv: event.target.checked })} />
                                            Mostrar formación en el CV
                                        </label>
                                    </div>
                                ))}
                                <button onClick={() => addEducation({ id: `edu-${Date.now()}`, degree: "", school: "", note: "" })} className="w-full py-2 bg-surface-container-highest hover:bg-primary hover:text-on-primary transition-colors text-sm font-bold rounded-md flex items-center justify-center gap-2">
                                    <Plus size={16} aria-hidden="true" />
                                    Agregar Educación
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Certificaciones */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            type="button" aria-expanded={openSection === "Certificaciones"}
                            onClick={() => setOpenSection(openSection === "Certificaciones" ? "" : "Certificaciones")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Certificaciones</span>
                            <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-on-surface-variant transition-transform" style={{ transform: openSection === "Certificaciones" ? "rotate(180deg)" : undefined }} />
                        </button>
                        {openSection === "Certificaciones" && (
                            <div className="p-4 space-y-6">
                                {data.certifications.map((cert) => (
                                    <div key={cert.id} className="p-4 bg-surface-container rounded-md border-l-2 border-primary space-y-4 relative group">
                                        <button type="button" aria-label="Eliminar certificación" onClick={() => removeCertification(cert.id)} className="absolute top-2 right-2 text-on-surface-variant hover:text-error transition-opacity focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100">
                                            <Trash2 size={16} aria-hidden="true" />
                                        </button>
                                        <div className="space-y-2">
                                            <label className="block text-xs font-label uppercase text-on-surface-variant">Nombre de Certificación</label>
                                            <input
                                                type="text"
                                                aria-label="Nombre de certificación"
                                                value={cert.title}
                                                onChange={(e) => updateCertification(cert.id, { title: e.target.value })}
                                                className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label htmlFor={`certification-issuer-${cert.id}`} className="block text-xs font-label uppercase text-on-surface-variant">Emisor</label>
                                                <input
                                                    id={`certification-issuer-${cert.id}`}
                                                    type="text"
                                                    value={cert.issuer}
                                                    onChange={(e) => updateCertification(cert.id, { issuer: e.target.value })}
                                                    className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label htmlFor={`certification-date-${cert.id}`} className="block text-xs font-label uppercase text-on-surface-variant">Mes y año</label>
                                                <input
                                                    id={`certification-date-${cert.id}`}
                                                    type="month"
                                                    max={currentCvMonth()}
                                                    value={/^\d{4}-\d{2}$/.test(cert.date) ? cert.date : ""}
                                                    onChange={(event) => {
                                                        if (event.target.validity.valid) updateCertification(cert.id, { date: event.target.value });
                                                        else event.target.reportValidity();
                                                    }}
                                                    className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                                />
                                                {cert.date && !/^\d{4}-\d{2}$/.test(cert.date) && (
                                                    <p className="text-xs text-on-surface-variant">Fecha guardada {cert.date}</p>
                                                )}
                                            </div>
                                        </div>
                                        <label className="flex items-center gap-2 text-sm text-on-surface">
                                            <input type="checkbox" checked={cert.includeInCv !== false}
                                                onChange={(event) => updateCertification(cert.id, { includeInCv: event.target.checked })} />
                                            Mostrar certificación en el CV
                                        </label>
                                    </div>
                                ))}
                                <button onClick={() => addCertification({ id: `cert-${Date.now()}`, title: "", issuer: "", date: "" })} className="w-full py-2 bg-surface-container-highest hover:bg-primary hover:text-on-primary transition-colors text-sm font-bold rounded-md flex items-center justify-center gap-2">
                                    <Plus size={16} aria-hidden="true" />
                                    Agregar Certificación
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Idiomas */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            type="button" aria-expanded={openSection === "Idiomas"}
                            onClick={() => setOpenSection(openSection === "Idiomas" ? "" : "Idiomas")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Idiomas</span>
                            <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-on-surface-variant transition-transform" style={{ transform: openSection === "Idiomas" ? "rotate(180deg)" : undefined }} />
                        </button>
                        {openSection === "Idiomas" && (
                            <div className="p-4 space-y-6">
                                {sortLanguages(data.languages).map((lang) => (
                                    <div key={lang.id} className="p-4 bg-surface-container rounded-md border-l-2 border-primary space-y-4 relative group">
                                        <button type="button" aria-label="Eliminar idioma" onClick={() => removeLanguage(lang.id)} className="absolute top-2 right-2 text-on-surface-variant hover:text-error transition-opacity focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100 z-10">
                                            <Trash2 size={16} aria-hidden="true" />
                                        </button>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="block text-xs font-label uppercase text-on-surface-variant">Idioma</label>
                                                <input
                                                    type="text"
                                                    aria-label="Idioma"
                                                    value={lang.name}
                                                    onChange={(e) => updateLanguage(lang.id, { name: e.target.value })}
                                                    className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="block text-xs font-label uppercase text-on-surface-variant">Nivel</label>
                                                <Select value={lang.level} onValueChange={(level) => {
                                                    const selected = LANGUAGE_LEVELS.find(({ value }) => value === level);
                                                    if (selected) updateLanguage(lang.id, { level, percentage: selected.percentage });
                                                }}>
                                                    <SelectTrigger aria-label="Nivel de idioma" className="border-none bg-surface-container-highest">
                                                        <SelectValue placeholder="Nivel">{lang.level || undefined}</SelectValue>
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {LANGUAGE_LEVELS.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <button onClick={() => addLanguage({ id: `lang-${Date.now()}`, name: "", level: "B1", percentage: 50 })} className="w-full py-2 bg-surface-container-highest hover:bg-primary hover:text-on-primary transition-colors text-sm font-bold rounded-md flex items-center justify-center gap-2">
                                    <Plus size={16} aria-hidden="true" />
                                    Agregar Idioma
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Habilidades (Skills) */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            type="button" aria-expanded={openSection === "Habilidades"}
                            onClick={() => setOpenSection(openSection === "Habilidades" ? "" : "Habilidades")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Habilidades Técnicas</span>
                            <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-on-surface-variant transition-transform" style={{ transform: openSection === "Habilidades" ? "rotate(180deg)" : undefined }} />
                        </button>
                        {openSection === "Habilidades" && <SkillGroupsEditor />}
                    </div>

                </div>
            </div>
        </div>
    );
}
