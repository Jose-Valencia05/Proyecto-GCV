"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuthStore } from "@/store/useAuthStore";
import { API_URL } from "@/lib/config";

export default function AuthPage() {
    const router = useRouter();
    const loginStore = useAuthStore((state) => state.login);
    
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [fullName, setFullName] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
        const payload = isLogin 
            ? { email, password } 
            : { email, password, fullName };

        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (response.ok) {
                // Success! Store token and redirect
                if (data.token && data.user) {
                    loginStore(data.token, data.user);
                }
                router.push("/generator");
            } else {
                setError(data.message || data.error || "An error occurred");
            }
        } catch (err) {
            console.error("Auth error:", err);
            setError("Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen pt-24 pb-12 px-6 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Aesthetic Background Elements */}
            <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-[-5%] left-[-5%] w-[400px] h-[400px] bg-surface-bright/20 blur-[100px] rounded-full pointer-events-none"></div>

            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-[#001039] shadow-[0_20px_40px_rgba(0,0,0,0.4)]">
                <div className="flex justify-between items-center px-8 py-4 w-full max-w-7xl mx-auto">
                    <div className="text-xl font-manrope font-bold text-[#C9AD6A]">CV_Generator_V2</div>
                    <div className="hidden md:flex gap-8 items-center">
                        <a className="text-[#dbe1ff]/70 font-inter text-sm hover:text-[#C9AD6A] transition-colors duration-300" href="#">Back to Website</a>
                    </div>
                </div>
            </header>

            <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center z-10">
                {/* Left Side: Editorial Authority / Branding */}
                <div className="lg:col-span-6 space-y-8">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-container-highest rounded-full">
                        <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified_user</span>
                        <span className="text-xs font-bold font-display uppercase tracking-widest text-primary">Premium Experience</span>
                    </div>
                    <h1 className="font-headline font-extrabold text-5xl md:text-6xl text-on-surface leading-tight tracking-tight">
                        Craft your <span className="text-primary">Professional</span> narrative.
                    </h1>
                    <p className="text-on-surface-variant text-lg max-w-md font-body leading-relaxed">
                        Access our high-precision resume engines and bespoke concierge templates. Join the elite network of career innovators.
                    </p>

                    <div className="grid grid-cols-2 gap-6 pt-4">
                        <div className="p-6 bg-surface-container-low amber-glow-card">
                            <div className="text-primary font-bold text-2xl font-headline">50+</div>
                            <div className="text-on-surface-variant text-sm font-label uppercase tracking-wider mt-1">Global Templates</div>
                        </div>
                        <div className="p-6 bg-surface-container-low">
                            <div className="text-primary font-bold text-2xl font-headline">AI</div>
                            <div className="text-on-surface-variant text-sm font-label uppercase tracking-wider mt-1">Precision Analysis</div>
                        </div>
                    </div>
                </div>

                {/* Right Side: The Auth Component */}
                <div className="lg:col-span-6 flex justify-center lg:justify-end">
                    <div className="w-full max-w-md glass-panel p-1 rounded-xl shadow-[0_20px_40px_rgba(0,0,0,0.4)]">
                        <div className="bg-surface-container rounded-lg p-8">
                            
                            {/* Tabs Header */}
                            <div className="flex p-1 bg-surface-container-lowest rounded-md mb-8">
                                <button 
                                    onClick={() => { setIsLogin(true); setError(null); }}
                                    className={`flex-1 py-2 text-sm font-bold font-display rounded-md shadow-sm transition-all duration-300 ${isLogin ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
                                >
                                    Login
                                </button>
                                <button 
                                    onClick={() => { setIsLogin(false); setError(null); }}
                                    className={`flex-1 py-2 text-sm font-bold font-display rounded-md shadow-sm transition-all duration-300 ${!isLogin ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
                                >
                                    Register
                                </button>
                            </div>

                            {error && (
                                <div className="mb-6 p-3 rounded-md bg-error-container text-on-error-container text-sm font-body">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                {/* Login Form Content */}
                                {isLogin ? (
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium font-label text-on-surface-variant uppercase tracking-wider">Email Address</label>
                                            <div className="relative">
                                                <input 
                                                    type="email" 
                                                    required
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className="w-full bg-surface-container-highest border-none rounded-md px-4 py-3 text-on-surface focus:ring-1 focus:ring-primary placeholder:text-on-surface-variant/30 transition-all font-body" 
                                                    placeholder="name@concierge.com" 
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center">
                                                <label className="block text-sm font-medium font-label text-on-surface-variant uppercase tracking-wider">Password</label>
                                                <a href="#" className="text-xs font-label text-primary hover:underline">Forgot?</a>
                                            </div>
                                            <input 
                                                type="password" 
                                                required
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                className="w-full bg-surface-container-highest border-none rounded-md px-4 py-3 text-on-surface focus:ring-1 focus:ring-primary placeholder:text-on-surface-variant/30 transition-all font-body" 
                                                placeholder="••••••••" 
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    /* Register Form Content */
                                    <div className="space-y-6">
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium font-label text-on-surface-variant uppercase tracking-wider">Full Name</label>
                                            <input 
                                                type="text" 
                                                required
                                                value={fullName}
                                                onChange={(e) => setFullName(e.target.value)}
                                                className="w-full bg-surface-container-highest border-none rounded-md px-4 py-3 text-on-surface focus:ring-1 focus:ring-primary placeholder:text-on-surface-variant/30 transition-all font-body" 
                                                placeholder="Julian Sterling" 
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium font-label text-on-surface-variant uppercase tracking-wider">Email Address</label>
                                            <input 
                                                type="email" 
                                                required
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="w-full bg-surface-container-highest border-none rounded-md px-4 py-3 text-on-surface focus:ring-1 focus:ring-primary placeholder:text-on-surface-variant/30 transition-all font-body" 
                                                placeholder="name@concierge.com" 
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium font-label text-on-surface-variant uppercase tracking-wider">Password</label>
                                            <input 
                                                type="password" 
                                                required
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                className="w-full bg-surface-container-highest border-none rounded-md px-4 py-3 text-on-surface focus:ring-1 focus:ring-primary placeholder:text-on-surface-variant/30 transition-all font-body" 
                                                placeholder="••••••••" 
                                            />
                                        </div>
                                    </div>
                                )}

                                <button 
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-4 bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold font-display rounded-md shadow-lg active:scale-[0.98] transition-all duration-300 mt-8 uppercase tracking-widest text-sm disabled:opacity-70"
                                >
                                    {loading ? "Processing..." : (isLogin ? "Enter Workspace" : "Create Account")}
                                </button>
                            </form>

                            {/* Social Auth / Alternative */}
                            <div className="mt-10 relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-on-surface-variant/10"></div>
                                </div>
                                <div className="relative flex justify-center text-xs uppercase tracking-widest font-label">
                                    <span className="bg-surface-container px-4 text-on-surface-variant">Or continue with</span>
                                </div>
                            </div>

                            <div className="mt-6 flex gap-4">
                                <a href={`${API_URL}/oauth2/authorization/google`} className="flex-1 flex items-center justify-center gap-2 py-3 bg-surface-container-low hover:bg-surface-container-highest transition-colors rounded-md group">
                                    <svg viewBox="0 0 24 24" className="w-4 h-4 grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                                    </svg>
                                    <span className="text-xs font-bold text-on-surface-variant font-label">GOOGLE</span>
                                </a>
                                <a href={`${API_URL}/oauth2/authorization/github`} className="flex-1 flex items-center justify-center gap-2 py-3 bg-surface-container-low hover:bg-surface-container-highest transition-colors rounded-md group">
                                    <span className="material-symbols-outlined text-sm text-on-surface-variant" style={{ fontVariationSettings: "'FILL' 1" }}>terminal</span>
                                    <span className="text-xs font-bold text-on-surface-variant font-label">GITHUB</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <footer className="w-full py-12 border-t border-[#dbe1ff]/10 mt-24 relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-center px-8 w-full max-w-7xl mx-auto gap-8">
                    <div className="space-y-4 text-center md:text-left">
                        <div className="font-manrope font-bold text-[#C9AD6A]">CV_Generator_V2</div>
                        <p className="font-inter text-sm text-[#dbe1ff]/50">© 2026 CV_Generator_V2. The Midnight Concierge Experience.</p>
                    </div>
                    <div className="flex gap-8">
                        <a className="font-inter text-sm text-[#dbe1ff]/50 hover:text-[#C9AD6A] opacity-80 hover:opacity-100 transition-opacity" href="#">Privacy Policy</a>
                        <a className="font-inter text-sm text-[#dbe1ff]/50 hover:text-[#C9AD6A] opacity-80 hover:opacity-100 transition-opacity" href="#">Terms of Service</a>
                        <a className="font-inter text-sm text-[#dbe1ff]/50 hover:text-[#C9AD6A] opacity-80 hover:opacity-100 transition-opacity" href="#">Contact Support</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
