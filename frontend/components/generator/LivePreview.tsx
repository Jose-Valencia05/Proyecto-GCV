"use client";

import { useMemo } from "react";
import { useCvStore } from "../../store/useCvStore";
import { useAuthStore } from "../../store/useAuthStore";
import { composeCvDocument } from "@/lib/cv-document";
import { originalFooterStyles, type CvPrintLayout } from "@/lib/cv-print";
import { CvPreviewSheet } from "./CvPreviewSheet";
import OriginalTemplate from "./templates/OriginalTemplate";
import HarvardTemplate from "./templates/HarvardTemplate";
import FaangTemplate from "./templates/FaangTemplate";

export default function LivePreview({ printLayout, onPrintLayoutChange, photoSrc }: {
    printLayout: CvPrintLayout;
    onPrintLayoutChange: (layout: CvPrintLayout) => void;
    photoSrc?: string;
}) {
    const profile = useCvStore((state) => state.data);
    const updateTemplateType = useCvStore((state) => state.updateTemplateType);
    const summaries = useCvStore((state) => state.summaries);
    const selectedTags = useCvStore((state) => state.exportTags);
    const sessionKey = useAuthStore((state) => state.sessionKey);
    const { data, activeSummary } = useMemo(
        () => composeCvDocument(profile, summaries, selectedTags),
        [profile, summaries, selectedTags],
    );

    const template = useMemo(() => {
        switch (data.templateType) {
            case 'HARVARD':
                return <HarvardTemplate data={data} activeSummary={activeSummary} />;
            case 'FAANG':
                return <FaangTemplate data={data} activeSummary={activeSummary} />;
            case 'ORIGINAL':
            default:
                return <OriginalTemplate data={data} activeSummary={activeSummary} photoSrc={photoSrc} />;
        }
    }, [data, activeSummary, photoSrc]);

    return (
        <div className="cv-preview-scroll gcv-blue-panel custom-scrollbar h-full w-full overflow-y-auto p-4 lg:p-6">
            <link rel="stylesheet" href="/cv/document.css" precedence="cv-document" />
            <label className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                Plantilla de CV
                <select value={profile.templateType} onChange={(event) => {
                    const template = event.target.value;
                    if (template === "ORIGINAL" || template === "HARVARD" || template === "FAANG") updateTemplateType(template);
                }} className="min-h-10 rounded-lg border border-input bg-surface px-2">
                    <option value="ORIGINAL">Original</option>
                    <option value="HARVARD">Harvard</option>
                    <option value="FAANG">FAANG</option>
                </select>
            </label>
            {data.templateType === "ORIGINAL" && (
                <style media="print">{originalFooterStyles(data.header.name, String(new Date().getFullYear()))}</style>
            )}
            {sessionKey && (
                <CvPreviewSheet sessionKey={sessionKey} layout={printLayout} onLayoutChange={onPrintLayoutChange}>
                    {template}
                </CvPreviewSheet>
            )}
        </div>
    );
}
