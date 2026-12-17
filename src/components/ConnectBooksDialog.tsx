import React, { useState } from "react";
import { RefreshCw, Unlink } from "lucide-react";
import { useCadenceStore } from "@/lib/store";
import { disconnectBooksGok, loginToBooksGok, syncFromBooksGok } from "@/lib/booksSync";
import { Badge, Button, Dialog, Field, Input, useToast } from "@/components/ui/primitives";

export function ConnectBooksDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state } = useCadenceStore();
  const toast = useToast();
  const conn = state.connections.books;
  const isConnected = Boolean(conn.token);

  const [baseUrl, setBaseUrl] = useState(conn.baseUrl || "https://books.gokgok.in");
  const [email, setEmail] = useState(conn.email || "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await loginToBooksGok(baseUrl, email, password);
      setPassword("");
      toast(`Connected to books.gokgok.in${res.userName ? ` as ${res.userName}` : ""}`);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Connection failed");
    } finally {
      setBusy(false);
    }
  };

  const handleSync = async () => {
    setError("");
    setBusy(true);
    try {
      const res = await syncFromBooksGok(conn.baseUrl, conn.token);
      toast(`Synced ${res.booksCount} books from books.gokgok.in`);
      onClose();
    } catch (err: any) {
      setError(err?.message || "Sync failed");
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = () => {
    disconnectBooksGok();
    toast("Disconnected from books.gokgok.in");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Connect books.gokgok.in"
      description="Sync your real books, reading progress, and shared book notifications from Quiet Growth."
      size="sm"
    >
      {isConnected ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-line bg-paper/70 p-4 dark:border-night-line dark:bg-night/50">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">{conn.userName || conn.email}</span>
              <Badge variant="success">Connected</Badge>
            </div>
            <p className="mt-1 text-xs text-ink-soft dark:text-white/55">{conn.baseUrl}</p>
            {conn.lastSyncedAt && (
              <p className="mt-2 text-xs text-ink-faint dark:text-white/40">
                Last synced: {new Date(conn.lastSyncedAt).toLocaleString()}
              </p>
            )}
          </div>

          {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <Button variant="ghost" size="sm" onClick={handleDisconnect} disabled={busy}>
              <Unlink className="h-4 w-4" /> Disconnect
            </Button>
            <Button size="sm" onClick={handleSync} disabled={busy}>
              <RefreshCw className="h-4 w-4" /> {busy ? "Syncing..." : "Sync now"}
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleLogin} className="space-y-4">
          <Field label="API URL">
            <Input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} required />
          </Field>
          <Field label="Email">
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your books.gokgok.in email"
              required
            />
          </Field>
          <Field label="Password">
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </Field>
          {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? "Connecting..." : "Sign in & sync"}
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
