const AUTH_KEY = "cadence_auth_v1";
const BOOKS_API = "https://books.gokgok.in/api/auth";

export interface CadenceSession {
  token: string;
  email: string;
  name: string;
  role: string;
}

export function getSavedSession(): CadenceSession | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CadenceSession;
    if (!parsed?.token) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session: CadenceSession | null) {
  try {
    if (!session) localStorage.removeItem(AUTH_KEY);
    else localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
}

export async function signInOwner(email: string, password: string): Promise<CadenceSession> {
  const res = await fetch(BOOKS_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "login", email: email.trim(), password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.session?.token) {
    throw new Error(data?.error || "Invalid email or password.");
  }

  const role = String(data.user?.role || data.session?.role || "");
  if (role !== "super_admin") {
    throw new Error("Access denied. This private portal is restricted to the owner.");
  }

  const session: CadenceSession = {
    token: String(data.session.token),
    email: String(data.user?.email || email.trim()),
    name: String(data.user?.name || data.session?.name || "Sanjai"),
    role,
  };
  saveSession(session);
  return session;
}

export async function verifyOwnerSession(session: CadenceSession): Promise<CadenceSession | null> {
  try {
    const res = await fetch(BOOKS_API, {
      headers: { Authorization: `Bearer ${session.token}` },
    });
    if (!res.ok) {
      saveSession(null);
      return null;
    }
    const data = await res.json().catch(() => ({}));
    const role = String(data.user?.role || data.session?.role || session.role);
    if (role !== "super_admin") {
      saveSession(null);
      return null;
    }
    return session;
  } catch {
    // Offline fallback: keep local session if network temporarily unavailable
    return session;
  }
}
