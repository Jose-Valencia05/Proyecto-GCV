"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { readApiJson } from "@/lib/api-response";
import { backendFetch } from "@/lib/session-http";
import { useAuthStore, type AuthSession } from "@/store/useAuthStore";

export function ChangePasswordForm({ sessionKey }: { sessionKey: string }) {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const { toast } = useToast();

    async function changePassword(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const newPassword = String(fields.get("newPassword") ?? "");
        if (newPassword !== fields.get("repeatPassword")) {
            setError("Las contraseñas nuevas no coinciden.");
            return;
        }
        setBusy(true);
        setError("");
        try {
            const response = await backendFetch("/api/auth/password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ currentPassword: fields.get("currentPassword"), newPassword }),
            }, sessionKey);
            const auth = useAuthStore.getState();
            if (response.status === 401) auth.forgetSession(sessionKey);
            const session = await readApiJson<AuthSession>(response, "No se pudo cambiar la contraseña.");
            if (auth.sessionKey === sessionKey) auth.login(session);
            setOpen(false);
            toast({ title: "Contraseña actualizada" });
        } catch (error) {
            setError(error instanceof Error ? error.message : "No se pudo cambiar la contraseña.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="space-y-3">
            <Button type="button" variant="outline" aria-expanded={open} onClick={() => setOpen(!open)}>Cambiar contraseña</Button>
            {open && (
                <form method="post" onSubmit={changePassword} className="grid gap-3 rounded-lg border border-border p-3">
                    <label className="grid gap-1 text-sm">Contraseña actual
                        <input type="password" autoComplete="current-password" name="currentPassword" required className="rounded-md border border-input bg-surface p-2" />
                    </label>
                    <label className="grid gap-1 text-sm">Contraseña nueva
                        <input type="password" autoComplete="new-password" name="newPassword" minLength={12} required className="rounded-md border border-input bg-surface p-2" />
                    </label>
                    <label className="grid gap-1 text-sm">Confirma la contraseña nueva
                        <input type="password" autoComplete="new-password" name="repeatPassword" minLength={12} required className="rounded-md border border-input bg-surface p-2" />
                    </label>
                    {error && <p role="alert" className="text-sm text-error">{error}</p>}
                    <Button type="submit" disabled={busy}>{busy ? "Actualizando…" : "Actualizar contraseña"}</Button>
                </form>
            )}
        </div>
    );
}
