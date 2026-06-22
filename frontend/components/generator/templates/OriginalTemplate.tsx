"use client";

import { CVData, SummaryItem } from "../../../store/useCvStore";
import "../cv-styles.css";

interface Props {
    data: CVData;
    activeSummary?: SummaryItem;
}

export default function OriginalTemplate({ data, activeSummary }: Props) {
    return (
        <div className="cv-template-wrapper w-full max-w-[820px] origin-top">
            <div id="cv-export-node" className="cv cv-container">
                
                {/* HEADER */}
                <div className="cv-header">
                    <div className="header-top">
                        <div className="header-left">
                            <div className="cv-name">{data.header.name}</div>
                            <div className="cv-title">{data.header.title}</div>
                            <div className="cv-contact">
                                {data.header.email && <span>{data.header.email}</span>}
                                {data.header.phone && <span>{data.header.phone}</span>}
                                {data.header.linkedin && <span>{data.header.linkedin}</span>}
                                {data.header.location && <span>{data.header.location}</span>}
                            </div>
                        </div>
                        <div 
                            className={`transition-all duration-500 ease-in-out origin-right ${data.header.includePhoto ? 'opacity-100 scale-100 max-w-[150px]' : 'opacity-0 scale-50 max-w-0 overflow-hidden'}`}
                        >
                            <div className="header-photo">
                                {data.header.photoUrl ? (
                                    <img src={data.header.photoUrl} alt={data.header.name} />
                                ) : (
                                    <svg viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                                    </svg>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* SUMMARY */}
                {activeSummary && (
                    <div 
                        className="cv-summary prose prose-sm max-w-none prose-p:my-1" 
                        dangerouslySetInnerHTML={{ __html: activeSummary.content }} 
                    />
                )}

                {/* SKILLS BAR */}
                <div className="skills-bar">
                    {data.skills.languages && <><strong className="text-navy">Lenguajes:</strong> {data.skills.languages} &nbsp;·&nbsp;</>}
                    {data.skills.databases && <><strong className="text-navy">Bases de Datos:</strong> {data.skills.databases} &nbsp;·&nbsp;</>}
                    {data.skills.technologies && <><strong className="text-navy">Tecnologías:</strong> {data.skills.technologies} &nbsp;·&nbsp;</>}
                    {data.skills.testing && <><strong className="text-navy">Testing/QA:</strong> {data.skills.testing} &nbsp;·&nbsp;</>}
                    {data.skills.tools && <><strong className="text-navy">Herramientas:</strong> {data.skills.tools}</>}
                </div>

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
                                        <div 
                                            className="job-description prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0 text-[0.8rem] leading-[1.6] text-text" 
                                            dangerouslySetInnerHTML={{ __html: exp.description }} 
                                        />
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
                                        <div className="edu-school">{edu.school}</div>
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
                                {data.certifications.map((cert, idx) => (
                                    <div className="award-item" key={idx}>{cert.title} — {cert.issuer} ({cert.date})</div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* IDIOMAS */}
                    {data.languages.length > 0 && (
                        <div className="section">
                            <div className="section-title">Idiomas</div>
                            <div style={{ maxWidth: "340px" }}>
                                {data.languages.map(lang => (
                                    <div className="lang-item" key={lang.id}>
                                        <div className="lang-name">{lang.name} <span className="lang-pct">{lang.level}</span></div>
                                        <div className="lang-bar-bg">
                                            <div className="lang-bar-fill" style={{ width: `${lang.percentage}%` }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div> {/* /cv-body */}

                <div className="cv-footer">
                    <span className="cv-footer-text">{data.header.name} — CV</span>
                    <span className="cv-footer-gold">{new Date().getFullYear()}</span>
                </div>

            </div> {/* /cv-container */}
        </div>
    );
}
