import React, { useState } from "react";
import { Lock } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button, Card, Field, Input } from "@/components/ui/primitives";
import { CadenceSession, signInOwner } from "@/lib/auth";
import { updateCadenceState } from "@/lib/store";
import { syncFromBooksGok } from "@/lib/booksSync";

export function LoginPage({ onSuccess }: { onSuccess: (session: CadenceSession) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const session = await signInOwner(email, password);
      updateCadenceState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          name: session.name.split(" ")[0] || prev.profile.name,
        },
        connections: {
          ...prev.connections,
          books: {
            baseUrl: "https://books.gokgok.in",
            token: session.token,
            email: session.email,
            userName: session.name,
            lastSyncedAt: prev.connections.books.lastSyncedAt,
          },
        },
      }));
      syncFromBooksGok("https://books.gokgok.in", session.token).catch(() => {});
      onSuccess(session);
    } catch (err: any) {
      setError(err?.message || "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-paper px-5 py-12 text-ink dark:bg-night dark:text-[#EDEBE6]">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center text-center">
          <Logo size={32} />
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
            <Lock className="h-3.5 w-3.5" /> Private Workspace
          </p>
        </div>

        <Card>
          <h1 className="text-lg font-semibold tracking-[-0.015em]">Sign in</h1>
          <p className="mt-1 text-xs text-ink-soft dark:text-white/55">
            Restricted to the owner account (`books.gokgok.in`).
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <Field label="Email">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </Field>
            <Field label="Password">
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            </Field>

            {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}

            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
