import Link from "next/link";
import { ArrowLeft, BookOpen, ShieldAlert, CreditCard, RefreshCw } from "lucide-react";
import { privacyController, supportEmail } from "@/lib/support-contact";
import styles from "../legal.module.css";

export default function TermsAndConditions() {
    return (
        <div className={styles.page}>
            {/* Header */}
            <header className={styles.header}>
                <div className={styles.headerContent}>
                    <Link href="/" className={styles.back}>
                        <ArrowLeft aria-hidden="true" /> Volver al Inicio
                    </Link>
                    <span className={styles.headerLabel}>Términos y Condiciones</span>
                </div>
            </header>

            {/* Content Container */}
            <main className={styles.main}>
                <div className={styles.intro + " gcv-blue-panel"}>
                    <div className={styles.documentIcon}>
                        <BookOpen aria-hidden="true" />
                    </div>
                    <h1>Términos y Condiciones</h1>
                    <p>Última actualización el 8 de diciembre de 2026</p>
                </div>

                <div className={styles.content}>
                    <section>
                        <h2>
                            <ShieldAlert aria-hidden="true" /> 1. Aceptación de los Términos
                        </h2>
                        <p>
                            <strong>GCV</strong> es un servicio de {privacyController} para redactar, ajustar y exportar currículums profesionales. Al registrarte y usar el servicio aceptas estos términos.
                        </p>
                    </section>

                    <section>
                        <h2>
                            <CreditCard aria-hidden="true" /> 2. Uso del servicio durante el piloto
                        </h2>
                        <p>
                            El registro, la edición y la vista previa están disponibles en el piloto. La cuenta muestra los créditos asignados y la disponibilidad de descargas.
                        </p>
                    </section>

                    <section id="refund-policy">
                        <h2>
                            <RefreshCw aria-hidden="true" /> 3. Soporte del piloto
                        </h2>
                        <p>
                            Para solicitar ayuda con tu cuenta, los créditos asignados o un PDF, escribe a
                            {" "}<a className="underline" href={"mailto:" + supportEmail}>{supportEmail}</a>.
                        </p>
                    </section>

                    <section className={styles.note}>
                        <h2>4. Privacidad y cambios</h2>
                        <p>
                            Consulta el <Link className="underline" href="/legal/privacy">Aviso de privacidad</Link> para conocer el tratamiento de los datos y cómo ejercer tus derechos. Los cambios a estos términos se publican en esta página con su fecha de actualización.
                        </p>
                    </section>
                </div>
            </main>
        </div>
    );
}
