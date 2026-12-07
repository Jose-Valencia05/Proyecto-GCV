import type { CVData, SummaryItem } from "../store/useCvStore";
import { sortExperiences, sortLanguages, visibleSkillGroups } from "./cv-fields";

export interface CvDocument {
    data: CVData;
    activeSummary?: SummaryItem;
}

export function composeCvDocument(
    data: CVData,
    summaries: readonly SummaryItem[],
    selectedTags: readonly string[],
): CvDocument {
    const selected = new Set(selectedTags);
    const matchesTags = (tags?: readonly string[] | null) => selected.size === 0 || tags?.some((tag) => selected.has(tag));
    const matchingSummaries = summaries.filter((summary) =>
        matchesTags(summary.tags?.map((tag) => tag.name)),
    );

    return {
        data: {
            ...data,
            experience: sortExperiences(data.experience.filter((item) => matchesTags(item.tags))),
            education: data.education.filter((item) => item.includeInCv !== false),
            certifications: data.certifications.filter((item) => item.includeInCv !== false),
            skillGroups: visibleSkillGroups(data).filter((group) => matchesTags(group.tags)),
            languages: sortLanguages(data.languages),
        },
        activeSummary: matchingSummaries.find((summary) => summary.isActive) ?? (selected.size ? matchingSummaries[0] : undefined),
    };
}
