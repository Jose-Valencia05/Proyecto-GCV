import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Download,
  FileText,
  Info,
  ListFilter,
  UserRound,
} from "lucide-react";
import { TemplatePreview } from "./_landing/TemplatePreview";
import styles from "./_landing/landing.module.css";

export const metadata: Metadata = {
  title: "GCV | Crea un CV para cada vacante",
  description: "Crea tu perfil profesional, prueba tres plantillas y previsualiza tu currículum gratis. Adapta tu CV a cada vacante y expórtalo en PDF.",
};

const steps = [
  { icon: UserRound, title: "Crea tu perfil", description: "Registra tu experiencia, estudios y habilidades." },
  { icon: ListFilter, title: "Adapta tu CV", description: "Elige una plantilla y selecciona lo más relevante para la vacante." },
  { icon: Download, title: "Previsualiza y descarga", description: "Revisa cómo queda y exporta el PDF cuando esté listo." },
];

const freeFeatures = [
  "Perfil profesional reutilizable",
  "Plantillas Original, Harvard y FAANG",
  "Vista previa completa",
];

const questions = [
  {
    question: "¿Qué puedo hacer gratis?",
    answer: "Puedes crear tu perfil, editar tu currículum, probar las tres plantillas y revisar la vista previa.",
  },
  {
    question: "¿Se conservan mis datos al cambiar de plantilla?",
    answer: "Sí. Puedes cambiar el formato y seguir usando los datos que ya guardaste en tu perfil.",
  },
  {
    question: "¿Puedo crear un CV distinto para cada vacante?",
    answer: "Sí. Usa etiquetas para seleccionar las experiencias, habilidades y el resumen que quieras mostrar en cada versión.",
  },
];

function CreateCvLink() {
  return (
    <Link className={styles.primary} href="/auth?mode=register">
      Crear mi CV gratis <ArrowRight aria-hidden="true" />
    </Link>
  );
}

export default function LandingPage() {
  return (
    <div className={styles.landing} id="inicio">
      <header className={styles.header}>
        <div className={`${styles.wrap} ${styles.nav}`}>
          <a className={styles.brand} href="#inicio" aria-label="GCV, inicio">
            <span className={styles.brandMark}><FileText aria-hidden="true" /></span>
            GCV<span className={styles.brandLabel}>Generador de CV</span>
          </a>
          <nav className={styles.navLinks} aria-label="Secciones de la portada">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#plantillas">Plantillas</a>
            <a href="#precios">Precios</a>
          </nav>
          <Link className={styles.signIn} href="/auth">
            Iniciar sesión <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="portada-titulo">
          <div className={`${styles.wrap} ${styles.heroGrid}`}>
            <div>
              <h1 id="portada-titulo">Un CV para<br /> <em>cada vacante.</em></h1>
              <p className={styles.lead}>Guarda tu experiencia en un perfil y úsala para crear un currículum adaptado a cada postulación.</p>
              <div className={styles.actions}>
                <CreateCvLink />
                <a className={styles.secondary} href="#plantillas">
                  Ver plantillas <ArrowDownRight aria-hidden="true" />
                </a>
              </div>
              <p className={styles.heroNote}>
                <Check aria-hidden="true" />
                <span>Edita y previsualiza gratis. <a href="#precios">Consulta el precio del PDF</a>.</span>
              </p>
            </div>
            <TemplatePreview />
          </div>
        </section>

        <section className={styles.section} id="como-funciona" aria-labelledby="como-funciona-titulo">
          <div className={styles.wrap}>
            <h2 id="como-funciona-titulo">Cómo funciona</h2>
            <ol className={styles.stepGrid}>
              {steps.map(({ icon: Icon, title, description }) => (
                <li key={title}>
                  <span className={styles.stepIcon}><Icon aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={`${styles.pricing} ${styles.section}`} id="precios" aria-labelledby="precios-titulo">
          <div className={styles.wrap}>
            <div className={styles.pricingHeading}>
              <h2 id="precios-titulo">Paga solo al descargar</h2>
              <p>Revisa tu CV completo antes de decidir si quieres exportarlo.</p>
            </div>
            <div className={styles.pricingGrid}>
              <article className={styles.priceCard}>
                <div>
                  <h3>Crear y editar tu CV</h3>
                  <p className={styles.price}>$0 <span>MXN</span></p>
                  <ul className={styles.included}>
                    {freeFeatures.map(feature => (
                      <li key={feature}><Check aria-hidden="true" /> {feature}</li>
                    ))}
                  </ul>
                </div>
                <CreateCvLink />
              </article>
              <article className={`${styles.priceCard} ${styles.pricePdf}`}>
                <div>
                  <h3>Exportar a PDF</h3>
                  <p className={styles.price}>$50 <span>MXN</span></p>
                  <p className={styles.priceDescription}>10 descargas en PDF con un solo pago.</p>
                  <p className={styles.priceAlternative}>Si solo necesitas una, cuesta <strong>$10 MXN</strong>.</p>
                </div>
                <p className={styles.priceFoot}>
                  <Info aria-hidden="true" /> Los pagos desde el editor están en modo de prueba.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className={`${styles.faq} ${styles.section}`} aria-labelledby="preguntas-titulo">
          <div className={`${styles.wrap} ${styles.faqGrid}`}>
            <h2 id="preguntas-titulo">Preguntas frecuentes</h2>
            <div>
              {questions.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{question}<ChevronDown aria-hidden="true" /></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.wrap}>
          <a className={styles.brand} href="#inicio" aria-label="GCV, volver al inicio">GCV</a>
          <nav className={styles.legal} aria-label="Información legal">
            <Link href="/legal/privacy">Aviso de privacidad</Link>
            <Link href="/legal/terms">Términos de uso</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
