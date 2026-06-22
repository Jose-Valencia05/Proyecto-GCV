"use client";

import { useState, useEffect, useRef } from "react";
import { useCvStore, SummaryItem, CvStore } from "../../store/useCvStore";
import { useAuthStore } from "../../store/useAuthStore";
import TagSelector from "./TagSelector";
import { RichTextEditor } from "./RichTextEditor";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 1920 + 1 }, (_, i) => (currentYear - i).toString());

export default function Editor() {
    const data = useCvStore((state: CvStore) => state.data);
    const updateHeader = useCvStore((state: CvStore) => state.updateHeader);
    const summaries = useCvStore((state: CvStore) => state.summaries);
    const addSummary = useCvStore((state: CvStore) => state.addSummary);
    const updateSummary = useCvStore((state: CvStore) => state.updateSummary);
    const removeSummary = useCvStore((state: CvStore) => state.removeSummary);
    const setActiveSummary = useCvStore((state: CvStore) => state.setActiveSummary);
    const availableTags = useCvStore((state: CvStore) => state.tags);

    const updateSkills = useCvStore((state: CvStore) => state.updateSkills);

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

    const token = useAuthStore((state) => state.token);
    const saveMyCV = useCvStore((state: CvStore) => state.saveMyCV);
    const isHydrating = useCvStore((state: CvStore) => state.isHydrating);
    const isInitialMount = useRef(true);

    useEffect(() => {
        if (isHydrating || isInitialMount.current) {
            if (!isHydrating) isInitialMount.current = false;
            return;
        }

        const timeoutId = setTimeout(() => {
            if (token) {
                saveMyCV(token);
            }
        }, 1500);

        return () => clearTimeout(timeoutId);
    }, [data, token, saveMyCV, isHydrating]);

    return (
        <div className="h-full flex flex-col bg-surface overflow-y-auto custom-scrollbar border-r border-surface-container-highest">
            <div className="p-6">
                <h2 className="text-xl font-headline font-bold text-primary mb-6">Editor de Contenido</h2>

                <div className="space-y-4">
                    {/* Perfil */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            onClick={() => setOpenSection(openSection === "Perfil" ? "" : "Perfil")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Datos Personales</span>
                            <span className="material-symbols-outlined text-on-surface-variant transition-transform duration-200" style={{ transform: openSection === "Perfil" ? "rotate(180deg)" : "rotate(0deg)" }}>
                                expand_more
                            </span>
                        </button>
                        {openSection === "Perfil" && (
                            <div className="p-4 space-y-4">
                                <div className="space-y-2">
                                    <label className="block text-xs font-label uppercase text-on-surface-variant">Nombre Completo</label>
                                    <input
                                        type="text"
                                        value={data.header.name}
                                        onChange={(e) => updateHeader("name", e.target.value)}
                                        className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-label uppercase text-on-surface-variant">Título Profesional</label>
                                    <input
                                        type="text"
                                        value={data.header.title}
                                        onChange={(e) => updateHeader("title", e.target.value)}
                                        className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="block text-xs font-label uppercase text-on-surface-variant">Email</label>
                                        <input
                                            type="email"
                                            value={data.header.email}
                                            onChange={(e) => updateHeader("email", e.target.value)}
                                            className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-xs font-label uppercase text-on-surface-variant">Teléfono</label>
                                        <input
                                            type="text"
                                            value={data.header.phone}
                                            onChange={(e) => updateHeader("phone", e.target.value)}
                                            className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-xs font-label uppercase text-on-surface-variant">LinkedIn</label>
                                        <input
                                            type="text"
                                            value={data.header.linkedin}
                                            onChange={(e) => updateHeader("linkedin", e.target.value)}
                                            className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-xs font-label uppercase text-on-surface-variant">Ubicación</label>
                                        <input
                                            type="text"
                                            value={data.header.location}
                                            onChange={(e) => updateHeader("location", e.target.value)}
                                            className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                        />
                                    </div>
                                </div>
                                {data.templateType === 'ORIGINAL' && (
                                    <div className="space-y-2">
                                        <label className="block text-xs font-label uppercase text-on-surface-variant">Foto de Perfil (URL)</label>
                                        <input
                                            type="text"
                                            value={data.header.photoUrl}
                                            onChange={(e) => updateHeader("photoUrl", e.target.value)}
                                            placeholder="https://ejemplo.com/mifoto.jpg"
                                            className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                        />
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Resumen */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            onClick={() => setOpenSection(openSection === "Resumen" ? "" : "Resumen")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Resumen Profesional</span>
                            <span className="material-symbols-outlined text-on-surface-variant transition-transform duration-200" style={{ transform: openSection === "Resumen" ? "rotate(180deg)" : "rotate(0deg)" }}>
                                expand_more
                            </span>
                        </button>
                        {openSection === "Resumen" && (
                            <div className="p-4 space-y-6">
                                {summaries.map((sum: any) => (
                                    <div key={sum.id} className={`p-4 rounded-md space-y-4 relative group border-l-4 ${sum.isActive ? 'bg-surface-container-high border-primary' : 'bg-surface-container border-outline'}`}>
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-label text-on-surface-variant uppercase">Versión {sum.id > 0 ? sum.id : 'Nueva'}</span>
                                                {sum.isActive && <span className="text-[10px] bg-primary text-on-primary px-2 py-0.5 rounded-full font-bold uppercase">Activo</span>}
                                            </div>
                                            <div className="flex gap-2">
                                                {!sum.isActive && (
                                                    <button onClick={() => setActiveSummary(sum.id)} className="text-xs text-primary hover:underline font-bold">
                                                        Activar
                                                    </button>
                                                )}
                                                <button onClick={() => removeSummary(sum.id)} className="text-on-surface-variant hover:text-error transition-colors">
                                                    <span className="material-symbols-outlined text-sm">delete</span>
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
                                                selectedTags={sum.tags?.map((t: any) => t.name) || []} 
                                                onChange={(newTags) => {
                                                    const newTagItems = newTags.map(name => availableTags.find((t: any) => t.name === name)).filter(Boolean);
                                                    updateSummary(sum.id, { tags: newTagItems as any });
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                                <button onClick={() => addSummary({ id: -Date.now(), content: "", isActive: summaries.length === 0, tags: [] })} className="w-full py-2 bg-surface-container-highest hover:bg-primary hover:text-on-primary transition-colors text-sm font-bold rounded-md flex items-center justify-center gap-2">
                                    <span className="material-symbols-outlined text-sm">add</span>
                                    Agregar Resumen
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Experiencia */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            onClick={() => setOpenSection(openSection === "Experiencia" ? "" : "Experiencia")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Experiencia Laboral</span>
                            <span className="material-symbols-outlined text-on-surface-variant transition-transform duration-200" style={{ transform: openSection === "Experiencia" ? "rotate(180deg)" : "rotate(0deg)" }}>
                                expand_more
                            </span>
                        </button>
                        {openSection === "Experiencia" && (
                            <div className="p-4 space-y-6">
                                {data.experience.map((exp: any) => (
                                    <div key={exp.id} className="p-4 bg-surface-container rounded-md border-l-2 border-primary space-y-4 relative group">
                                        <button onClick={() => removeExperience(exp.id)} className="absolute top-2 right-2 text-on-surface-variant hover:text-error opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="material-symbols-outlined text-sm">delete</span>
                                        </button>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="block text-xs font-label uppercase text-on-surface-variant">Empresa</label>
                                                <input
                                                    type="text"
                                                    value={exp.company}
                                                    onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                                                    className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                                />
                                            </div>
                                            <div className="col-span-2 space-y-4">
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="block text-xs font-label uppercase text-on-surface-variant">Fecha de Inicio</label>
                                                        <div className="flex gap-2">
                                                            <Select value={exp.startMonth} onValueChange={(val) => updateExperience(exp.id, { startMonth: val })}>
                                                                <SelectTrigger className="w-1/2 bg-surface-container-highest border-none">
                                                                    <SelectValue placeholder="Mes" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {MONTHS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                                                                </SelectContent>
                                                            </Select>
                                                            <Select value={exp.startYear} onValueChange={(val) => updateExperience(exp.id, { startYear: val })}>
                                                                <SelectTrigger className="w-1/2 bg-surface-container-highest border-none">
                                                                    <SelectValue placeholder="Año" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {YEARS.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                                                                </SelectContent>
                                                            </Select>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <label className="block text-xs font-label uppercase text-on-surface-variant">Fecha de Fin</label>
                                                            <label className="flex items-center gap-2 text-xs text-on-surface cursor-pointer">
                                                                <input 
                                                                    type="checkbox" 
                                                                    checked={exp.isCurrent} 
                                                                    onChange={(e) => updateExperience(exp.id, { isCurrent: e.target.checked, endMonth: "", endYear: "" })}
                                                                    className="w-4 h-4 rounded text-primary focus:ring-primary border-surface-container-highest"
                                                                />
                                                                Trabajo actual
                                                            </label>
                                                        </div>
                                                        {!exp.isCurrent && (
                                                            <div className="flex gap-2">
                                                                <Select value={exp.endMonth} onValueChange={(val) => updateExperience(exp.id, { endMonth: val })}>
                                                                    <SelectTrigger className="w-1/2 bg-surface-container-highest border-none">
                                                                        <SelectValue placeholder="Mes" />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {MONTHS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                                                                    </SelectContent>
                                                                </Select>
                                                                <Select value={exp.endYear} onValueChange={(val) => updateExperience(exp.id, { endYear: val })}>
                                                                    <SelectTrigger className="w-1/2 bg-surface-container-highest border-none">
                                                                        <SelectValue placeholder="Año" />
                                                                    </SelectTrigger>
                                                                    <SelectContent>
                                                                        {YEARS.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                                                                    </SelectContent>
                                                                </Select>
                                                            </div>
                                                        )}
                                                        {!exp.isCurrent && exp.startYear && exp.endYear && (
                                                            (parseInt(exp.endYear) < parseInt(exp.startYear) || 
                                                            (exp.endYear === exp.startYear && MONTHS.indexOf(exp.endMonth) < MONTHS.indexOf(exp.startMonth))) && (
                                                                <p className="text-xs text-error mt-1 font-bold">La fecha de fin no puede ser anterior a la de inicio.</p>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-xs font-label uppercase text-on-surface-variant">Título / Puesto</label>
                                            <input
                                                type="text"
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
                                ))}
                                <button onClick={() => addExperience({ id: `exp-${Date.now()}`, company: "", startMonth: "", startYear: "", endMonth: "", endYear: "", isCurrent: false, title: "", description: "", tags: [] })} className="w-full py-2 bg-surface-container-highest hover:bg-primary hover:text-on-primary transition-colors text-sm font-bold rounded-md flex items-center justify-center gap-2">
                                    <span className="material-symbols-outlined text-sm">add</span>
                                    Agregar Experiencia
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Educación */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            onClick={() => setOpenSection(openSection === "Educación" ? "" : "Educación")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Formación Académica</span>
                            <span className="material-symbols-outlined text-on-surface-variant transition-transform duration-200" style={{ transform: openSection === "Educación" ? "rotate(180deg)" : "rotate(0deg)" }}>
                                expand_more
                            </span>
                        </button>
                        {openSection === "Educación" && (
                            <div className="p-4 space-y-6">
                                {data.education.map((edu: any) => (
                                    <div key={edu.id} className="p-4 bg-surface-container rounded-md border-l-2 border-primary space-y-4 relative group">
                                        <button onClick={() => removeEducation(edu.id)} className="absolute top-2 right-2 text-on-surface-variant hover:text-error opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="material-symbols-outlined text-sm">delete</span>
                                        </button>
                                        <div className="space-y-2">
                                            <label className="block text-xs font-label uppercase text-on-surface-variant">Grado / Título</label>
                                            <input
                                                type="text"
                                                value={edu.degree}
                                                onChange={(e) => updateEducation(edu.id, { degree: e.target.value })}
                                                className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-xs font-label uppercase text-on-surface-variant">Institución y Fechas</label>
                                            <input
                                                type="text"
                                                value={edu.school}
                                                onChange={(e) => updateEducation(edu.id, { school: e.target.value })}
                                                className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-xs font-label uppercase text-on-surface-variant">Nota / Descripción Adicional</label>
                                            <textarea
                                                rows={2}
                                                value={edu.note}
                                                onChange={(e) => updateEducation(edu.id, { note: e.target.value })}
                                                className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-xs font-label uppercase text-on-surface-variant">Etiquetas</label>
                                            <TagSelector 
                                                selectedTags={edu.tags || []} 
                                                onChange={(tags) => updateEducation(edu.id, { tags })} 
                                            />
                                        </div>
                                    </div>
                                ))}
                                <button onClick={() => addEducation({ id: `edu-${Date.now()}`, degree: "", school: "", note: "" })} className="w-full py-2 bg-surface-container-highest hover:bg-primary hover:text-on-primary transition-colors text-sm font-bold rounded-md flex items-center justify-center gap-2">
                                    <span className="material-symbols-outlined text-sm">add</span>
                                    Agregar Educación
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Certificaciones */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            onClick={() => setOpenSection(openSection === "Certificaciones" ? "" : "Certificaciones")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Certificaciones</span>
                            <span className="material-symbols-outlined text-on-surface-variant transition-transform duration-200" style={{ transform: openSection === "Certificaciones" ? "rotate(180deg)" : "rotate(0deg)" }}>
                                expand_more
                            </span>
                        </button>
                        {openSection === "Certificaciones" && (
                            <div className="p-4 space-y-6">
                                {data.certifications.map((cert: any) => (
                                    <div key={cert.id} className="p-4 bg-surface-container rounded-md border-l-2 border-primary space-y-4 relative group">
                                        <button onClick={() => removeCertification(cert.id)} className="absolute top-2 right-2 text-on-surface-variant hover:text-error opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="material-symbols-outlined text-sm">delete</span>
                                        </button>
                                        <div className="space-y-2">
                                            <label className="block text-xs font-label uppercase text-on-surface-variant">Nombre de Certificación</label>
                                            <input
                                                type="text"
                                                value={cert.title}
                                                onChange={(e) => updateCertification(cert.id, { title: e.target.value })}
                                                className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="block text-xs font-label uppercase text-on-surface-variant">Emisor</label>
                                                <input
                                                    type="text"
                                                    value={cert.issuer}
                                                    onChange={(e) => updateCertification(cert.id, { issuer: e.target.value })}
                                                    className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="block text-xs font-label uppercase text-on-surface-variant">Fecha</label>
                                                <input
                                                    type="text"
                                                    value={cert.date}
                                                    onChange={(e) => updateCertification(cert.id, { date: e.target.value })}
                                                    className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <button onClick={() => addCertification({ id: `cert-${Date.now()}`, title: "", issuer: "", date: "" })} className="w-full py-2 bg-surface-container-highest hover:bg-primary hover:text-on-primary transition-colors text-sm font-bold rounded-md flex items-center justify-center gap-2">
                                    <span className="material-symbols-outlined text-sm">add</span>
                                    Agregar Certificación
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Idiomas */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            onClick={() => setOpenSection(openSection === "Idiomas" ? "" : "Idiomas")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Idiomas</span>
                            <span className="material-symbols-outlined text-on-surface-variant transition-transform duration-200" style={{ transform: openSection === "Idiomas" ? "rotate(180deg)" : "rotate(0deg)" }}>
                                expand_more
                            </span>
                        </button>
                        {openSection === "Idiomas" && (
                            <div className="p-4 space-y-6">
                                {data.languages.map((lang: any) => (
                                    <div key={lang.id} className="p-4 bg-surface-container rounded-md border-l-2 border-primary space-y-4 relative group">
                                        <button onClick={() => removeLanguage(lang.id)} className="absolute top-2 right-2 text-on-surface-variant hover:text-error opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                            <span className="material-symbols-outlined text-sm">delete</span>
                                        </button>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="block text-xs font-label uppercase text-on-surface-variant">Idioma</label>
                                                <input
                                                    type="text"
                                                    value={lang.name}
                                                    onChange={(e) => updateLanguage(lang.id, { name: e.target.value })}
                                                    className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="block text-xs font-label uppercase text-on-surface-variant">Nivel</label>
                                                <Select value={lang.level} onValueChange={(value) => updateLanguage(lang.id, { level: value })}>
                                                    <SelectTrigger className="w-full bg-surface-container-highest border-none rounded-md">
                                                        <SelectValue placeholder="Selecciona un nivel" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Nativo">Nativo</SelectItem>
                                                        <SelectItem value="A1">A1 (Básico)</SelectItem>
                                                        <SelectItem value="A2">A2 (Pre-intermedio)</SelectItem>
                                                        <SelectItem value="B1">B1 (Intermedio)</SelectItem>
                                                        <SelectItem value="B2">B2 (Intermedio Alto)</SelectItem>
                                                        <SelectItem value="C1">C1 (Avanzado)</SelectItem>
                                                        <SelectItem value="C2">C2 (Maestría)</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <button onClick={() => addLanguage({ id: `lang-${Date.now()}`, name: "", level: "B1", percentage: 50 })} className="w-full py-2 bg-surface-container-highest hover:bg-primary hover:text-on-primary transition-colors text-sm font-bold rounded-md flex items-center justify-center gap-2">
                                    <span className="material-symbols-outlined text-sm">add</span>
                                    Agregar Idioma
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Habilidades (Skills) */}
                    <div className="border border-surface-container-highest rounded-lg overflow-hidden bg-surface-container-lowest">
                        <button
                            onClick={() => setOpenSection(openSection === "Habilidades" ? "" : "Habilidades")}
                            className="w-full flex justify-between items-center p-4 bg-surface-container hover:bg-surface-container-high transition-colors"
                        >
                            <span className="font-bold font-display text-on-surface">Habilidades Técnicas</span>
                            <span className="material-symbols-outlined text-on-surface-variant transition-transform duration-200" style={{ transform: openSection === "Habilidades" ? "rotate(180deg)" : "rotate(0deg)" }}>
                                expand_more
                            </span>
                        </button>
                        {openSection === "Habilidades" && (
                            <div className="p-4 space-y-4">
                                <div className="space-y-2">
                                    <label className="block text-xs font-label uppercase text-on-surface-variant">Lenguajes</label>
                                    <input
                                        type="text"
                                        value={data.skills.languages}
                                        onChange={(e) => updateSkills("languages", e.target.value)}
                                        className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                        placeholder="Java, Python, JS..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-label uppercase text-on-surface-variant">Bases de Datos</label>
                                    <input
                                        type="text"
                                        value={data.skills.databases}
                                        onChange={(e) => updateSkills("databases", e.target.value)}
                                        className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-label uppercase text-on-surface-variant">Tecnologías & Frameworks</label>
                                    <input
                                        type="text"
                                        value={data.skills.technologies}
                                        onChange={(e) => updateSkills("technologies", e.target.value)}
                                        className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-label uppercase text-on-surface-variant">Testing & QA</label>
                                    <input
                                        type="text"
                                        value={data.skills.testing}
                                        onChange={(e) => updateSkills("testing", e.target.value)}
                                        className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-label uppercase text-on-surface-variant">Herramientas</label>
                                    <input
                                        type="text"
                                        value={data.skills.tools}
                                        onChange={(e) => updateSkills("tools", e.target.value)}
                                        className="w-full bg-surface-container-highest border-none rounded-md px-3 py-2 text-sm text-on-surface focus:ring-1 focus:ring-primary"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}
