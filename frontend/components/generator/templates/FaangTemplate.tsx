"use client";

import { CVData, SummaryItem } from "../../../store/useCvStore";

interface Props {
    data: CVData;
    activeSummary?: SummaryItem;
}

export default function FaangTemplate({ data, activeSummary }: Props) {
    return (
        <div className="w-full max-w-[820px] origin-top bg-white text-gray-900 font-sans shadow-[0_0_20px_rgba(0,0,0,0.1)]">
            <div id="cv-export-node" className="p-10 text-[14px] leading-relaxed">
                
                {/* HEADER */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2 text-gray-900">{data.header.name}</h1>
                    <div className="text-base text-gray-600 font-medium mb-3">{data.header.title}</div>
                    <div className="flex justify-center flex-wrap gap-x-3 text-sm text-gray-500">
                        {data.header.email && <span className="hover:text-gray-900 transition-colors">{data.header.email}</span>}
                        {data.header.phone && <span>| {data.header.phone}</span>}
                        {data.header.linkedin && <span>| {data.header.linkedin}</span>}
                        {data.header.location && <span>| {data.header.location}</span>}
                    </div>
                </div>

                {/* SUMMARY */}
                {activeSummary && (
                    <div className="mb-8">
                        <div 
                            className="text-sm prose prose-sm max-w-none prose-p:my-1 text-gray-700" 
                            dangerouslySetInnerHTML={{ __html: activeSummary.content }} 
                        />
                    </div>
                )}

                {/* EXPERIENCE */}
                {data.experience.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-lg font-bold uppercase tracking-wider text-gray-900 mb-4 border-b border-gray-200 pb-2">Experience</h2>
                        <div className="space-y-6">
                            {data.experience.map(exp => (
                                <div key={exp.id}>
                                    <div className="flex justify-between items-start mb-1">
                                        <div>
                                            <span className="font-bold text-gray-900 text-base">{exp.title}</span>
                                            <span className="text-gray-500 mx-2">at</span>
                                            <span className="font-semibold text-gray-800">{exp.company}</span>
                                        </div>
                                        <div className="text-sm text-gray-500 font-medium whitespace-nowrap ml-4 mt-1">
                                            {[
                                                [exp.startMonth, exp.startYear].filter(Boolean).join(" "),
                                                exp.isCurrent ? "Present" : [exp.endMonth, exp.endYear].filter(Boolean).join(" ")
                                            ].filter(Boolean).join(" - ")}
                                        </div>
                                    </div>
                                    <div 
                                        className="text-sm prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0 text-gray-700 ml-4 marker:text-gray-400" 
                                        dangerouslySetInnerHTML={{ __html: exp.description }} 
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* SKILLS */}
                <div className="mb-8">
                    <h2 className="text-lg font-bold uppercase tracking-wider text-gray-900 mb-4 border-b border-gray-200 pb-2">Technical Skills</h2>
                    <div className="text-sm grid gap-2">
                        {data.skills.languages && <div><span className="font-bold text-gray-900 w-32 inline-block">Languages:</span> <span className="text-gray-700">{data.skills.languages}</span></div>}
                        {data.skills.technologies && <div><span className="font-bold text-gray-900 w-32 inline-block">Frameworks:</span> <span className="text-gray-700">{data.skills.technologies}</span></div>}
                        {data.skills.databases && <div><span className="font-bold text-gray-900 w-32 inline-block">Databases:</span> <span className="text-gray-700">{data.skills.databases}</span></div>}
                        {data.skills.tools && <div><span className="font-bold text-gray-900 w-32 inline-block">Tools:</span> <span className="text-gray-700">{data.skills.tools}</span></div>}
                        {data.skills.testing && <div><span className="font-bold text-gray-900 w-32 inline-block">Testing:</span> <span className="text-gray-700">{data.skills.testing}</span></div>}
                    </div>
                </div>

                {/* EDUCATION */}
                {data.education.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-lg font-bold uppercase tracking-wider text-gray-900 mb-4 border-b border-gray-200 pb-2">Education</h2>
                        <div className="space-y-4">
                            {data.education.map(edu => (
                                <div key={edu.id}>
                                    <div className="flex justify-between items-start">
                                        <div className="font-bold text-gray-900">{edu.school}</div>
                                    </div>
                                    <div className="text-gray-700">{edu.degree}</div>
                                    {edu.note && <div className="text-sm text-gray-500 mt-1">{edu.note}</div>}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
