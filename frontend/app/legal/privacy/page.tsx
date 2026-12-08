import Link from "next/link";
import { ArrowLeft, Shield, Lock, Eye, FileText } from "lucide-react";
import { privacyController, supportEmail, supportRequest } from "@/lib/support-contact";
import styles from "../legal.module.css";

export default function PrivacyPolicy() {
    const address = process.env.CV_PRIVACY_ADDRESS?.trim();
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
                    <p>Última actualización el 8 de diciembre de 2026</p>
                </div>

                <div className={styles.content}>
                    <section>
                        <h2>
                            <Lock aria-hidden="true" /> 1. Responsable del tratamiento
                        </h2>
                        <p>
                            <strong>{privacyController}</strong> es responsable del tratamiento de los datos en GCV, el Generador de CV.
                            Su correo de contacto es <a className="underline" href={"mailto:" + supportEmail}>{supportEmail}</a>.
                        </p>
                        <p>{address ? "Domicilio del responsable: " + address
                            : "El responsable se ubica en Ciudad de México. El domicilio completo está pendiente de publicación en este aviso."}</p>
                    </section>

                    <section>
                        <h2>
                            <Eye aria-hidden="true" /> 2. Datos y finalidades
                        </h2>
                        <p>
                            Usamos tu nombre y correo para administrar tu cuenta. La contraseña, si la configuras, se conserva mediante un hash.
                            El editor guarda el contenido que ingresas, como datos de contacto, experiencia, formación, habilidades, idiomas, certificaciones y, si decides subirla, la fotografía.
                        </p>
                        <ul>
                            <li>Finalidades primarias: iniciar sesión, guardar y organizar el perfil, mostrar la vista del CV, generar el PDF y atender tus solicitudes relacionadas con la cuenta.</li>
                            <li>El piloto utiliza los datos para esas finalidades. Agrega al CV únicamente los datos profesionales y de contacto que quieras incluir.</li>
                        </ul>
                    </section>

                    <section>
                        <h2>
                            <FileText aria-hidden="true" /> 3. Almacenamiento y comunicación de datos
                        </h2>
                        <p>
                            GCV guarda el perfil y la fotografía en la infraestructura del servicio. El navegador utiliza una cookie de sesión y puede conservar una copia local del borrador.
                            El PDF se prepara para tu cuenta y tú decides con quién compartirlo después de descargarlo.
                        </p>
                        <p>Si eliges iniciar sesión con un proveedor habilitado, GCV usa los datos de perfil que éste entrega para iniciar la sesión. Las comunicaciones exigidas por una autoridad se atienden conforme a la legislación aplicable.</p>
                    </section>

                    <section className={styles.note}>
                        <h2>4. Derechos ARCO, revocación y límites de uso</h2>
                        <p>
                            Puedes solicitar acceso, rectificación, cancelación u oposición, pedir que se limite el uso o la divulgación de tus datos, o revocar el consentimiento cuando corresponda.
                            Envía tu solicitud con el correo asociado a la cuenta, el derecho que quieres ejercer y una descripción breve de los datos. El responsable te responderá por el mismo canal con el procedimiento para acreditar tu identidad y los pasos que correspondan. Envía documentos únicamente cuando se te indique un canal adecuado.
                        </p>
                        <p><a className="underline" href={supportRequest("GCV · Solicitud de privacidad", "Hola, solicito atención sobre mis datos en GCV.\n\nCorreo asociado a mi cuenta:\nSolicitud: ")}>Enviar una solicitud de privacidad</a></p>
                        <h2>5. Cambios al aviso</h2>
                        <p>La versión vigente y la fecha de actualización se publican en esta misma página.</p>
                    </section>
                </div>
            </main>
        </div>
    );
}
