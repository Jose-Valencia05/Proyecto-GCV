import type { CVData } from "../store/useCvStore";

function reconcileIds<T extends { id: string }>(
    current: T[],
    submitted: T[],
    saved: T[],
    withSavedId: (item: T, id: string) => T = (item, id) => ({ ...item, id }),
): T[] {
    if (submitted.length !== saved.length) return current;

    const generatedIds = new Map<string, string>();
    submitted.forEach((item, index) => {
        const savedId = saved[index]?.id;
        if (savedId && savedId !== item.id) generatedIds.set(item.id, savedId);
    });

    if (generatedIds.size === 0) return current;
    return current.map((item) => {
        const id = generatedIds.get(item.id);
        return id ? withSavedId(item, id) : item;
    });
}

export function reconcileCvItemIds(current: CVData, submitted: CVData, saved: CVData): CVData {
    const experience = reconcileIds(current.experience, submitted.experience, saved.experience,
        (item, id) => ({ ...item, id, editorKey: item.editorKey ?? item.id }));
    const education = reconcileIds(current.education, submitted.education, saved.education);
    const certifications = reconcileIds(current.certifications, submitted.certifications, saved.certifications);
    const languages = reconcileIds(current.languages, submitted.languages, saved.languages);

    if (experience === current.experience && education === current.education &&
        certifications === current.certifications && languages === current.languages) {
        return current;
    }

    return { ...current, experience, education, certifications, languages };
}
