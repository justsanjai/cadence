import { AppNotification, BookItem, ReadingLog, updateCadenceState } from "@/lib/store";
import { todayKey } from "@/lib/utils";

export async function loginToBooksGok(baseUrl: string, email: string, password: string) {
  const cleanUrl = baseUrl.replace(/\/+$/, "");
  const res = await fetch(`${cleanUrl}/api/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "login", email: email.trim(), password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.session?.token) {
    throw new Error(data?.error || "Could not sign in to books.gokgok.in");
  }
  const token = String(data.session.token);
  const userName = String(data.user?.name || data.session?.name || "");
  const userEmail = String(data.user?.email || email.trim());

  updateCadenceState((prev) => ({
    ...prev,
    profile: {
      ...prev.profile,
      name: userName ? userName.split(" ")[0] : prev.profile.name,
    },
    connections: {
      ...prev.connections,
      books: {
        baseUrl: cleanUrl,
        token,
        email: userEmail,
        userName,
        lastSyncedAt: prev.connections.books.lastSyncedAt,
      },
    },
  }));

  await syncFromBooksGok(cleanUrl, token);
  return { userName, userEmail };
}

export async function syncFromBooksGok(baseUrl: string, token: string) {
  if (!token) throw new Error("Not connected to books.gokgok.in");
  const cleanUrl = baseUrl.replace(/\/+$/, "");
  const headers = { Authorization: `Bearer ${token}` };

  const [booksRes, stateRes, sharesRes] = await Promise.all([
    fetch(`${cleanUrl}/api/books`, { headers }),
    fetch(`${cleanUrl}/api/state`, { headers }),
    fetch(`${cleanUrl}/api/shares`, { headers }).catch(() => null),
  ]);

  if (booksRes.status === 401 || stateRes.status === 401) {
    throw new Error("books.gokgok.in session expired — please sign in again.");
  }

  const booksJson = booksRes.ok ? await booksRes.json() : { books: [] };
  const stateJson = stateRes.ok ? await stateRes.json() : { state: null };
  const sharesJson = sharesRes && sharesRes.ok ? await sharesRes.json() : { incoming: [] };

  const remoteBooks: any[] = Array.isArray(booksJson?.books) ? booksJson.books : [];
  const remoteState: any = stateJson?.state || {};
  const readingProgress: Record<string, any> = remoteState?.readingProgress || {};
  const libraryMap: Record<string, any> = remoteState?.library || {};
  const activityMap: Record<string, { minutes?: number; pages?: number }> = remoteState?.activity || {};

  const mappedBooks: BookItem[] = remoteBooks.map((b) => {
    const idStr = String(b.id);
    const prog = readingProgress[idStr] || readingProgress[b.id];
    const lib = libraryMap[idStr] || libraryMap[b.id];
    const pct = Number(prog?.progress_percent || 0);
    const totalPages = Number(prog?.total_pages || 100);
    const currentPage = totalPages > 0 ? Math.round((pct / 100) * totalPages) : 0;
    const rawStatus = lib?.status;
    const status: BookItem["status"] =
      rawStatus === "completed" || pct >= 100
        ? "finished"
        : rawStatus === "reading" || rawStatus === "paused" || pct > 0
        ? "reading"
        : "queued";

    return {
      id: `qg_${b.id}`,
      title: String(b.title || "Untitled"),
      author: String(b.author?.name || b.author || "Unknown"),
      totalPages,
      currentPage,
      progressPercent: Math.round(pct),
      status,
      source: "books.gokgok.in",
    };
  });

  // Sync today's reading activity from books.gokgok.in
  const today = todayKey();
  const todayActivity = activityMap[today];
  const syncedLogs: ReadingLog[] = [];
  if (todayActivity && ((todayActivity.minutes || 0) > 0 || (todayActivity.pages || 0) > 0)) {
    syncedLogs.push({
      id: `qg_activity_${today}`,
      bookTitle: "books.gokgok.in reading",
      pages: Number(todayActivity.pages || 0),
      minutes: Number(todayActivity.minutes || 0),
      date: today,
    });
  }

  // Sync incoming shares as real notifications
  const incomingShares: any[] = Array.isArray(sharesJson?.incoming) ? sharesJson.incoming : [];
  const shareNotifs: AppNotification[] = incomingShares.map((s) => ({
    id: `qg_share_${s.id}`,
    title: `Book shared: ${s.book_title || "New book"}`,
    detail: `From ${s.from_name || "books.gokgok.in"}`,
    source: "books.gokgok.in",
    time: s.created_at ? new Date(s.created_at).toLocaleDateString() : "Recent",
    read: false,
  }));

  const nowIso = new Date().toISOString();

  updateCadenceState((prev) => {
    const localBooks = prev.books.filter((b) => b.source !== "books.gokgok.in");
    const localLogs = prev.readingLogs.filter((l) => !l.id.startsWith("qg_activity_"));
    const otherNotifs = prev.notifications.filter((n) => !n.id.startsWith("qg_share_"));

    return {
      ...prev,
      connections: {
        ...prev.connections,
        books: {
          ...prev.connections.books,
          lastSyncedAt: nowIso,
        },
      },
      books: [...mappedBooks, ...localBooks],
      readingLogs: [...syncedLogs, ...localLogs],
      notifications: [...shareNotifs, ...otherNotifs],
    };
  });

  return { booksCount: mappedBooks.length, sharesCount: shareNotifs.length };
}

export function disconnectBooksGok() {
  updateCadenceState((prev) => ({
    ...prev,
    connections: {
      ...prev.connections,
      books: {
        baseUrl: "https://books.gokgok.in",
        token: "",
        email: "",
        userName: "",
        lastSyncedAt: null,
      },
    },
    books: prev.books.filter((b) => b.source !== "books.gokgok.in"),
    readingLogs: prev.readingLogs.filter((l) => !l.id.startsWith("qg_activity_")),
    notifications: prev.notifications.filter((n) => !n.id.startsWith("qg_share_")),
  }));
}
