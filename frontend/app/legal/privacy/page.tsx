"use client";

import Link from "next/link";
import { ArrowLeft, Shield, Lock, Eye, FileText } from "lucide-react";

export default function PrivacyPolicy() {
    return (
        <div className="min-h-screen bg-slate-950 text-[#dbe1ff] flex flex-col font-body selection:bg-[#C9AD6A]/30">
            {/* Header */}
            <header className="border-b border-white/5 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-4xl mx-auto px-6 py-4 flex justify-between items-center">
                    <Link href="/" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
                        <ArrowLeft className="w-4 h-4" /> Volver al Inicio
                    </Link>
                    <span className="text-xs font-bold text-[#C9AD6A] uppercase tracking-widest">Aviso de Privacidad</span>
                </div>
            </header>

            {/* Content Container */}
            <main className="flex-1 max-w-3xl mx-auto px-6 py-12 md:py-20 space-y-12">
                <div className="space-y-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-center text-[#C9AD6A] mb-4">
                        <Shield className="w-6 h-6" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-white font-headline">Aviso de Privacidad</h1>
                    <p className="text-slate-400 text-sm">Última actualización: 10 de junio de 2026</p>
                </div>

                <div className="prose prose-invert max-w-none text-slate-300 space-y-6">
                    <section className="space-y-3 bg-slate-900/40 border border-white/5 rounded-xl p-6">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <Lock className="w-5 h-5 text-[#C9AD6A]" /> 1. Compromiso de Confidencialidad
                        </h2>
                        <p className="text-sm leading-relaxed text-slate-400">
                            En <strong>CV Generator V2</strong>, entendemos que tu información profesional es privada y altamente valiosa. Este aviso de privacidad describe cómo recopilamos, almacenamos y protegemos tus datos cuando utilizas nuestro creador de currículums.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <Eye className="w-5 h-5 text-[#C9AD6A]" /> 2. Datos que Recopilamos
                        </h2>
                        <p className="text-sm leading-relaxed text-slate-400">
                            Recopilamos únicamente los datos necesarios para generar tu currículum y gestionar tu cuenta:
                        </p>
                        <ul className="list-disc list-inside text-sm text-slate-400 pl-4 space-y-1">
                            <li>Información de Cuenta: Nombre, dirección de correo electrónico y credenciales de acceso.</li>
                            <li>Información del Currículum: Detalles profesionales, académicos, habilidades y proyectos que decidas ingresar voluntariamente.</li>
                            <li>Datos de Pago: Procesados de manera externa y 100% segura por Stripe y Mercado Pago. Jamás almacenamos los datos de tus tarjetas de crédito en nuestros servidores.</li>
                        </ul>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <FileText className="w-5 h-5 text-[#C9AD6A]" /> 3. Almacenamiento y Seguridad
                        </h2>
                        <p className="text-sm leading-relaxed text-slate-400">
                            Toda la información de tus borradores se almacena en bases de datos cifradas en la nube. Utilizamos un protocolo de autoguardado pasivo que asegura que tu progreso no se pierda ante desconexiones de red, garantizando siempre la máxima seguridad de tus credenciales y CVs.
                        </p>
                    </section>

                    <section className="space-y-3 bg-slate-900/20 border border-white/5 rounded-xl p-6">
                        <h2 className="text-lg font-bold text-white">Próxima Redacción Formal</h2>
                        <p className="text-xs text-slate-500 leading-relaxed">
                            Nota: Este documento constituye un borrador simplificado y de confianza del Aviso de Privacidad. Los textos legales detallados y redactados formalmente para cumplir con las regulaciones de pasarelas de pago se publicarán aquí a la brevedad. Para cualquier duda, contáctanos en <strong>soporte@gcv.com</strong>.
                        </p>
                    </section>
                </div>
            </main>
        </div>
    );
}
