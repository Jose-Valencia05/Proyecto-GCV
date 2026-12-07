"use client";

import { CVData, SummaryItem } from "../../../store/useCvStore";
import { formatEducationDetails, formatLanguageLevel, visibleSkillGroups } from "@/lib/cv-fields";
import { ContactLinks } from "../ContactLinks";

interface Props {
    data: CVData;
    activeSummary?: SummaryItem;
}

export default function HarvardTemplate({ data, activeSummary }: Props) {
    const skillGroups = visibleSkillGroups(data);
    return (
        <div className="cv-document cv-harvard">

            {/* HEADER */}
            <div className="cv-resume-header">
                <h1 className="cv-resume-name">{data.header.name}</h1>
                <div className="cv-contact-rule">
                    <div className="cv-resume-contact">
                        {data.header.email && <span>{data.header.email}</span>}
                        {data.header.phone && <span>{data.header.phone}</span>}
                        <ContactLinks header={data.header} />
                        {data.header.location && <span>{data.header.location}</span>}
                    </div>
                </div>
            </div>

            {/* SUMMARY */}
            {activeSummary && (
                <div className="cv-resume-section">
                    <h2 className="cv-resume-heading">Professional Summary</h2>
                    <div
                        className="cv-rich-text"
                        dangerouslySetInnerHTML={{ __html: activeSummary.content }}
                    />
                </div>
            )}

            {skillGroups.length > 0 && (
                <div className="cv-resume-section">
                    <h2 className="cv-resume-heading">Skills & Expertise</h2>
                    <div className="cv-skill-list">
                        {skillGroups.map(({ id, title, content }) => (
                            <div key={id}>{title?.trim() && <strong>{title.trim()}: </strong>}{content}</div>
                        ))}
                    </div>
                </div>
            )}

            {/* EXPERIENCE */}
            {data.experience.length > 0 && (
                <div className="cv-resume-section">
                    <h2 className="cv-resume-heading cv-resume-heading-spaced">Professional Experience</h2>
                    <div className="cv-entry-list">
                        {data.experience.map(exp => (
                            <div className="cv-resume-entry" key={exp.id}>
                                <div className="cv-entry-header">
                                    <div className="cv-employer">{exp.company}</div>
                                    <div className="cv-entry-date">
                                        {[
                                            [exp.startMonth, exp.startYear].filter(Boolean).join(" "),
                                            exp.isCurrent ? "Present" : [exp.endMonth, exp.endYear].filter(Boolean).join(" ")
                                        ].filter(Boolean).join(" - ")}
                                    </div>
                                </div>
                                <div className="cv-role">{exp.title}</div>
                                <div
                                    className="cv-rich-text cv-entry-description"
                                    dangerouslySetInnerHTML={{ __html: exp.description }}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* EDUCATION */}
            {data.education.length > 0 && (
                <div className="cv-resume-section">
                    <h2 className="cv-resume-heading cv-resume-heading-spaced">Education</h2>
                    <div className="cv-education-list">
                        {data.education.map(edu => (
                            <div key={edu.id} className="cv-resume-entry">
                                <div>
                                    <span className="cv-emphasis">{edu.degree}</span>
                                    <div className="cv-school">{formatEducationDetails(edu)}</div>
                                    {edu.note && <div className="cv-education-note">{edu.note}</div>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* CERTIFICATIONS */}
            {data.certifications.length > 0 && (
                <div className="cv-resume-section">
                    <h2 className="cv-resume-heading">Certifications</h2>
                    <div className="cv-certification-list">
                        {data.certifications.map((cert) => (
                            <div key={cert.id} className="cv-resume-entry cv-certification">
                                <span><strong>{cert.title}</strong> - {cert.issuer}</span>
                                <span className="cv-certificate-date">{cert.date}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* LANGUAGES */}
            {data.languages.length > 0 && (
                <div className="cv-resume-section">
                    <h2 className="cv-resume-heading">Languages</h2>
                    <div className="cv-language-list">
                        {data.languages.map(lang => (
                            <div key={lang.id}>
                                <strong>{lang.name}:</strong> {formatLanguageLevel(lang)}
                            </div>
                        ))}
                    </div>
                </div>
            )}

        </div>
    );
}
