import type { CVData, EducationItem, ExperienceItem, LanguageItem, SkillGroup } from "@/store/useCvStore";

export const MONTHS = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

export function currentCvMonth() {
    const parts = new Intl.DateTimeFormat("en", { year: "numeric", month: "2-digit", timeZone: "America/Mexico_City" })
        .formatToParts(new Date());
    return parts.find(({ type }) => type === "year")?.value + "-" + parts.find(({ type }) => type === "month")?.value;
}

export function formatCertificationDate(value: string) {
    const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
    return match ? `${MONTHS[Number(match[2]) - 1]} ${match[1]}` : value;
}
export interface CvPeriod {
    startMonth?: string;
    startYear?: string;
    endMonth?: string;
    endYear?: string;
}

export const STUDY_STATUSES = [
    { value: "CURRENT", label: "En curso" },
    { value: "COMPLETED", label: "Finalizado" },
    { value: "PAUSED", label: "En pausa" },
];

export const LANGUAGE_LEVELS = [
    { value: "A1", label: "A1 (Básico)", percentage: 20 },
    { value: "A2", label: "A2 (Pre-intermedio)", percentage: 35 },
    { value: "B1", label: "B1 (Intermedio)", percentage: 50 },
    { value: "B2", label: "B2 (Intermedio alto)", percentage: 75 },
    { value: "C1", label: "C1 (Avanzado)", percentage: 90 },
    { value: "C2", label: "C2 (Maestría)", percentage: 100 },
    { value: "Nativo", label: "Nativo", percentage: 100 },
];

export function languagePercentage(language: Pick<LanguageItem, "level" | "percentage">) {
    return LANGUAGE_LEVELS.find(({ value }) => value === language.level)?.percentage
        ?? Math.max(0, Math.min(100, language.percentage || 0));
}

export function formatLanguageLevel(language: LanguageItem) {
    return language.level ? `${language.level} · ${languagePercentage(language)}%` : "";
}

export function sortLanguages(items: readonly LanguageItem[]) {
    const rank = (level: string) => LANGUAGE_LEVELS.findIndex(({ value }) => value === level);
    return [...items].sort((a, b) => languagePercentage(b) - languagePercentage(a) || rank(b.level) - rank(a.level));
}

export function sortExperiences(items: readonly ExperienceItem[]) {
    function startDate({ startYear, startMonth }: ExperienceItem) {
        return startYear ? Number(startYear) * 12 + MONTHS.indexOf(startMonth) + 1 : 0;
    }
    return [...items].sort((a, b) => startDate(b) - startDate(a));
}

export function formatPeriod(period: CvPeriod, current: boolean) {
    const start = [period.startMonth, period.startYear].filter(Boolean).join(" ");
    const end = current ? "Presente" : [period.endMonth, period.endYear].filter(Boolean).join(" ");
    return [start, end].filter(Boolean).join(" – ");
}

export function formatEducationDetails(education: EducationItem) {
    const status = education.status && education.status !== "CURRENT"
        ? STUDY_STATUSES.find(({ value }) => value === education.status)?.label
        : undefined;
    const period = education.status === "PAUSED" ? { startMonth: education.startMonth, startYear: education.startYear } : education;
    return [education.school, formatPeriod(period, education.status === "CURRENT"), status].filter(Boolean).join(" · ");
}

const legacyGroups: [keyof CVData["skills"], string][] = [
    ["languages", "Lenguajes"], ["databases", "Bases de datos"], ["technologies", "Tecnologías"],
    ["testing", "Testing y QA"], ["tools", "Herramientas"],
];

export function getSkillGroups(profile: CVData): SkillGroup[] {
    return profile.skillGroups ?? legacyGroups.flatMap(([key, title]) => {
        const content = profile.skills[key];
        return content?.trim() ? [{ id: `legacy-${key}`, title, content }] : [];
    });
}

export function visibleSkillGroups(profile: CVData) {
    return getSkillGroups(profile).filter((group) => group.content?.trim());
}
