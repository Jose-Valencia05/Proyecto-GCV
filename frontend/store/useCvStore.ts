import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { API_URL } from "@/lib/config";

export interface ExperienceItem {
    id: string;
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

export interface EducationItem {
    id: string;
    degree: string;
    school: string;
    note: string;
    tags?: string[];
}

export interface CertificationItem {
    id: string;
    title: string;
    issuer: string;
    date: string;
}

export interface TagItem {
    id: number;
    name: string;
    colorCode: string;
}

export interface SummaryItem {
    id: number;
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
    experience: ExperienceItem[];
    education: EducationItem[];
    certifications: CertificationItem[];
    languages: LanguageItem[];
}

export interface CvStore {
    data: CVData;
    isHydrating: boolean;
    updateTemplateType: (templateType: 'ORIGINAL' | 'HARVARD' | 'FAANG') => void;
    updateHeader: (field: keyof CVData['header'], value: string | boolean) => void;
    summaries: SummaryItem[];
    setSummaries: (summaries: SummaryItem[]) => void;
    addSummary: (summary: SummaryItem) => void;
    updateSummary: (id: number, updatedItem: Partial<SummaryItem>) => void;
    removeSummary: (id: number) => void;
    setActiveSummary: (id: number) => void;
    updateSkills: (field: keyof CVData['skills'], value: string) => void;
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

    fetchMyCV: (token: string) => Promise<void>;
    saveMyCV: (token: string) => Promise<boolean>;
    fetchSummaries: (token: string) => Promise<void>;
    saveSummary: (token: string, summary: SummaryItem) => Promise<boolean>;
    deleteSummaryApi: (token: string, id: number) => Promise<boolean>;
    tags: TagItem[];
    fetchTags: (token: string) => Promise<void>;
    createTag: (token: string, tag: Partial<TagItem>) => Promise<boolean>;
    updateTag: (token: string, id: number, tag: Partial<TagItem>) => Promise<boolean>;
    deleteTagApi: (token: string, id: number) => Promise<boolean>;
    isSaving: boolean;
}

export const useCvStore = create<CvStore>()(
    persist(
        (set, get) => ({
            isHydrating: true,
    data: {
        templateType: 'ORIGINAL',
        header: {
            name: "José Demetrio Valencia Mota",
            title: "Desarrollador Full Stack & Docente · QA · Backend · Salud Digital",
            email: "jose.valencia.mota@gmail.com",
            phone: "5580346121",
            linkedin: "linkedin.com/in/jose-demetrio-valencia-mota",
            location: "Azcapotzalco, CDMX",
            photoUrl: "",
            includePhoto: true
        },
        skills: {
            languages: "Java, C#, PHP, SQL, Python, JavaScript (Angular), Swift, R, Visual Basic",
            databases: "MySQL, MariaDB, SQL Server, Oracle",
            technologies: "Angular, ASP.NET, Entity Framework, WhatsApp Cloud API, Webhooks, API REST",
            testing: "Postman, UAT, Jira, Pruebas Funcionales y de Rendimiento",
            tools: "Git, GitHub, GitLab, VS Code, DBeaver, Beekeeper Studio, XAMPP, Linux, DBT"
        },
        experience: [
            {
                id: "exp-1",
                company: "BWR Soluciones Tecnológicas Especializadas",
                startMonth: "Febrero",
                startYear: "2026",
                endMonth: "",
                endYear: "",
                isCurrent: true,
                title: "Desarrollador Full Stack Junior",
                description: "<ul><li>Desarrollo de módulos Full Stack (Angular + PHP + MySQL/MariaDB) para MATILDE, sistema hospitalario que gestiona médicos, laboratorio, facturación y patología.</li><li>Implementé lógica de Dirty Checking para validación de CURP/RFC, eliminando peticiones redundantes y reduciendo costo de tokens de API de identidad.</li></ul>",
                tags: ["Actual", "Backend"]
            },
            {
                id: "exp-2",
                company: "UNAM FES Acatlán",
                startMonth: "Febrero",
                startYear: "2026",
                endMonth: "Mayo",
                endYear: "2026",
                isCurrent: false,
                title: "Profesor Adjunto — Metodología Scrum",
                description: "<ul><li>Supervisé 3 equipos de desarrollo (16–20 personas c/u) bajo Scrum + Jira, con roles PO, Scrum Master y Developers.</li></ul>",
                tags: ["Docencia", "Scrum"]
            }
        ],
        education: [
            {
                id: "edu-1",
                degree: "Licenciatura en Matemáticas Aplicadas y Computación",
                school: "UNAM — FES Acatlán · 2021 – Presente",
                note: "Mentoría de estudiantes (PIMAC). Participante activo en comunidad académica."
            }
        ],
        certifications: [
            {
                id: "cert-1",
                title: "2° Lugar — Concurso de Programación Competitiva",
                issuer: "XIX Semana Académica MAC — UNAM FES Acatlán",
                date: "Feb 2023"
            },
            {
                id: "cert-2",
                title: "Java Fundamentals & Database Foundations",
                issuer: "Oracle Academy",
                date: "Jun 2023"
            }
        ],
        languages: [
            { id: "lang-1", name: "Español", level: "Nativo", percentage: 100 },
            { id: "lang-2", name: "Inglés Técnico", level: "Intermedio (70–80%)", percentage: 75 }
        ]
    },
    updateTemplateType: (templateType) => set((state) => ({
        data: { ...state.data, templateType }
    })),
    updateHeader: (field, value) => set((state) => ({
        data: { ...state.data, header: { ...state.data.header, [field]: value } }
    })),
    summaries: [
        {
            id: 1,
            content: "<p>Desarrollador Full Stack con experiencia en sistemas de Salud Digital (Angular, PHP, MySQL) y backend en C# (.NET). Experiencia en QA, integración de APIs gubernamentales (CURP, RFC, Cédulas SEP) y automatización de procesos. Logro cuantificado: reducción de proceso crítico de 5 minutos a 11 segundos.</p>",
            isActive: true,
            tags: [{ id: 1, name: "Full Stack", colorCode: "#3b82f6" }]
        }
    ],
    setSummaries: (summaries) => set({ summaries }),
    addSummary: (item) => set((state) => ({ summaries: [...state.summaries, item] })),
    updateSummary: (id, updatedItem) => set((state) => ({
        summaries: state.summaries.map(s => s.id === id ? { ...s, ...updatedItem } : s)
    })),
    removeSummary: (id) => set((state) => ({
        summaries: state.summaries.filter(s => s.id !== id)
    })),
    setActiveSummary: (id) => set((state) => ({
        summaries: state.summaries.map(s => s.id === id ? { ...s, isActive: true } : { ...s, isActive: false })
    })),
    updateSkills: (field, value) => set((state) => ({
        data: { ...state.data, skills: { ...state.data.skills, [field]: value } }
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
    fetchMyCV: async (token: string) => {
        set({ isHydrating: true });
        try {
            const res = await fetch(`${API_URL}/api/cv/me`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            if (res.ok) {
                const cvData = await res.json();
                // If it's a completely new user, the backend returns empty structure.
                // We merge or override the default mock data here.
                if (cvData && cvData.header && cvData.header.name !== undefined) {
                    set({ data: cvData, isHydrating: false });
                } else {
                    set({ isHydrating: false });
                }
            } else {
                set({ isHydrating: false });
            }
        } catch (error) {
            console.error("Failed to fetch CV", error);
            set({ isHydrating: false });
        }
    },
    isSaving: false,
    saveMyCV: async (token: string) => {
        set({ isSaving: true });
        try {
            const res = await fetch(`${API_URL}/api/cv/me`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(get().data)
            });
            set({ isSaving: false });
            return res.ok;
        } catch (error) {
            console.error("Failed to save CV", error);
            set({ isSaving: false });
            return false;
        }
    },
    fetchSummaries: async (token: string) => {
        try {
            const res = await fetch(`${API_URL}/api/summaries`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const summaries = await res.json();
                if (summaries && summaries.length > 0) {
                    set({ summaries });
                }
            }
        } catch (error) {
            console.error("Failed to fetch summaries", error);
        }
    },
    saveSummary: async (token: string, summary: SummaryItem) => {
        const method = summary.id < 0 ? "POST" : "PUT";
        const url = summary.id < 0 ? `${API_URL}/api/summaries` : `${API_URL}/api/summaries/${summary.id}`;
        try {
            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(summary)
            });
            if (res.ok) {
                const saved = await res.json();
                if (summary.id < 0) {
                    set((state) => ({ summaries: state.summaries.map(s => s.id === summary.id ? saved : s) }));
                } else {
                    set((state) => ({ summaries: state.summaries.map(s => s.id === summary.id ? saved : s) }));
                }
                if (saved.isActive) {
                    set((state) => ({ summaries: state.summaries.map(s => s.id === saved.id ? s : { ...s, isActive: false }) }));
                }
                return true;
            }
            return false;
        } catch (error) {
            console.error("Failed to save summary", error);
            return false;
        }
    },
    deleteSummaryApi: async (token: string, id: number) => {
        try {
            const res = await fetch(`${API_URL}/api/summaries/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                set((state) => ({ summaries: state.summaries.filter(s => s.id !== id) }));
                return true;
            }
            return false;
        } catch (error) {
            console.error("Failed to delete summary", error);
            return false;
        }
    },
    tags: [],
    fetchTags: async (token: string) => {
        try {
            const res = await fetch(`${API_URL}/api/tags`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const tags = await res.json();
                set({ tags });
            }
        } catch (error) {
            console.error("Failed to fetch tags", error);
        }
    },
    createTag: async (token: string, tag: Partial<TagItem>) => {
        try {
            const res = await fetch(`${API_URL}/api/tags`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(tag)
            });
            if (res.ok) {
                const saved = await res.json();
                set((state) => ({ tags: [...state.tags, saved] }));
                return true;
            }
            return false;
        } catch (error) {
            console.error("Failed to create tag", error);
            return false;
        }
    },
    updateTag: async (token: string, id: number, tag: Partial<TagItem>) => {
        try {
            const res = await fetch(`${API_URL}/api/tags/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(tag)
            });
            if (res.ok) {
                const saved = await res.json();
                set((state) => ({ tags: state.tags.map(t => t.id === id ? saved : t) }));
                return true;
            }
            return false;
        } catch (error) {
            console.error("Failed to update tag", error);
            return false;
        }
    },
    deleteTagApi: async (token: string, id: number) => {
        try {
            const res = await fetch(`${API_URL}/api/tags/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                set((state) => ({ tags: state.tags.filter(t => t.id !== id) }));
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
            partialize: (state) => ({ data: state.data, summaries: state.summaries }),
        }
    )
);
