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

export default function LivePreview({ printLayout, onPrintLayoutChange }: {
    printLayout: CvPrintLayout;
    onPrintLayoutChange: (layout: CvPrintLayout) => void;
}) {
    const profile = useCvStore((state) => state.data);
    const summaries = useCvStore((state) => state.summaries);
    const selectedTags = useCvStore((state) => state.exportTags);
    const token = useAuthStore((state) => state.token);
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
                return <OriginalTemplate data={data} activeSummary={activeSummary} />;
        }
    }, [data, activeSummary]);

    return (
        <div className="cv-preview-scroll gcv-blue-panel custom-scrollbar h-full w-full overflow-y-auto p-4 lg:p-6">
            <link rel="stylesheet" href="/cv/document.css" precedence="cv-document" />
            {data.templateType === "ORIGINAL" && (
                <style media="print">{originalFooterStyles(data.header.name, String(new Date().getFullYear()))}</style>
            )}
            {token && (
                <CvPreviewSheet token={token} layout={printLayout} onLayoutChange={onPrintLayoutChange}>
                    {template}
                </CvPreviewSheet>
            )}
        </div>
    );
}
