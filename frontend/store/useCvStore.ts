import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { backendFetch } from "@/lib/session-http";
import { readApiJson } from "@/lib/api-response";
import type { CvPeriod } from "@/lib/cv-fields";
import { reconcileCvItemIds } from "@/lib/cv-persistence";
import { hasCvRichText } from "@/lib/cv-rich-text";
import { useAuthStore } from "./useAuthStore";

export interface ExperienceItem {
    id: string;
    editorKey?: string;
    company: string;
    startMonth: string;
    startYear: string;
    endMonth: string;
    endYear: string;
    isCurrent: boolean;
    title: string;
    description: string;
    tags: string[]; // e.g., ["Backend", "Docencia"]
}

export interface EducationItem extends CvPeriod {
    id: string;
    degree: string;
    school: string;
    note: string;
    status?: string;
    includeInCv?: boolean;
    tags?: string[];
}

export interface SkillGroup {
    id: string;
    title: string;
    content: string;
    tags?: string[] | null;
}

export interface CertificationItem {
    id: string;
    title: string;
    issuer: string;
    date: string;
    includeInCv?: boolean;
}

export interface TagItem {
    id: number;
    name: string;
    colorCode: string;
}

export interface SummaryItem {
    id: number;
    editorKey?: number;
    content: string;
    isActive: boolean;
    tags: TagItem[];
}

export interface LanguageItem {
    id: string;
    name: string;
    level: string;
    percentage: number;
}

export interface CVData {
    templateType: 'ORIGINAL' | 'HARVARD' | 'FAANG';
    header: {
        name: string;
        title: string;
        email: string;
        phone: string;
        linkedin: string;
        gitUrl?: string;
        location: string;
        photoUrl: string;
        includePhoto: boolean;
    };
    skills: {
        languages: string;
        databases: string;
        technologies: string;
        testing: string;
        tools: string;
    };
    skillGroups?: SkillGroup[] | null;
    experience: ExperienceItem[];
    education: EducationItem[];
    certifications: CertificationItem[];
    languages: LanguageItem[];
}

export interface CvStore {
    data: CVData;
    ownerId?: number;
    exportTags: string[];
    setExportTags: (tags: string[]) => void;
    isHydrating: boolean;
    updateTemplateType: (templateType: 'ORIGINAL' | 'HARVARD' | 'FAANG') => void;
    updateHeader: (field: keyof CVData['header'], value: string | boolean) => void;
    summaries: SummaryItem[];
    summaryDirty: ReadonlySet<number>;
    summarySaving: boolean;
    summaryError?: string;
    addSummary: (summary: SummaryItem) => void;
    updateSummary: (id: number, updatedItem: Partial<SummaryItem>) => void;
    removeSummary: (id: number) => void;
    updateSkillGroups: (groups: SkillGroup[]) => void;
    addExperience: (item: ExperienceItem) => void;
    updateExperience: (id: string, updatedItem: Partial<ExperienceItem>) => void;
    removeExperience: (id: string) => void;

    addEducation: (item: EducationItem) => void;
    updateEducation: (id: string, updatedItem: Partial<EducationItem>) => void;
    removeEducation: (id: string) => void;

    addCertification: (item: CertificationItem) => void;
    updateCertification: (id: string, updatedItem: Partial<CertificationItem>) => void;
    removeCertification: (id: string) => void;

    addLanguage: (item: LanguageItem) => void;
    updateLanguage: (id: string, updatedItem: Partial<LanguageItem>) => void;
    removeLanguage: (id: string) => void;

    fetchWorkspace: (sessionKey: string) => Promise<boolean>;
    saveMyCV: (sessionKey: string) => Promise<boolean>;
    savePendingSummaries: (sessionKey: string) => Promise<void>;
    deleteSummaryApi: (sessionKey: string, id: number) => Promise<boolean>;
    tags: TagItem[];
    createTag: (sessionKey: string, tag: Partial<TagItem>) => Promise<boolean>;
    deleteTagApi: (sessionKey: string, id: number) => Promise<boolean>;
    isSaving: boolean;
    saveError?: string;
}

function createEmptyCv(): CVData {
    return {
        templateType: "ORIGINAL",
        header: { name: "", email: "", title: "", phone: "", linkedin: "", gitUrl: "", location: "", photoUrl: "", includePhoto: true },
        skills: { languages: "", databases: "", technologies: "", testing: "", tools: "" },
        experience: [],
        education: [],
        certifications: [],
        languages: [],
    };
}

let lastSavedData: CVData | undefined;
let saveQueue: Promise<boolean> = Promise.resolve(true);
let summarySaveQueue: Promise<void> = Promise.resolve();

export function hasPendingCvChanges(state: CvStore) {
    return state.data !== lastSavedData;
}

export const useCvStore = create<CvStore>()(
    persist(
        (set, get) => ({
            isHydrating: true,
            exportTags: [],
            setExportTags: (exportTags) => set({ exportTags }),
            data: createEmptyCv(),
            updateTemplateType: (templateType) => set((state) => ({
                data: { ...state.data, templateType }
            })),
            updateHeader: (field, value) => set((state) => ({
                data: { ...state.data, header: { ...state.data.header, [field]: value } }
            })),
            summaries: [],
            summaryDirty: new Set(),
            summarySaving: false,
            addSummary: (item) => set((state) => ({ summaries: [...state.summaries, item] })),
            updateSummary: (id, updatedItem) => set((state) => ({
                summaries: state.summaries.map((item) => item.id === id ? { ...item, ...updatedItem }
                    : updatedItem.isActive && item.isActive ? { ...item, isActive: false } : item),
                summaryDirty: new Set([...state.summaryDirty, id]),
            })),
            removeSummary: (id) => set((state) => {
                const dirty = new Set(state.summaryDirty);
                dirty.delete(id);
                return { summaries: state.summaries.filter((item) => item.id !== id), summaryDirty: dirty };
            }),
            updateSkillGroups: (skillGroups) => set((state) => ({
                data: { ...state.data, skillGroups }
            })),
            addExperience: (item) => set((state) => ({
                data: { ...state.data, experience: [...state.data.experience, item] }
            })),
            updateExperience: (id, updatedItem) => set((state) => ({
                data: {
                    ...state.data,
                    experience: state.data.experience.map(exp => exp.id === id ? { ...exp, ...updatedItem } : exp)
                }
            })),
            removeExperience: (id) => set((state) => ({
                data: {
                    ...state.data,
                    experience: state.data.experience.filter(exp => exp.id !== id)
                }
            })),

            addEducation: (item) => set((state) => ({
                data: { ...state.data, education: [...state.data.education, item] }
            })),
            updateEducation: (id, updatedItem) => set((state) => ({
                data: {
                    ...state.data,
                    education: state.data.education.map(edu => edu.id === id ? { ...edu, ...updatedItem } : edu)
                }
            })),
            removeEducation: (id) => set((state) => ({
                data: {
                    ...state.data,
                    education: state.data.education.filter(edu => edu.id !== id)
                }
            })),

            addCertification: (item) => set((state) => ({
                data: { ...state.data, certifications: [...state.data.certifications, item] }
            })),
            updateCertification: (id, updatedItem) => set((state) => ({
                data: {
                    ...state.data,
                    certifications: state.data.certifications.map(cert => cert.id === id ? { ...cert, ...updatedItem } : cert)
                }
            })),
            removeCertification: (id) => set((state) => ({
                data: {
                    ...state.data,
                    certifications: state.data.certifications.filter(cert => cert.id !== id)
                }
            })),

            addLanguage: (item) => set((state) => ({
                data: { ...state.data, languages: [...state.data.languages, item] }
            })),
            updateLanguage: (id, updatedItem) => set((state) => ({
                data: {
                    ...state.data,
                    languages: state.data.languages.map(lang => lang.id === id ? { ...lang, ...updatedItem } : lang)
                }
            })),
            removeLanguage: (id) => set((state) => ({
                data: {
                    ...state.data,
                    languages: state.data.languages.filter(lang => lang.id !== id)
                }
            })),
            fetchWorkspace: async (sessionKey: string) => {
                set({ isHydrating: true, exportTags: [] });
                try {
                    const [profile, summaryResponse, tagResponse] = await Promise.all([
                        backendFetch("/api/cv/me", undefined, sessionKey),
                        backendFetch("/api/summaries", undefined, sessionKey),
                        backendFetch("/api/tags", undefined, sessionKey),
                    ]);
                    if (!profile.ok || !summaryResponse.ok || !tagResponse.ok) {
                        if ([profile, summaryResponse, tagResponse].some((response) => response.status === 401) &&
                            useAuthStore.getState().sessionKey === sessionKey) {
                            useAuthStore.getState().forgetSession(sessionKey);
                        }
                        return false;
                    }

                    const [cvData, summaries, tags]: [CVData, SummaryItem[], TagItem[]] = await Promise.all([
                        readApiJson<CVData>(profile, "No se pudo leer el perfil."),
                        readApiJson<SummaryItem[]>(summaryResponse, "No se pudieron leer los resúmenes."),
                        readApiJson<TagItem[]>(tagResponse, "No se pudieron leer las etiquetas."),
                    ]);
                    const session = useAuthStore.getState();
                    if (session.sessionKey !== sessionKey || !session.user) return false;
                    const current = get();
                    const sameOwner = current.ownerId === session.user.id || (
                        current.ownerId === undefined &&
                        current.data.header.email.toLowerCase() === session.user.email.toLowerCase()
                    );
                    const localSummaries = sameOwner ? current.summaries.filter((summary) => summary.id < 0) : [];
                    lastSavedData = cvData;
                    set({
                        data: lastSavedData,
                        ownerId: session.user.id,
                        tags,
                        summaries: [...summaries, ...localSummaries],
                        summaryDirty: new Set(localSummaries.map((summary) => summary.id)),
                        summaryError: undefined,
                        isHydrating: false,
                    });
                    return true;
                } catch (error) {
                    console.error("Failed to fetch CV", error);
                    return false;
                }
            },
            isSaving: false,
            saveMyCV: (sessionKey) => {
                saveQueue = saveQueue.then(async () => {
                    if (get().isHydrating || useAuthStore.getState().sessionKey !== sessionKey) return false;
                    const submitted = get().data;
                    if (submitted === lastSavedData) return true;

                    set({ isSaving: true, saveError: undefined });
                    try {
                        const res = await backendFetch("/api/cv/me", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(submitted, (key, value) => key === "editorKey" ? undefined : value)
                        }, sessionKey);
                        if (res.status === 401) useAuthStore.getState().forgetSession(sessionKey);
                        if (useAuthStore.getState().sessionKey !== sessionKey) return false;
                        const saved = await readApiJson<CVData>(res, "No se pudo guardar el borrador.");
                        if (useAuthStore.getState().sessionKey !== sessionKey) return false;

                        const current = get().data;
                        const data = reconcileCvItemIds(current, submitted, saved);
                        lastSavedData = current === submitted ? data : submitted;
                        if (data !== current) set({ data });
                        return true;
                    } catch (error) {
                        if (useAuthStore.getState().sessionKey === sessionKey) {
                            set({ saveError: error instanceof Error ? error.message : "No se pudo guardar el borrador." });
                        }
                        return false;
                    } finally {
                        set({ isSaving: false });
                    }
                });
                return saveQueue;
            },
            savePendingSummaries: (sessionKey) => {
                summarySaveQueue = summarySaveQueue.then(async () => {
                    if (useAuthStore.getState().sessionKey !== sessionKey) return;
                    const pending = Array.from(get().summaryDirty);
                    if (!pending.some((id) => get().summaries.some((summary) => summary.id === id && hasCvRichText(summary.content)))) return;
                    set({ summarySaving: true, summaryError: undefined });
                    try {
                        for (const id of pending) {
                            if (useAuthStore.getState().sessionKey !== sessionKey) return;
                            const submitted = get().summaries.find((item) => item.id === id);
                            if (!submitted || !hasCvRichText(submitted.content)) continue;
                            const res = await backendFetch(id < 0 ? "/api/summaries" : `/api/summaries/${id}`, {
                                method: id < 0 ? "POST" : "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ content: submitted.content, isActive: submitted.isActive, tags: submitted.tags }),
                            }, sessionKey);
                            if (res.status === 401) useAuthStore.getState().forgetSession(sessionKey);
                            const saved = await readApiJson<SummaryItem>(res, "No se pudo guardar el resumen.");
                            if (useAuthStore.getState().sessionKey !== sessionKey) return;
                            set((state) => {
                                const dirty = new Set(state.summaryDirty);
                                dirty.delete(id);
                                const summaries = state.summaries.map((item) => {
                                    if (item.id !== id) return item;
                                    const editorKey = item.editorKey ?? item.id;
                                    if (item === submitted) return { ...saved, editorKey };
                                    dirty.add(saved.id);
                                    return { ...item, id: saved.id, editorKey };
                                });
                                return { summaries, summaryDirty: dirty };
                            });
                        }
                    } catch (error) {
                        if (useAuthStore.getState().sessionKey === sessionKey) {
                            set({ summaryError: error instanceof Error ? error.message : "No se pudo guardar el resumen." });
                        }
                    } finally {
                        set({ summarySaving: false });
                    }
                });
                return summarySaveQueue;
            },
            deleteSummaryApi: async (sessionKey: string, id: number) => {
                try {
                    const res = await backendFetch(`/api/summaries/${id}`, { method: "DELETE" }, sessionKey);
                    if (res.status === 401) useAuthStore.getState().forgetSession(sessionKey);
                    if (res.ok && useAuthStore.getState().sessionKey === sessionKey) {
                        get().removeSummary(id);
                        return true;
                    }
                    return false;
                } catch (error) {
                    console.error("Failed to delete summary", error);
                    return false;
                }
            },
            tags: [],
            createTag: async (sessionKey: string, tag: Partial<TagItem>) => {
                try {
                    const res = await backendFetch("/api/tags", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(tag)
                    }, sessionKey);
                    if (res.status === 401) useAuthStore.getState().forgetSession(sessionKey);
                    const saved = await readApiJson<TagItem>(res, "No se pudo crear la etiqueta.");
                    if (useAuthStore.getState().sessionKey !== sessionKey) return false;
                    set((state) => ({ tags: [...state.tags, saved] }));
                    return true;
                } catch (error) {
                    if (error instanceof Error) throw error;
                    throw new Error("No se pudo crear la etiqueta.");
                }
            },
            deleteTagApi: async (sessionKey: string, id: number) => {
                try {
                    const res = await backendFetch(`/api/tags/${id}`, { method: "DELETE" }, sessionKey);
                    if (res.status === 401) useAuthStore.getState().forgetSession(sessionKey);
                    if (res.ok && useAuthStore.getState().sessionKey === sessionKey) {
                        set((state) => {
                            const deletedTag = state.tags.find((tag) => tag.id === id);
                            if (!deletedTag) return state;
                            const removeTag = (names: string[] = []) => names.filter((name) => name !== deletedTag.name);
                            return {
                                tags: state.tags.filter((tag) => tag.id !== id),
                                exportTags: removeTag(state.exportTags),
                                summaries: state.summaries.map((summary) => ({
                                    ...summary,
                                    tags: summary.tags.filter((tag) => tag.id !== id),
                                })),
                                data: {
                                    ...state.data,
                                    experience: state.data.experience.map((item) => ({ ...item, tags: removeTag(item.tags) })),
                                    education: state.data.education.map((item) => ({ ...item, tags: removeTag(item.tags) })),
                                    skillGroups: state.data.skillGroups?.map((group) => ({ ...group, tags: removeTag(group.tags ?? []) })) ?? state.data.skillGroups,
                                },
                            };
                        });
                        return true;
                    }
                    return false;
                } catch (error) {
                    console.error("Failed to delete tag", error);
                    return false;
                }
            }
        }),
        {
            name: 'cv-storage',
            partialize: (state) => ({ ownerId: state.ownerId, data: state.data, summaries: state.summaries }),
        }
    )
);
