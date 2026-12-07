"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen, ShieldAlert, CreditCard, RefreshCw } from "lucide-react";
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
                    <p>Última actualización: 10 de junio de 2026</p>
                </div>

                <div className={styles.content}>
                    <section>
                        <h2>
                            <ShieldAlert aria-hidden="true" /> 1. Aceptación de los Términos
                        </h2>
                        <p>
                            Al registrarte y usar <strong>CV Generator V2</strong>, aceptas cumplir con los presentes Términos y Condiciones. El servicio se proporciona para la redacción, diseño y exportación de currículos profesionales.
                        </p>
                    </section>

                    <section>
                        <h2>
                            <CreditCard aria-hidden="true" /> 2. Estructura de Precios y Pagos
                        </h2>
                        <p>
                            CV Generator V2 funciona bajo un modelo B2C de pago por descarga:
                        </p>
                        <ul>
                            <li>El registro, la edición, previsualización en pantalla y autoguardado en la nube son completamente gratuitos.</li>
                            <li>La descarga del CV finalizado en formato PDF de alta resolución vectorial requiere la compra de créditos de descarga.</li>
                            <li>El paquete inicial tiene un costo de $50 MXN e incluye 10 descargas. Las descargas individuales adicionales tienen un costo de $10 MXN.</li>
                        </ul>
                    </section>

                    {/* Targetable Section for refund policy */}
                    <section id="refund-policy">
                        <h2>
                            <RefreshCw aria-hidden="true" /> 3. Política de Reembolsos
                        </h2>
                        <p>
                            Dada la naturaleza digital e instantánea de los créditos de descarga, no se realizan reembolsos una vez que un crédito ha sido consumido para descargar un archivo PDF. Si presentas algún inconveniente técnico con el formato o la descarga del archivo, contáctanos inmediatamente a <strong>soporte@gcv.com</strong> y resolveremos el problema o repondremos tus créditos correspondientes.
                        </p>
                    </section>

                    <section className={styles.note}>
                        <h2>Próxima Redacción Formal</h2>
                        <p>
                            Nota: Este documento constituye un borrador simplificado y de confianza de los Términos y Condiciones del Servicio. Los textos legales detallados y redactados formalmente para cumplir con las regulaciones de pasarelas de pago se publicarán aquí a la brevedad. Para cualquier duda, contáctanos en <strong>soporte@gcv.com</strong>.
                        </p>
                    </section>
                </div>
            </main>
        </div>
    );
}
