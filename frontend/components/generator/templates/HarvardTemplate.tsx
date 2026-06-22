"use client";

import { CVData, SummaryItem } from "../../../store/useCvStore";

interface Props {
    data: CVData;
    activeSummary?: SummaryItem;
}

export default function HarvardTemplate({ data, activeSummary }: Props) {
    return (
        <div className="w-full max-w-[820px] origin-top bg-white text-black font-serif shadow-[0_0_20px_rgba(0,0,0,0.1)]">
            <div id="cv-export-node" className="p-10 text-[14px] leading-tight">
                
                {/* HEADER */}
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold mb-1 uppercase tracking-wider">{data.header.name}</h1>
                    <div className="text-sm border-b border-black pb-3 mb-3">
                        <div className="flex justify-center flex-wrap gap-2 gap-x-4">
                            {data.header.email && <span>{data.header.email}</span>}
                            {data.header.phone && <span>{data.header.phone}</span>}
                            {data.header.linkedin && <span>{data.header.linkedin}</span>}
                            {data.header.location && <span>{data.header.location}</span>}
                        </div>
                    </div>
                </div>

                {/* SUMMARY */}
                {activeSummary && (
                    <div className="mb-6">
                        <h2 className="text-sm font-bold uppercase tracking-widest border-b border-black pb-1 mb-2">Professional Summary</h2>
                        <div 
                            className="text-sm prose prose-sm max-w-none prose-p:my-1 text-black font-serif" 
                            dangerouslySetInnerHTML={{ __html: activeSummary.content }} 
                        />
                    </div>
                )}

                {/* SKILLS */}
                <div className="mb-6">
                    <h2 className="text-sm font-bold uppercase tracking-widest border-b border-black pb-1 mb-2">Skills & Expertise</h2>
                    <div className="text-sm leading-relaxed">
                        {data.skills.languages && <div><strong>Languages:</strong> {data.skills.languages}</div>}
                        {data.skills.databases && <div><strong>Databases:</strong> {data.skills.databases}</div>}
                        {data.skills.technologies && <div><strong>Technologies:</strong> {data.skills.technologies}</div>}
                        {data.skills.testing && <div><strong>Testing & QA:</strong> {data.skills.testing}</div>}
                        {data.skills.tools && <div><strong>Tools:</strong> {data.skills.tools}</div>}
                    </div>
                </div>

                {/* EXPERIENCE */}
                {data.experience.length > 0 && (
                    <div className="mb-6">
                        <h2 className="text-sm font-bold uppercase tracking-widest border-b border-black pb-1 mb-3">Professional Experience</h2>
                        <div className="space-y-4">
                            {data.experience.map(exp => (
                                <div key={exp.id}>
                                    <div className="flex justify-between items-baseline mb-1">
                                        <div className="font-bold text-base">{exp.company}</div>
                                        <div className="text-sm italic">
                                            {[
                                                [exp.startMonth, exp.startYear].filter(Boolean).join(" "),
                                                exp.isCurrent ? "Present" : [exp.endMonth, exp.endYear].filter(Boolean).join(" ")
                                            ].filter(Boolean).join(" - ")}
                                        </div>
                                    </div>
                                    <div className="italic text-sm mb-2">{exp.title}</div>
                                    <div 
                                        className="text-sm prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0 text-black font-serif ml-4" 
                                        dangerouslySetInnerHTML={{ __html: exp.description }} 
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* EDUCATION */}
                {data.education.length > 0 && (
                    <div className="mb-6">
                        <h2 className="text-sm font-bold uppercase tracking-widest border-b border-black pb-1 mb-3">Education</h2>
                        <div className="space-y-3">
                            {data.education.map(edu => (
                                <div key={edu.id} className="flex justify-between items-baseline">
                                    <div>
                                        <span className="font-bold">{edu.degree}</span>
                                        <div className="italic text-sm">{edu.school}</div>
                                        {edu.note && <div className="text-sm mt-1">{edu.note}</div>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* CERTIFICATIONS */}
                {data.certifications.length > 0 && (
                    <div className="mb-6">
                        <h2 className="text-sm font-bold uppercase tracking-widest border-b border-black pb-1 mb-2">Certifications</h2>
                        <div className="space-y-1 text-sm">
                            {data.certifications.map((cert, idx) => (
                                <div key={idx} className="flex justify-between">
                                    <span><strong>{cert.title}</strong> - {cert.issuer}</span>
                                    <span className="italic">{cert.date}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* LANGUAGES */}
                {data.languages.length > 0 && (
                    <div className="mb-6">
                        <h2 className="text-sm font-bold uppercase tracking-widest border-b border-black pb-1 mb-2">Languages</h2>
                        <div className="flex gap-4 flex-wrap text-sm">
                            {data.languages.map(lang => (
                                <div key={lang.id}>
                                    <strong>{lang.name}:</strong> {lang.level}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
