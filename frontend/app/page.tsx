"use client";

import { useState } from "react";
import Link from "next/link";
import { 
    Sparkles, 
    Medal, 
    LayoutTemplate, 
    FileDown, 
    WalletCards, 
    ArrowRight, 
    CheckCircle2, 
    ShieldCheck, 
    Zap, 
    Layers, 
    FileText, 
    Cpu, 
    ChevronDown, 
    ChevronUp,
    Lock,
    HelpCircle
} from "lucide-react";

export default function LandingPage() {
    // FAQ Accordion state
    const [faqOpen, setFaqOpen] = useState<Record<number, boolean>>({
        0: false,
        1: false,
        2: false,
        3: false,
    });

    const toggleFaq = (index: number) => {
        setFaqOpen(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    const faqs = [
        {
            question: "¿Cómo funciona el modelo de cobro?",
            answer: "Escribir, editar y previsualizar tu currículum es 100% gratuito. Solo pagas cuando necesitas exportar el documento terminado en PDF de alta resolución. Nuestro paquete inicial cuesta $50 MXN e incluye 10 descargas completas."
        },
        {
            question: "¿Qué es la compatibilidad ATS?",
            answer: "ATS (Applicant Tracking Systems) son filtros de software que las empresas usan para escanear currículums. Nuestras plantillas están programadas de forma semántica para garantizar que los robots analicen y extraigan toda tu experiencia sin errores de lectura."
        },
        {
            question: "¿Puedo alternar diseños sin perder mi información?",
            answer: "Sí. Gracias al polimorfismo visual de nuestra arquitectura, tus datos se guardan de forma aislada. Puedes cambiar instantáneamente entre la plantilla Original, Harvard o Tech-FAANG con un solo clic, y el diseño se adaptará de forma matemática."
        },
        {
            question: "¿Cómo funciona el autoguardado pasivo?",
            answer: "No hay botones de 'Guardar'. Conforme escribes en el editor, enviamos una señal de sincronización en segundo plano a la base de datos de manera silenciosa. Puedes cerrar la ventana en cualquier momento y tu borrador estará intacto."
        }
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-[#dbe1ff] flex flex-col font-body selection:bg-primary/30 selection:text-white overflow-x-hidden">
            {/* Ambient background glows */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-900/10 blur-[150px] rounded-full pointer-events-none z-0"></div>
            <div className="absolute top-[20%] right-10 w-[600px] h-[600px] bg-amber-500/5 blur-[180px] rounded-full pointer-events-none z-0"></div>
            <div className="absolute bottom-[20%] left-10 w-[500px] h-[500px] bg-indigo-900/10 blur-[150px] rounded-full pointer-events-none z-0"></div>

            {/* Navbar */}
            <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-white/5 shadow-sm">
                <div className="flex justify-between items-center px-6 md:px-8 py-4 w-full max-w-7xl mx-auto">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-[#C9AD6A] to-[#ffe399] flex items-center justify-center shadow-[0_0_15px_rgba(201,173,106,0.3)]">
                            <FileText className="w-5 h-5 text-slate-950" strokeWidth={2.5} />
                        </div>
                        <span className="text-xl font-manrope font-extrabold text-white tracking-wide">
                            CV <span className="text-[#C9AD6A]">Generator V2</span>
                        </span>
                    </div>
                    
                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-400">
                        <Link href="#features" className="hover:text-white transition-colors duration-200">Características</Link>
                        <Link href="#pricing" className="hover:text-white transition-colors duration-200">Precios</Link>
                        <Link href="#faq" className="hover:text-white transition-colors duration-200">FAQ</Link>
                        <Link href="#roadmap" className="hover:text-white transition-colors duration-200">Futuro</Link>
                    </nav>

                    <div className="flex gap-4 items-center">
                        <Link href="/auth" className="text-slate-300 text-sm font-bold hover:text-[#C9AD6A] transition-colors tracking-wide px-3 py-2">
                            Iniciar Sesión
                        </Link>
                        <Link href="/auth" className="px-5 py-2.5 bg-gradient-to-r from-[#C9AD6A] to-[#ffe399] text-slate-950 rounded-lg text-sm font-bold shadow-[0_4px_20px_rgba(201,173,106,0.25)] hover:shadow-[0_4px_30px_rgba(201,173,106,0.4)] hover:-translate-y-0.5 transition-all duration-200 tracking-wide">
                            Crea tu CV Gratis
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-20 md:py-32 max-w-7xl mx-auto">
                <div className="max-w-4xl space-y-8">
                    {/* Badge alert */}
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#ffffff05] border border-white/10 rounded-full mx-auto backdrop-blur-md">
                        <Medal className="w-4 h-4 text-[#C9AD6A]" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                            Optimización ATS de Grado Profesional
                        </span>
                    </div>
                    
                    {/* Pain-Point Heading */}
                    <h1 className="font-headline font-black text-4xl sm:text-6xl md:text-7xl text-white leading-[1.1] tracking-tight">
                        El <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-rose-500 to-amber-500">98% de los CVs</span> son descartados por robots.
                        <br className="hidden md:inline" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C9AD6A] via-amber-200 to-[#C9AD6A]"> Cambia las reglas.</span>
                    </h1>
                    
                    {/* Description */}
                    <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto font-body leading-relaxed">
                        Construye un currículum con precisión de diseño, formatos validados por ATS y sincronización en tiempo real. Escribe gratis, paga solo al exportar.
                    </p>

                    {/* CTAs */}
                    <div className="pt-6 flex flex-col sm:flex-row gap-4 justify-center items-center">
                        <Link href="/auth" className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-[#C9AD6A] to-[#ffe399] text-slate-950 font-black rounded-lg shadow-[0_4px_30px_rgba(201,173,106,0.3)] hover:shadow-[0_4px_45px_rgba(201,173,106,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 uppercase tracking-wider text-sm">
                            Crea tu CV Gratis <ArrowRight className="w-4.5 h-4.5" />
                        </Link>
                        <Link href="#pricing" className="w-full sm:w-auto px-8 py-4 bg-slate-900/50 border border-white/10 text-white font-bold rounded-lg hover:bg-slate-900 active:scale-[0.98] transition-all duration-200 uppercase tracking-wider text-sm">
                            Ver Precios Transparentes
                        </Link>
                    </div>

                    {/* Trust list */}
                    <div className="pt-12 flex flex-wrap justify-center gap-6 text-slate-500 text-sm font-semibold">
                        <span className="flex items-center gap-2">
                            <CheckCircle2 className="w-4.5 h-4.5 text-[#C9AD6A]" /> Registro en 1 Clic
                        </span>
                        <span className="flex items-center gap-2">
                            <CheckCircle2 className="w-4.5 h-4.5 text-[#C9AD6A]" /> Sin Tarjeta Obligatoria
                        </span>
                        <span className="flex items-center gap-2">
                            <CheckCircle2 className="w-4.5 h-4.5 text-[#C9AD6A]" /> Descargas PDF Ilimitadas en Previsualización
                        </span>
                    </div>
                </div>
            </main>

            {/* Bento Grid Features */}
            <section id="features" className="py-24 bg-slate-950/60 border-y border-white/5 relative z-10">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
                        <h2 className="text-3xl md:text-4xl font-extrabold text-white font-headline">
                            Ingeniería aplicada a tu carrera
                        </h2>
                        <p className="text-slate-400">
                            Olvídate del formato en Word. Diseñamos un motor visual que estructura tu experiencia de forma impecable y la mantiene segura.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Bento Card 1: Visual Polymorphism */}
                        <div className="md:col-span-2 group relative overflow-hidden bg-gradient-to-b from-slate-900 to-slate-950 border border-white/5 hover:border-[#C9AD6A]/30 rounded-2xl p-8 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(201,173,106,0.05)]">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-[#C9AD6A]/5 blur-[60px] rounded-full pointer-events-none"></div>
                            
                            <div className="flex flex-col h-full justify-between">
                                <div className="space-y-4">
                                    <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-white/10 flex items-center justify-center text-[#C9AD6A] group-hover:scale-110 transition-transform duration-300">
                                        <Layers className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-bold text-white tracking-tight">
                                            Polimorfismo Visual
                                        </h3>
                                        <p className="text-slate-400 leading-relaxed font-light">
                                            Un único conjunto de datos estructurados, múltiples identidades visuales. Cambia de estilo al instante sin tener que reescribir tu perfil.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-8 grid grid-cols-3 gap-3">
                                    <div className="p-3 bg-slate-900/80 rounded-lg border border-white/5 text-center">
                                        <span className="block text-xs font-bold text-slate-500 uppercase">01 / ELEGANT</span>
                                        <span className="text-sm font-semibold text-white">Original Navy</span>
                                    </div>
                                    <div className="p-3 bg-slate-900/80 rounded-lg border border-white/5 text-center">
                                        <span className="block text-xs font-bold text-slate-500 uppercase">02 / ATS SERIF</span>
                                        <span className="text-sm font-semibold text-white">Harvard Standard</span>
                                    </div>
                                    <div className="p-3 bg-slate-900/80 rounded-lg border border-white/5 text-center">
                                        <span className="block text-xs font-bold text-slate-500 uppercase">03 / MODERN</span>
                                        <span className="text-sm font-semibold text-white">Tech-FAANG</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Bento Card 2: Autosave */}
                        <div className="group relative overflow-hidden bg-gradient-to-b from-slate-900 to-slate-950 border border-white/5 hover:border-blue-500/30 rounded-2xl p-8 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(59,130,246,0.05)]">
                            <div className="absolute top-0 right-0 w-36 h-36 bg-blue-500/5 blur-[50px] rounded-full pointer-events-none"></div>
                            
                            <div className="flex flex-col h-full justify-between">
                                <div className="space-y-4">
                                    <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-white/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform duration-300">
                                        <Zap className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-bold text-white tracking-tight">
                                            Autoguardado Pasivo
                                        </h3>
                                        <p className="text-slate-400 leading-relaxed font-light">
                                            Sincronización en la nube en tiempo real. Escribe con total tranquilidad; nuestro motor guarda cada palabra automáticamente y de forma silenciosa.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-8 flex items-center gap-2 text-xs font-semibold text-blue-400/80">
                                    <span className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse"></span>
                                    Conexión Segura e Idempotente
                                </div>
                            </div>
                        </div>

                        {/* Bento Card 3: ATS Ready */}
                        <div className="group relative overflow-hidden bg-gradient-to-b from-slate-900 to-slate-950 border border-white/5 hover:border-emerald-500/30 rounded-2xl p-8 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(16,185,129,0.05)]">
                            <div className="absolute top-0 right-0 w-36 h-36 bg-emerald-500/5 blur-[50px] rounded-full pointer-events-none"></div>
                            
                            <div className="flex flex-col h-full justify-between">
                                <div className="space-y-4">
                                    <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-white/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform duration-300">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-bold text-white tracking-tight">
                                            Compatibilidad ATS
                                        </h3>
                                        <p className="text-slate-400 leading-relaxed font-light">
                                            Estructura semántica pura sin tablas anidadas ni elementos visuales invisibles. El 100% de los datos se exportan legibles para filtros de reclutamiento.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-8 flex items-center gap-2 text-xs font-semibold text-emerald-400/80">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    Certificado 0% Errores de Parser
                                </div>
                            </div>
                        </div>

                        {/* Bento Card 4: High Fidelity PDF */}
                        <div className="md:col-span-2 group relative overflow-hidden bg-gradient-to-b from-slate-900 to-slate-950 border border-white/5 hover:border-[#ffe399]/30 rounded-2xl p-8 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(255,227,153,0.05)]">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-200/5 blur-[60px] rounded-full pointer-events-none"></div>
                            
                            <div className="flex flex-col h-full justify-between">
                                <div className="space-y-4">
                                    <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-white/10 flex items-center justify-center text-amber-200 group-hover:scale-110 transition-transform duration-300">
                                        <FileDown className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-bold text-white tracking-tight">
                                            Exportación Multi-página Perfecta
                                        </h3>
                                        <p className="text-slate-400 leading-relaxed font-light">
                                            Convertimos tu CV a un archivo PDF sin distorsiones ni cortes de texto extraños. Cada hoja conserva el espaciado exacto y la tipografía seleccionada para su visualización.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-8 flex flex-wrap gap-4 text-sm text-slate-400 font-semibold">
                                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#C9AD6A]" /> Fuentes Vectoriales</span>
                                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#C9AD6A]" /> Aprobado para Impresión</span>
                                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#C9AD6A]" /> Sin Marcas de Agua</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section (CRO-Optimized) */}
            <section id="pricing" className="py-24 bg-slate-950 relative z-10">
                <div className="max-w-5xl mx-auto px-6 text-center space-y-16">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-[#C9AD6A]/20 rounded-full mx-auto">
                            <span className="text-xs font-bold text-[#C9AD6A] uppercase tracking-wider">
                                Precios Transparentes y Justos
                            </span>
                        </div>
                        <h2 className="text-3xl md:text-5xl font-black text-white font-headline tracking-tight">
                            Sin suscripciones sorpresa
                        </h2>
                        <p className="text-slate-400 text-lg max-w-xl mx-auto font-light">
                            Odiamos las membresías mensuales automáticas. Paga solo cuando necesites descargar. Previsualiza y edita gratis para siempre.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
                        {/* Build Free Card */}
                        <div className="bg-slate-900/50 border border-white/5 rounded-2xl p-8 flex flex-col justify-between text-left relative overflow-hidden transition-all duration-300 hover:border-slate-800">
                            <div>
                                <h3 className="text-xl font-bold text-white mb-2">Diseño y Edición</h3>
                                <p className="text-slate-400 text-sm mb-6">
                                    Crea tu perfil, prueba todas las plantillas y guarda tu información en la nube sin costo alguno.
                                </p>
                                <div className="mb-8">
                                    <span className="text-5xl font-black text-white">$0</span>
                                    <span className="text-slate-500 font-bold ml-2">MXN</span>
                                </div>
                                <ul className="space-y-4 mb-8 text-sm">
                                    <li className="flex items-center gap-3 text-slate-300">
                                        <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0"/> 
                                        Acceso completo al Editor en Vivo
                                    </li>
                                    <li className="flex items-center gap-3 text-slate-300">
                                        <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0"/> 
                                        Uso de plantillas Original, Harvard y FAANG
                                    </li>
                                    <li className="flex items-center gap-3 text-slate-300">
                                        <CheckCircle2 className="w-5 h-5 text-slate-500 shrink-0"/> 
                                        Autoguardado en la nube ilimitado
                                    </li>
                                </ul>
                            </div>
                            <Link href="/auth" className="block w-full text-center px-6 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg transition-colors duration-200">
                                Comenzar a Escribir
                            </Link>
                        </div>

                        {/* Starter Pack Card */}
                        <div className="bg-slate-900 border-2 border-[#C9AD6A] rounded-2xl p-8 flex flex-col justify-between text-left relative overflow-hidden shadow-[0_20px_50px_rgba(201,173,106,0.08)] transition-all duration-300 hover:shadow-[0_20px_60px_rgba(201,173,106,0.15)]">
                            <div className="absolute top-0 right-8 transform -translate-y-1/2">
                                <span className="bg-[#C9AD6A] text-slate-950 text-xs font-black uppercase tracking-wider px-4 py-1.5 rounded-full shadow-md">
                                    Acceso Inicial
                                </span>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white mb-2">Exportación en Alta Resolución</h3>
                                <p className="text-slate-400 text-sm mb-6">
                                    Exporta tu CV en formato PDF listo para enviar a vacantes con la máxima calidad vectorial.
                                </p>
                                <div className="mb-8">
                                    <span className="text-5xl font-black text-white">$50</span>
                                    <span className="text-[#C9AD6A] font-bold ml-2">MXN</span>
                                </div>
                                <ul className="space-y-4 mb-8 text-sm">
                                    <li className="flex items-center gap-3 text-slate-200">
                                        <CheckCircle2 className="w-5 h-5 text-[#C9AD6A] shrink-0"/> 
                                        <strong className="text-white">10 descargas</strong> completas en PDF
                                    </li>
                                    <li className="flex items-center gap-3 text-slate-200">
                                        <CheckCircle2 className="w-5 h-5 text-[#C9AD6A] shrink-0"/> 
                                        Ideal para múltiples postulaciones e iteraciones
                                    </li>
                                    <li className="flex items-center gap-3 text-slate-200">
                                        <CheckCircle2 className="w-5 h-5 text-[#C9AD6A] shrink-0"/> 
                                        Certificado de legibilidad ATS
                                    </li>
                                    <li className="flex items-center gap-3 text-slate-200">
                                        <CheckCircle2 className="w-5 h-5 text-[#C9AD6A] shrink-0"/> 
                                        Créditos válidos sin fecha de vencimiento
                                    </li>
                                </ul>
                            </div>
                            <div>
                                <Link href="/auth" className="block w-full text-center px-6 py-4 bg-gradient-to-r from-[#C9AD6A] to-[#ffe399] text-slate-950 font-black rounded-lg hover:opacity-95 transition-all duration-200 uppercase tracking-wider text-sm shadow-[0_4px_20px_rgba(201,173,106,0.2)]">
                                    Obtener 10 Descargas
                                </Link>
                                
                                {/* Refill small text */}
                                <p className="text-xs text-center text-slate-500 mt-3">
                                    ¿Se te acabaron? Recarga 1 descarga por solo <strong className="text-slate-400">$10 MXN</strong>.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Payment trust indicators */}
                    <div className="pt-8 flex flex-col sm:flex-row gap-6 items-center justify-center border-t border-white/5 max-w-xl mx-auto">
                        <div className="flex items-center gap-2 text-slate-400 text-sm font-semibold">
                            <ShieldCheck className="w-5 h-5 text-emerald-400" />
                            Pago 100% Seguro Procesado por:
                        </div>
                        <div className="flex items-center gap-4 text-xs font-bold text-slate-400 bg-white/5 px-4 py-2 rounded-lg border border-white/10">
                            <span className="tracking-wider uppercase text-sky-400">Stripe</span>
                            <span className="text-slate-600">|</span>
                            <span className="tracking-wide text-blue-500">Mercado Pago</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Roadmap Section */}
            <section id="roadmap" className="py-24 bg-slate-950/60 border-t border-white/5 relative z-10">
                <div className="max-w-5xl mx-auto px-6">
                    <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
                        <h2 className="text-3xl md:text-4xl font-extrabold text-white font-headline">
                            El Futuro de la Búsqueda Laboral
                        </h2>
                        <p className="text-slate-400">
                            Estamos creando herramientas integradas para automatizar y mejorar cada fase de tu postulación profesional.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {/* Roadmap Card 1: AI */}
                        <div className="bg-slate-900/40 border border-white/5 rounded-xl p-6 relative overflow-hidden opacity-80 group hover:opacity-100 transition-opacity">
                            <div className="absolute top-4 right-4 bg-slate-800 text-slate-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                Próximamente
                            </div>
                            <div className="w-10 h-10 rounded-lg bg-slate-800/80 border border-white/10 flex items-center justify-center text-[#C9AD6A] mb-4">
                                <Cpu className="w-5 h-5" />
                            </div>
                            <h4 className="text-lg font-bold text-white mb-2">Análisis de CV con IA</h4>
                            <p className="text-slate-400 text-sm leading-relaxed">
                                Compara tu currículum contra vacantes reales. Te indicaremos las palabras clave faltantes y el puntaje estimado de compatibilidad ATS antes de aplicar.
                            </p>
                        </div>

                        {/* Roadmap Card 2: LinkedIn */}
                        <div className="bg-slate-900/40 border border-white/5 rounded-xl p-6 relative overflow-hidden opacity-80 group hover:opacity-100 transition-opacity">
                            <div className="absolute top-4 right-4 bg-slate-800 text-slate-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                Próximamente
                            </div>
                            <div className="w-10 h-10 rounded-lg bg-slate-800/80 border border-white/10 flex items-center justify-center text-blue-400 mb-4">
                                <svg className="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                                    <rect x="2" y="9" width="4" height="12" />
                                    <circle cx="4" cy="4" r="2" />
                                </svg>
                            </div>
                            <h4 className="text-lg font-bold text-white mb-2">Importación desde LinkedIn</h4>
                            <p className="text-slate-400 text-sm leading-relaxed">
                                Importa tu información laboral, académica y de proyectos desde tu perfil de LinkedIn en un clic. Evita copiar y pegar de forma manual.
                            </p>
                        </div>

                        {/* Roadmap Card 3: Cover Letters */}
                        <div className="bg-slate-900/40 border border-white/5 rounded-xl p-6 relative overflow-hidden opacity-80 group hover:opacity-100 transition-opacity">
                            <div className="absolute top-4 right-4 bg-slate-800 text-slate-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                Próximamente
                            </div>
                            <div className="w-10 h-10 rounded-lg bg-slate-800/80 border border-white/10 flex items-center justify-center text-emerald-400 mb-4">
                                <FileText className="w-5 h-5" />
                            </div>
                            <h4 className="text-lg font-bold text-white mb-2">Cartas de Presentación</h4>
                            <p className="text-slate-400 text-sm leading-relaxed">
                                Redacta cartas de presentación personalizadas y contextualizadas para cada oferta laboral basándote en tu experiencia profesional redactada.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Interactive FAQs */}
            <section id="faq" className="py-24 bg-slate-950 relative z-10 border-t border-white/5">
                <div className="max-w-4xl mx-auto px-6">
                    <div className="text-center mb-16 space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full mx-auto">
                            <HelpCircle className="w-4 h-4 text-indigo-400" />
                            <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                                Preguntas Frecuentes
                            </span>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-extrabold text-white font-headline">
                            Todo lo que necesitas saber
                        </h2>
                    </div>

                    <div className="space-y-4">
                        {faqs.map((faq, index) => {
                            const isOpen = faqOpen[index];
                            return (
                                <div 
                                    key={index}
                                    className="bg-slate-900/40 border border-white/5 rounded-xl overflow-hidden transition-all duration-200"
                                >
                                    <button
                                        onClick={() => toggleFaq(index)}
                                        className="w-full flex justify-between items-center px-6 py-5 text-left text-white font-bold hover:bg-slate-900/60 transition-colors"
                                    >
                                        <span>{faq.question}</span>
                                        {isOpen ? (
                                            <ChevronUp className="w-5 h-5 text-[#C9AD6A]" />
                                        ) : (
                                            <ChevronDown className="w-5 h-5 text-slate-500" />
                                        )}
                                    </button>
                                    
                                    {isOpen && (
                                        <div className="px-6 pb-5 pt-1 text-slate-400 text-sm leading-relaxed border-t border-white/5">
                                            {faq.answer}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Legal / Trust Footer */}
            <footer className="w-full py-16 border-t border-white/5 bg-slate-950 relative z-10">
                <div className="px-6 md:px-8 w-full max-w-7xl mx-auto space-y-12">
                    <div className="grid md:grid-cols-4 gap-8">
                        {/* Column 1: Brand & Desc */}
                        <div className="space-y-4 md:col-span-2">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#C9AD6A] to-[#ffe399] flex items-center justify-center">
                                    <FileText className="w-4.5 h-4.5 text-slate-950" strokeWidth={2.5} />
                                </div>
                                <span className="text-lg font-manrope font-extrabold text-white">
                                    CV <span className="text-[#C9AD6A]">Generator V2</span>
                                </span>
                            </div>
                            <p className="text-slate-500 text-sm leading-relaxed max-w-sm font-light">
                                La plataforma definitiva para estructurar tu narrativa profesional y superar cualquier filtro de reclutamiento robotizado (ATS).
                            </p>
                        </div>

                        {/* Column 2: Links */}
                        <div className="space-y-4">
                            <h5 className="text-white font-bold text-sm uppercase tracking-wider">Enlaces Útiles</h5>
                            <ul className="space-y-2 text-sm text-slate-400">
                                <li>
                                    <Link href="#features" className="hover:text-[#C9AD6A] transition-colors">Características</Link>
                                </li>
                                <li>
                                    <Link href="#pricing" className="hover:text-[#C9AD6A] transition-colors">Planes de Precios</Link>
                                </li>
                                <li>
                                    <Link href="#faq" className="hover:text-[#C9AD6A] transition-colors">Preguntas Frecuentes</Link>
                                </li>
                            </ul>
                        </div>

                        {/* Column 3: Legal & Trust */}
                        <div className="space-y-4">
                            <h5 className="text-white font-bold text-sm uppercase tracking-wider">Soporte y Legal</h5>
                            <ul className="space-y-2 text-sm text-slate-400">
                                <li>
                                    <Link href="/legal/terms" className="hover:text-[#C9AD6A] transition-colors">Términos y Condiciones</Link>
                                </li>
                                <li>
                                    <Link href="/legal/privacy" className="hover:text-[#C9AD6A] transition-colors">Aviso de Privacidad</Link>
                                </li>
                                <li>
                                    <Link href="/legal/terms#refund-policy" className="hover:text-[#C9AD6A] transition-colors">Política de Reembolsos</Link>
                                </li>
                                <li className="text-xs text-slate-500 flex items-center gap-1.5 mt-2">
                                    <Lock className="w-3.5 h-3.5" />
                                    soporte@gcv.com
                                </li>
                            </ul>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/5 gap-4">
                        <p className="text-xs text-slate-500 text-center md:text-left">
                            © 2026 CV Generator V2. Todos los derechos reservados. Desarrollado con tecnología de grado empresarial para optimización de conversión.
                        </p>
                        
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                            <ShieldCheck className="w-4 h-4 text-[#C9AD6A]" />
                            Conexión SSL Encriptada
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
