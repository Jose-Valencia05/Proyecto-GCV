"use client";

import { CVData, SummaryItem } from "../../../store/useCvStore";
import { formatCertificationDate, formatEducationDetails, formatLanguageLevel, languagePercentage, visibleSkillGroups } from "@/lib/cv-fields";
import { ContactLinks } from "../ContactLinks";
import { CvRichText } from "../CvRichText";

interface Props {
    data: CVData;
    activeSummary?: SummaryItem;
}

export default function OriginalTemplate({ data, activeSummary, photoSrc }: Props & { photoSrc?: string }) {
    const skillGroups = visibleSkillGroups(data);
    return (
        <div className="cv-document cv-original cv-template-wrapper">
            <div className="cv">

                {/* HEADER */}
                <div className="cv-header">
                    <div className="header-top">
                        <div className="header-left">
                            <div className="cv-name">{data.header.name}</div>
                            <div className="cv-title">{data.header.title}</div>
                            <div className="cv-contact">
                                {data.header.email && <span>{data.header.email}</span>}
                                {data.header.phone && <span>{data.header.phone}</span>}
                                <ContactLinks header={data.header} />
                                {data.header.location && <span>{data.header.location}</span>}
                            </div>
                        </div>
                        {data.header.includePhoto && (
                            <div className="header-photo">
                                {photoSrc ? (
                                    // The URL is a local blob read from the authenticated photo endpoint.
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={photoSrc} alt={data.header.name} />
                                ) : (
                                    <svg viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                    </svg>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* SUMMARY */}
                {activeSummary && (
                    <CvRichText className="cv-summary" html={activeSummary.content} />
                )}

                {skillGroups.length > 0 && (
                    <div className="skills-bar">
                        {skillGroups.map(({ id, title, content }, index) => (
                            <span key={id}>
                                {index > 0 && " · "}
                                {title?.trim() && <strong>{title.trim()}: </strong>}
                                {content}
                            </span>
                        ))}
                    </div>
                )}

                <div className="cv-body">

                    {/* EXPERIENCIA PROFESIONAL */}
                    {data.experience.length > 0 && (
                        <div className="section">
                            <div className="section-title">Experiencia Profesional</div>

                            {data.experience.map(exp => (
                                <div className="job" key={exp.id}>
                                    <div className="job-meta">
                                        <div className="job-company">{exp.company}</div>
                                        <div className="job-dates">
                                            {[
                                                [exp.startMonth, exp.startYear].filter(Boolean).join(" "),
                                                exp.isCurrent ? "Presente" : [exp.endMonth, exp.endYear].filter(Boolean).join(" ")
                                            ].filter(Boolean).join(" - ")}
                                        </div>
                                        {exp.tags && exp.tags.map((tag, idx) => (
                                            <span className="job-tag" key={idx}>{tag}</span>
                                        ))}
                                    </div>
                                    <div className="job-content">
                                        <div className="job-title">{exp.title}</div>
                                        <CvRichText className="job-description" html={exp.description} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* FORMACIÓN ACADÉMICA */}
                    {data.education.length > 0 && (
                        <div className="section">
                            <div className="section-title">Formación Académica</div>
                            <div className="edu-grid">
                                {data.education.map(edu => (
                                    <div className="edu-item" key={edu.id}>
                                        <div className="edu-degree">{edu.degree}</div>
                                        <div className="edu-school">{formatEducationDetails(edu)}</div>
                                        {edu.note && <div className="edu-note">{edu.note}</div>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* RECONOCIMIENTOS */}
                    {data.certifications.length > 0 && (
                        <div className="section">
                            <div className="section-title">Reconocimientos y Certificados</div>
                            <div className="awards-list">
                                {data.certifications.map((cert) => (
                                    <div className="award-item" key={cert.id}>{[cert.title, cert.issuer].filter(Boolean).join(" — ")}{cert.date && ` (${formatCertificationDate(cert.date)})`}</div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* IDIOMAS */}
                    {data.languages.length > 0 && (
                        <div className="section">
                            <div className="section-title">Idiomas</div>
                            <div className="language-list">
                                {data.languages.map(lang => (
                                    <div className="lang-item" key={lang.id}>
                                        <div className="lang-name">{lang.name} <span className="lang-pct">{formatLanguageLevel(lang)}</span></div>
                                        <div className="lang-bar-bg" aria-hidden="true">
                                            <div className="lang-bar-fill" style={{ width: `${languagePercentage(lang)}%` }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="cv-footer">
                        <span className="cv-footer-text">{data.header.name}</span>
                        <span className="cv-footer-gold">{new Date().getFullYear()}</span>
                    </div>
                </div> {/* /cv-body */}

            </div> {/* /cv-container */}
        </div>
    );
}
