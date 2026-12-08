import { create } from "zustand";
import { backendFetch } from "@/lib/session-http";
import { readApiJson } from "@/lib/api-response";

export interface AuthUser {
    id: number;
    email: string;
    fullName: string;
    downloadCredits: number;
    avatarUrl?: string;
    hasPassword?: boolean;
}

export interface AuthSession {
    sessionKey: string;
    user: AuthUser;
}

interface AuthState {
    sessionKey: string | null;
    user: AuthUser | null;
    login: (session: AuthSession) => void;
    logout: () => Promise<void>;
    forgetSession: (expectedKey: string) => void;
    initialize: () => Promise<void>;
    updateCredits: (credits: number) => void;
    buyStarterPack: () => Promise<void>;
    buyRefill: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => {
    async function purchase(packageName: "starter-pack" | "refill") {
        const { sessionKey } = get();
        if (!sessionKey) throw new Error("Inicia sesión para continuar.");
        const response = await backendFetch("/api/wallet/purchase/" + packageName, { method: "POST" }, sessionKey);
        const data = await readApiJson<{ downloadCredits: number }>(response, "No se pudo completar la compra.");
        if (get().sessionKey === sessionKey) get().updateCredits(data.downloadCredits);
    }

    return {
        sessionKey: null,
        user: null,
        login: ({ sessionKey, user }) => set({ sessionKey, user }),
        forgetSession: (expectedKey) => {
            if (get().sessionKey === expectedKey) set({ sessionKey: null, user: null });
        },
        logout: async () => {
            const { sessionKey } = get();
            if (!sessionKey) return;
            const response = await backendFetch("/api/auth/logout", { method: "POST" }, sessionKey);
            if (!response.ok && response.status !== 401) throw new Error("No se pudo cerrar sesión.");
            if (get().sessionKey === sessionKey) {
                get().forgetSession(sessionKey);
                localStorage.removeItem("cv-storage");
            }
        },
        initialize: async () => {
            const previousKey = get().sessionKey;
            const response = await backendFetch("/api/auth/me");
            if (get().sessionKey !== previousKey) return;
            if (response.status === 401 || response.status === 404) {
                set({ sessionKey: null, user: null });
                return;
            }
            const session = await readApiJson<AuthSession>(response, "No se pudo verificar tu sesión.");
            if (get().sessionKey === previousKey) get().login(session);
        },
        updateCredits: (credits) => set((state) => state.user
            ? { user: { ...state.user, downloadCredits: credits } } : state),
        buyStarterPack: () => purchase("starter-pack"),
        buyRefill: () => purchase("refill"),
    };
});
