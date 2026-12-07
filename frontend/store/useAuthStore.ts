import { create } from "zustand";
import { API_URL } from "@/lib/config";
import { readApiJson } from "@/lib/api-response";

export interface AuthUser {
    id: number;
    email: string;
    fullName: string;
    downloadCredits: number;
    avatarUrl?: string;
}

interface AuthState {
    token: string | null;
    user: AuthUser | null;
    isAuthenticated: boolean;
    login: (token: string, user: AuthUser) => void;
    logout: () => void;
    initialize: () => void;
    updateCredits: (credits: number) => void;
    fetchProfile: (token: string) => Promise<void>;
    buyStarterPack: () => Promise<void>;
    buyRefill: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    token: null,
    user: null,
    isAuthenticated: false,

    login: (token: string, user: AuthUser) => {
        localStorage.setItem("cv_auth_token", token);
        localStorage.setItem("cv_auth_user", JSON.stringify(user));
        set({ token, user, isAuthenticated: true });
    },

    logout: () => {
        localStorage.removeItem("cv_auth_token");
        localStorage.removeItem("cv_auth_user");
        localStorage.removeItem("cv-storage");
        set({ token: null, user: null, isAuthenticated: false });
    },

    initialize: () => {
        const token = typeof window !== "undefined" ? localStorage.getItem("cv_auth_token") : null;
        const userStr = typeof window !== "undefined" ? localStorage.getItem("cv_auth_user") : null;
        
        if (token && userStr) {
            try {
                const user = JSON.parse(userStr);
                set({ token, user, isAuthenticated: true });
            } catch {
                localStorage.removeItem("cv_auth_token");
                localStorage.removeItem("cv_auth_user");
            }
        }
    },

    updateCredits: (credits: number) => {
        set((state) => {
            if (!state.user) return state;
            const updatedUser = { ...state.user, downloadCredits: credits };
            localStorage.setItem("cv_auth_user", JSON.stringify(updatedUser));
            return { user: updatedUser };
        });
    },

    fetchProfile: async (token: string) => {
        try {
            const res = await fetch(`${API_URL}/api/auth/me`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            if (res.ok) {
                const data = await readApiJson<{ user: AuthUser }>(res, "No se pudo leer tu cuenta.");
                const user = data.user;
                localStorage.setItem("cv_auth_token", token);
                localStorage.setItem("cv_auth_user", JSON.stringify(user));
                set({ token, user, isAuthenticated: true });
            }
        } catch (e) {
            console.error("Failed to fetch profile", e);
        }
    },

    buyStarterPack: async () => {
        const { token, updateCredits } = get();
        if (!token) throw new Error("Not authenticated");
        
        const res = await fetch(`${API_URL}/api/wallet/purchase/starter-pack`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        
        const data = await readApiJson<{ downloadCredits: number }>(res, "No se pudo obtener el paquete inicial.");
        updateCredits(data.downloadCredits);
    },

    buyRefill: async () => {
        const { token, updateCredits } = get();
        if (!token) throw new Error("Not authenticated");
        
        const res = await fetch(`${API_URL}/api/wallet/purchase/refill`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        
        const data = await readApiJson<{ downloadCredits: number }>(res, "No se pudo recargar el saldo.");
        updateCredits(data.downloadCredits);
    }
}));
