"use client";

import { useCvStore, CvStore } from "../../store/useCvStore";
import OriginalTemplate from "./templates/OriginalTemplate";
import HarvardTemplate from "./templates/HarvardTemplate";
import FaangTemplate from "./templates/FaangTemplate";

export default function LivePreview() {
    const data = useCvStore((state: CvStore) => state.data);
    const summaries = useCvStore((state: CvStore) => state.summaries);
    const activeSummary = summaries.find((s: any) => s.isActive);

    const renderTemplate = () => {
        switch (data.templateType) {
            case 'HARVARD':
                return <HarvardTemplate data={data} activeSummary={activeSummary} />;
            case 'FAANG':
                return <FaangTemplate data={data} activeSummary={activeSummary} />;
            case 'ORIGINAL':
            default:
                return <OriginalTemplate data={data} activeSummary={activeSummary} />;
        }
    };

    return (
        <div className="w-full h-full bg-surface-container-lowest overflow-y-auto custom-scrollbar flex justify-center py-10 px-4">
            {renderTemplate()}
        </div>
    );
}
