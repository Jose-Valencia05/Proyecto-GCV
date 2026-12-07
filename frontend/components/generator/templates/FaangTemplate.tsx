"use client";

import { CVData, SummaryItem } from "../../../store/useCvStore";
import { formatEducationDetails, formatLanguageLevel, visibleSkillGroups } from "@/lib/cv-fields";
import { ContactLinks } from "../ContactLinks";

interface Props {
    data: CVData;
    activeSummary?: SummaryItem;
}

export default function FaangTemplate({ data, activeSummary }: Props) {
    const skillGroups = visibleSkillGroups(data);
    return (
        <div className="cv-document cv-faang">

            {/* HEADER */}
            <div className="cv-resume-header">
                <h1 className="cv-resume-name">{data.header.name}</h1>
                <div className="cv-resume-title">{data.header.title}</div>
                <div className="cv-resume-contact">
                    {data.header.email && <span className="cv-contact-email">{data.header.email}</span>}
                    {data.header.phone && <span>| {data.header.phone}</span>}
                    <ContactLinks header={data.header} />
                    {data.header.location && <span>| {data.header.location}</span>}
                </div>
            </div>

            {/* SUMMARY */}
            {activeSummary && (
                <div className="cv-resume-section">
                    <div
                        className="cv-rich-text"
                        dangerouslySetInnerHTML={{ __html: activeSummary.content }}
                    />
                </div>
            )}

            {/* EXPERIENCE */}
            {data.experience.length > 0 && (
                <div className="cv-resume-section">
                    <h2 className="cv-resume-heading">Experience</h2>
                    <div className="cv-entry-list">
                        {data.experience.map(exp => (
                            <div className="cv-resume-entry" key={exp.id}>
                                <div className="cv-entry-header">
                                    <div>
                                        <span className="cv-role">{exp.title}</span>
                                        <span className="cv-role-separator">at</span>
                                        <span className="cv-employer">{exp.company}</span>
                                    </div>
                                    <div className="cv-entry-date">
                                        {[
                                            [exp.startMonth, exp.startYear].filter(Boolean).join(" "),
                                            exp.isCurrent ? "Present" : [exp.endMonth, exp.endYear].filter(Boolean).join(" ")
                                        ].filter(Boolean).join(" - ")}
                                    </div>
                                </div>
                                <div
                                    className="cv-rich-text cv-entry-description"
                                    dangerouslySetInnerHTML={{ __html: exp.description }}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {skillGroups.length > 0 && (
                <div className="cv-resume-section cv-resume-section-compact">
                    <h2 className="cv-resume-heading">Technical Skills</h2>
                    <div className="cv-skill-list">
                        {skillGroups.map(({ id, title, content }) => (
                            <div key={id}>{title?.trim() && <strong>{title.trim()}: </strong>}{content}</div>
                        ))}
                    </div>
                </div>
            )}

            {/* EDUCATION */}
            {data.education.length > 0 && (
                <div className="cv-resume-section">
                    <h2 className="cv-resume-heading">Education</h2>
                    <div className="cv-education-list">
                        {data.education.map(edu => (
                            <div className="cv-resume-entry" key={edu.id}>
                                <div className="cv-emphasis">{edu.degree}</div>
                                <div className="cv-school">{formatEducationDetails(edu)}</div>
                                {edu.note && <div className="cv-education-note">{edu.note}</div>}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {data.certifications.length > 0 && (
                <div className="cv-resume-section">
                    <h2 className="cv-resume-heading">Certifications</h2>
                    <div className="cv-certification-list">
                        {data.certifications.map((certification) => (
                            <div key={certification.id} className="cv-resume-entry cv-certification">
                                <span><strong>{certification.title}</strong> · {certification.issuer}</span>
                                <span className="cv-certificate-date">{certification.date}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {data.languages.length > 0 && (
                <div className="cv-resume-section">
                    <h2 className="cv-resume-heading">Languages</h2>
                    <div className="cv-language-list">
                        {data.languages.map((language) => (
                            <span key={language.id}><strong>{language.name}:</strong> {formatLanguageLevel(language)}</span>
                        ))}
                    </div>
                </div>
            )}

        </div>
    );
}
