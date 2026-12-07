"use client";

import Link from "next/link";
import { ArrowLeft, Shield, Lock, Eye, FileText } from "lucide-react";
import styles from "../legal.module.css";

export default function PrivacyPolicy() {
    return (
        <div className={styles.page}>
            {/* Header */}
            <header className={styles.header}>
                <div className={styles.headerContent}>
                    <Link href="/" className={styles.back}>
                        <ArrowLeft aria-hidden="true" /> Volver al Inicio
                    </Link>
                    <span className={styles.headerLabel}>Aviso de Privacidad</span>
                </div>
            </header>

            {/* Content Container */}
            <main className={styles.main}>
                <div className={styles.intro + " gcv-blue-panel"}>
                    <div className={styles.documentIcon}>
                        <Shield aria-hidden="true" />
                    </div>
                    <h1>Aviso de Privacidad</h1>
                    <p>Última actualización: 10 de junio de 2026</p>
                </div>

                <div className={styles.content}>
                    <section>
                        <h2>
                            <Lock aria-hidden="true" /> 1. Compromiso de Confidencialidad
                        </h2>
                        <p>
                            En <strong>CV Generator V2</strong>, entendemos que tu información profesional es privada y altamente valiosa. Este aviso de privacidad describe cómo recopilamos, almacenamos y protegemos tus datos cuando utilizas nuestro creador de currículums.
                        </p>
                    </section>

                    <section>
                        <h2>
                            <Eye aria-hidden="true" /> 2. Datos que Recopilamos
                        </h2>
                        <p>
                            Recopilamos únicamente los datos necesarios para generar tu currículum y gestionar tu cuenta:
                        </p>
                        <ul>
                            <li>Información de Cuenta: Nombre, dirección de correo electrónico y credenciales de acceso.</li>
                            <li>Información del Currículum: Detalles profesionales, académicos, habilidades y proyectos que decidas ingresar voluntariamente.</li>
                            <li>Datos de Pago: Procesados de manera externa y 100% segura por Stripe y Mercado Pago. Jamás almacenamos los datos de tus tarjetas de crédito en nuestros servidores.</li>
                        </ul>
                    </section>

                    <section>
                        <h2>
                            <FileText aria-hidden="true" /> 3. Almacenamiento y Seguridad
                        </h2>
                        <p>
                            Toda la información de tus borradores se almacena en bases de datos cifradas en la nube. Utilizamos un protocolo de autoguardado pasivo que asegura que tu progreso no se pierda ante desconexiones de red, garantizando siempre la máxima seguridad de tus credenciales y CVs.
                        </p>
                    </section>

                    <section className={styles.note}>
                        <h2>Próxima Redacción Formal</h2>
                        <p>
                            Nota: Este documento constituye un borrador simplificado y de confianza del Aviso de Privacidad. Los textos legales detallados y redactados formalmente para cumplir con las regulaciones de pasarelas de pago se publicarán aquí a la brevedad. Para cualquier duda, contáctanos en <strong>soporte@gcv.com</strong>.
                        </p>
                    </section>
                </div>
            </main>
        </div>
    );
}
