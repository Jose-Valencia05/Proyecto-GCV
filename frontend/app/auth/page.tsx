"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDownRight, ArrowLeft, ArrowRight } from "lucide-react";
import { GcvBrand } from "@/components/GcvBrand";
import { useAuthStore, type AuthSession } from "@/store/useAuthStore";
import { backendFetch } from "@/lib/session-http";
import { readApiJson } from "@/lib/api-response";
import { supportRequest } from "@/lib/support-contact";

const googleLoginEnabled = process.env.NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED === "true";
const githubLoginEnabled = process.env.NEXT_PUBLIC_GITHUB_LOGIN_ENABLED === "true";
const fieldClass = "w-full rounded-lg border border-input bg-surface-container px-3.5 py-3 text-base text-on-surface placeholder:text-on-surface-variant/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function AuthPage({ searchParams }: { searchParams: Promise<{ mode?: string; oauth?: string }> }) {
    const query = use(searchParams);
    const registration = query.mode === "register";
    return <AuthForm key={registration ? "register" : "login"} defaultIsLogin={!registration} oauthFailed={query.oauth === "error"} />;
}

function AuthForm({ defaultIsLogin, oauthFailed }: { defaultIsLogin: boolean; oauthFailed: boolean }) {
    const router = useRouter();
    const loginStore = useAuthStore((state) => state.login);
    
    const [isLogin, setIsLogin] = useState(defaultIsLogin);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [acceptedPolicies, setAcceptedPolicies] = useState(false);
    const [error, setError] = useState<string | null>(oauthFailed ? "No se pudo completar el acceso con el proveedor." : null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (!isLogin && (!fullName.trim() || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(email.trim()))) {
            setError("Escribe tu nombre y un correo con un dominio válido.");
            return;
        }
        if (!isLogin && (!password.trim() || [...password].length < 12 || new TextEncoder().encode(password).length > 72)) {
            setError("La contraseña debe tener al menos 12 caracteres y no superar 72 bytes.");
            return;
        }
        setLoading(true);

        const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
        const payload = isLogin 
            ? { email: email.trim(), password }
            : { email: email.trim(), password, fullName: fullName.trim(), acceptedPolicies };

        try {
            const response = await backendFetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const message = isLogin ? "No se pudo iniciar sesión." : "No se pudo crear la cuenta.";
            const session = await readApiJson<AuthSession>(response, message);
            if (!session.sessionKey || !session.user) throw new Error(message);
            loginStore(session);
            router.push("/generator");
        } catch (err) {
            setError(err instanceof Error && !(err instanceof TypeError) ? err.message : "No se pudo conectar con el servidor.");
        } finally {
            setLoading(false);
        }
    };

    const heading = isLogin ? "Iniciar sesión" : "Crea tu cuenta";
    const providers = [
        { enabled: googleLoginEnabled, slug: "google", label: "Google" },
        { enabled: githubLoginEnabled, slug: "github", label: "GitHub" },
    ].filter(({ enabled }) => enabled);

    return (
        <div className="flex min-h-dvh flex-col bg-background">
            <header className="border-b border-border bg-surface">
                <div className="mx-auto flex min-h-[70px] max-w-6xl flex-wrap items-center justify-between gap-x-3 px-4 sm:px-8">
                    <GcvBrand />
                    <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-on-surface-variant hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                        <ArrowLeft size={16} aria-hidden="true" /> Volver al inicio
                    </Link>
                </div>
            </header>

            <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-4 py-8 sm:px-8 sm:py-12 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:py-16">
                <div className="gcv-blue-panel hidden min-h-[430px] flex-col justify-center rounded-2xl border border-surface-bright/60 p-10 lg:flex xl:p-12">
                    <p className="font-editorial text-[clamp(2.75rem,4.1vw,3.75rem)] font-normal leading-[0.99] tracking-tight">
                        Tu perfil,<br /> <em className="text-primary">en un solo lugar.</em>
                    </p>
                    <p className="mt-5 max-w-[33ch] text-[15px] leading-relaxed text-on-surface-variant">
                        Reutiliza tu perfil para adaptar el contenido de tu currículum a cada vacante.
                    </p>
                    <Link href="/#plantillas" className="mt-4 inline-flex min-h-11 w-fit items-center gap-2 rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                        Ver plantillas <ArrowDownRight size={16} aria-hidden="true" />
                    </Link>
                </div>

                <section aria-labelledby="auth-title" className="mx-auto w-full max-w-[450px] rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">
                    <div className="mb-7 grid grid-cols-2 gap-1 rounded-xl bg-surface-container-highest p-1" role="group" aria-label="Acceso a GCV">
                        <button type="button" aria-pressed={isLogin} onClick={() => { setIsLogin(true); setError(null); }}
                            className="min-h-11 rounded-lg px-2 text-sm font-semibold text-on-surface-variant hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary aria-pressed:bg-surface aria-pressed:text-primary aria-pressed:shadow-sm">
                            Iniciar sesión
                        </button>
                        <button type="button" aria-pressed={!isLogin} onClick={() => { setIsLogin(false); setError(null); }}
                            className="min-h-11 rounded-lg px-2 text-sm font-semibold text-on-surface-variant hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary aria-pressed:bg-surface aria-pressed:text-primary aria-pressed:shadow-sm">
                            Registrarme
                        </button>
                    </div>

                    <h1 id="auth-title" className="font-editorial text-4xl font-normal leading-tight tracking-tight sm:text-[42px]">{heading}</h1>
                    <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
                        {isLogin ? "Accede a tu perfil y sigue trabajando en tu currículum." : "Crea tu perfil y previsualiza tu CV gratis."}
                    </p>

                    {error && (
                        <p role="alert" className="mt-5 rounded-lg border border-error/20 bg-error-container p-3 text-sm text-on-error-container">{error}</p>
                    )}

                    <form method="post" className="mt-6 space-y-4" onSubmit={handleSubmit}>
                        {!isLogin && (
                            <div className="space-y-1.5">
                                <label htmlFor="auth-full-name" className="block text-sm font-semibold">Nombre completo</label>
                                <input id="auth-full-name" name="fullName" type="text" autoComplete="name" required maxLength={255}
                                    value={fullName} onChange={(event) => setFullName(event.target.value)} className={fieldClass} />
                            </div>
                        )}
                        <div className="space-y-1.5">
                            <label htmlFor="auth-email" className="block text-sm font-semibold">Correo electrónico</label>
                            <input id="auth-email" name="email" type="email" autoComplete="email" required maxLength={255}
                                placeholder="tu@correo.com" value={email} onChange={(event) => setEmail(event.target.value)} className={fieldClass} />
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="auth-password" className="block text-sm font-semibold">Contraseña</label>
                            <input id="auth-password" name="password" type="password" autoComplete={isLogin ? "current-password" : "new-password"} required
                                minLength={isLogin ? undefined : 12} aria-describedby={isLogin ? undefined : "auth-password-hint"}
                                value={password} onChange={(event) => setPassword(event.target.value)} className={fieldClass} />
                            {!isLogin && <p id="auth-password-hint" className="text-xs text-on-surface-variant">Usa al menos 12 caracteres.</p>}
                        </div>
                        {!isLogin && (
                            <label className="flex items-start gap-2.5 text-sm">
                                <input type="checkbox" name="acceptedPolicies" required checked={acceptedPolicies}
                                    onChange={(event) => setAcceptedPolicies(event.target.checked)} className="mt-1 accent-primary" />
                                <span>He leído el <Link className="underline" href="/legal/privacy" target="_blank">Aviso de privacidad</Link>
                                    {" y los "}<Link className="underline" href="/legal/terms" target="_blank">Términos y condiciones</Link>.</span>
                            </label>
                        )}

                        <button type="submit" disabled={loading} aria-busy={loading}
                            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-on-primary hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-70">
                            {loading ? "Procesando…" : isLogin ? "Entrar a mi perfil" : "Crear mi cuenta"}
                            <ArrowRight size={16} aria-hidden="true" />
                        </button>
                        {isLogin && <a className="inline-block text-sm font-semibold text-primary underline"
                            href={supportRequest("GCV · Solicitud de recuperación de cuenta",
                                "Hola, solicito ayuda para recuperar mi acceso a GCV.\n\nCorreo asociado a la cuenta: \n")}>
                            ¿Olvidaste tu contraseña? Solicita ayuda por correo
                        </a>}
                    </form>

                    {providers.length > 0 && (
                        <div className="mt-6 border-t border-border pt-4">
                            <p className="text-center text-sm text-on-surface-variant">O continúa con</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                                {providers.map(({ slug, label }) => (
                                    <a key={slug} href={"/api/backend/oauth2/authorization/" + slug}
                                        className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg border border-input px-3 text-sm font-semibold hover:bg-surface-container-highest focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                                        {label}
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </main>

            <footer className="border-t border-border">
                <nav aria-label="Información legal" className="mx-auto flex min-h-[60px] max-w-6xl flex-wrap items-center gap-x-5 px-4 text-xs text-on-surface-variant sm:justify-end sm:px-8">
                    <Link href="/legal/privacy" className="py-3 underline underline-offset-4 hover:text-primary">Aviso de privacidad</Link>
                    <Link href="/legal/terms" className="py-3 underline underline-offset-4 hover:text-primary">Términos de uso</Link>
                </nav>
            </footer>
        </div>
    );
}
