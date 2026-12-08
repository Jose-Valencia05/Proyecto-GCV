import { LayoutTemplate } from "lucide-react";
import styles from "./landing.module.css";

const templates = {
  original: {
    name: "Original", summary: "Resumen profesional",
    skills: "Habilidades", experience: "Experiencia profesional", education: "Formación",
  },
  harvard: {
    name: "Harvard", summary: "Resumen profesional",
    skills: "Habilidades y conocimientos", experience: "Experiencia profesional", education: "Formación",
  },
  faang: {
    name: "FAANG", summary: null,
    skills: "Habilidades técnicas", experience: "Experiencia", education: "Formación",
  },
} as const;

type Template = keyof typeof templates;
const templateChoices: Template[] = ["original", "harvard", "faang"];

const example = {
    job: "Analista de producto",
    summary: "Analista de producto con experiencia en investigación de usuarios y análisis de datos.",
    skills: "SQL · Visualización de datos · Analítica de producto",
    experience: "Creé tableros para medir la activación de usuarios en cada lanzamiento.",
    degree: "Ingeniería Industrial",
};

function SampleDocument({ variant }: { variant: Template }) {
  const template = templates[variant];
  const content = example;

    return (
    <article
      className={styles.paper}
      data-template={variant}
      aria-label={`Currículum de ejemplo, plantilla ${template.name}. Datos ficticios.`}
    >
      <div>
        <div className={styles.paperHeader}>
          <h2>Mariana Torres</h2>
          {variant !== "harvard" && <p className={styles.paperJob}>{content.job}</p>}
          <p className={styles.paperContact}>Ciudad de México · mariana@example.com</p>
        </div>
        <div className={styles.paperBody}>
          <div>
            {template.summary && <h3>{template.summary}</h3>}
            <p>{content.summary}</p>
          </div>
          <div className={styles.paperSkills}>
            <h3>{template.skills}</h3>
            <p>{content.skills}</p>
          </div>
          <div>
            <h3>{template.experience}</h3>
            <p className={styles.paperRole}><strong>Estudio Norte</strong><span>2023 – 2025</span></p>
            <p className={styles.paperPosition}>{content.job}</p>
            <ul><li>{content.experience}</li></ul>
          </div>
          <div className={styles.paperEducation}>
            <h3>{template.education}</h3>
            <p><strong>{content.degree}</strong></p>
          </div>
        </div>
      </div>
    </article>
  );
}

export function TemplatePreview() {
  return (
    <section className={styles.preview} id="plantillas" tabIndex={-1} aria-label="Ejemplos de plantillas de currículum">
      <div className={styles.previewTop}>
        <div className={styles.previewTitle}><LayoutTemplate aria-hidden="true" /> Ejemplo de CV</div>
        <span className={styles.previewSize}>Vista A4</span>
      </div>
      <div className={styles.previewContent} id="cv-ejemplos">
        {templateChoices.map(variant => <SampleDocument key={variant} variant={variant} />)}
      </div>
      <fieldset className={styles.templateOptions}>
        <legend className="sr-only">Seleccionar plantilla</legend>
        {templateChoices.map(choice => (
          <label key={choice}>
            <input
              className="sr-only"
              type="radio"
              name="plantilla-ejemplo"
              value={choice}
              defaultChecked={choice === "harvard"}
              aria-controls="cv-ejemplos"
            />
            {templates[choice].name}
          </label>
        ))}
      </fieldset>
    </section>
  );
}
