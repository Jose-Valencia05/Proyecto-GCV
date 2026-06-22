"use client";

import Link from "next/link";
import { ArrowLeft, BookOpen, ShieldAlert, CreditCard, RefreshCw } from "lucide-react";

export default function TermsAndConditions() {
    return (
        <div className="min-h-screen bg-slate-950 text-[#dbe1ff] flex flex-col font-body selection:bg-[#C9AD6A]/30">
            {/* Header */}
            <header className="border-b border-white/5 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-4xl mx-auto px-6 py-4 flex justify-between items-center">
                    <Link href="/" className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
                        <ArrowLeft className="w-4 h-4" /> Volver al Inicio
                    </Link>
                    <span className="text-xs font-bold text-[#C9AD6A] uppercase tracking-widest">Términos y Condiciones</span>
                </div>
            </header>

            {/* Content Container */}
            <main className="flex-1 max-w-3xl mx-auto px-6 py-12 md:py-20 space-y-12">
                <div className="space-y-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-center text-[#C9AD6A] mb-4">
                        <BookOpen className="w-6 h-6" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-white font-headline">Términos y Condiciones</h1>
                    <p className="text-slate-400 text-sm">Última actualización: 10 de junio de 2026</p>
                </div>

                <div className="prose prose-invert max-w-none text-slate-300 space-y-8">
                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <ShieldAlert className="w-5 h-5 text-[#C9AD6A]" /> 1. Aceptación de los Términos
                        </h2>
                        <p className="text-sm leading-relaxed text-slate-400">
                            Al registrarte y usar <strong>CV Generator V2</strong>, aceptas cumplir con los presentes Términos y Condiciones. El servicio se proporciona para la redacción, diseño y exportación de currículos profesionales.
                        </p>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-[#C9AD6A]" /> 2. Estructura de Precios y Pagos
                        </h2>
                        <p className="text-sm leading-relaxed text-slate-400">
                            CV Generator V2 funciona bajo un modelo B2C de pago por descarga:
                        </p>
                        <ul className="list-disc list-inside text-sm text-slate-400 pl-4 space-y-1">
                            <li>El registro, la edición, previsualización en pantalla y autoguardado en la nube son completamente gratuitos.</li>
                            <li>La descarga del CV finalizado en formato PDF de alta resolución vectorial requiere la compra de créditos de descarga.</li>
                            <li>El paquete inicial tiene un costo de $50 MXN e incluye 10 descargas. Las descargas individuales adicionales tienen un costo de $10 MXN.</li>
                        </ul>
                    </section>

                    {/* Targetable Section for refund policy */}
                    <section id="refund-policy" className="space-y-3 bg-slate-900/40 border border-white/5 rounded-xl p-6 scroll-mt-20">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <RefreshCw className="w-5 h-5 text-[#C9AD6A]" /> 3. Política de Reembolsos
                        </h2>
                        <p className="text-sm leading-relaxed text-slate-400">
                            Dada la naturaleza digital e instantánea de los créditos de descarga, no se realizan reembolsos una vez que un crédito ha sido consumido para descargar un archivo PDF. Si presentas algún inconveniente técnico con el formato o la descarga del archivo, contáctanos inmediatamente a <strong>soporte@gcv.com</strong> y resolveremos el problema o repondremos tus créditos correspondientes.
                        </p>
                    </section>

                    <section className="space-y-3 bg-slate-900/20 border border-white/5 rounded-xl p-6">
                        <h2 className="text-lg font-bold text-white">Próxima Redacción Formal</h2>
                        <p className="text-xs text-slate-500 leading-relaxed">
                            Nota: Este documento constituye un borrador simplificado y de confianza de los Términos y Condiciones del Servicio. Los textos legales detallados y redactados formalmente para cumplir con las regulaciones de pasarelas de pago se publicarán aquí a la brevedad. Para cualquier duda, contáctanos en <strong>soporte@gcv.com</strong>.
                        </p>
                    </section>
                </div>
            </main>
        </div>
    );
}
