import { useEffect, useState } from "react";
import { getSavedSession } from "@/lib/auth";

/* ------------------------------------------------------------------ types */
export type RoutinePeriod = "morning" | "afternoon" | "evening";

export interface RoutineItem {
  id: string;
  title: string;
  time: string;
  period: RoutinePeriod;
  completedDates: string[];
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  currentPage: number;
  progressPercent?: number;
  status: "reading" | "finished" | "queued";
  source?: "local" | "books.gokgok.in";
}

export interface ReadingLog {
  id: string;
  bookTitle: string;
  pages: number;
  minutes: number;
  date: string;
  note?: string;
}

export interface TypingSession {
  id: string;
  wpm: number;
  accuracy: number;
  minutes: number;
  mode: string;
  date: string;
}

export interface DayMeals {
  breakfast: string;
  lunch: string;
  snack: string;
  dinner: string;
  notes?: string;
}

export interface MoodEntry {
  id: string;
  date: string;
  score: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  gratitude: string;
  reflection: string;
}

export interface MailItem {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  category: "important" | "newsletter" | "updates";
  time: string;
  unread: boolean;
  starred: boolean;
  archived: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  source: "routine" | "hobby" | "mail" | "wellness" | "meal" | "books.gokgok.in";
  time: string;
  read: boolean;
  urgent?: boolean;
}

export interface BooksConnection {
  baseUrl: string;
  token: string;
  email: string;
  userName: string;
  lastSyncedAt: string | null;
}

export interface CadenceState {
  profile: {
    name: string;
    dailyReadingGoalMin: number;
    dailyTypingGoalMin: number;
    dailyWaterGoalGlasses: number;
  };
  connections: {
    books: BooksConnection;
  };
  routine: RoutineItem[];
  books: BookItem[];
  readingLogs: ReadingLog[];
  typingSessions: TypingSession[];
  weeklyMeals: Record<string, DayMeals>;
  waterByDate: Record<string, number>;
  moodEntries: MoodEntry[];
  mails: MailItem[];
  notifications: AppNotification[];
}

export type DbSyncStatus = "loading" | "saved" | "saving" | "local-only";

const STORAGE_KEY = "cadence_os_v2";

function buildInitialState(): CadenceState {
  return {
    profile: {
      name: "Sanjai",
      dailyReadingGoalMin: 30,
      dailyTypingGoalMin: 15,
      dailyWaterGoalGlasses: 8,
    },
    connections: {
      books: {
        baseUrl: "https://books.gokgok.in",
        token: "",
        email: "",
        userName: "",
        lastSyncedAt: null,
      },
    },
    routine: [],
    books: [],
    readingLogs: [],
    typingSessions: [],
    weeklyMeals: {},
    waterByDate: {},
    moodEntries: [],
    mails: [],
    notifications: [],
  };
}

function normalizeState(parsed: Partial<CadenceState>): CadenceState {
  const fallback = buildInitialState();
  return {
    profile: { ...fallback.profile, ...(parsed.profile || {}) },
    connections: {
      books: { ...fallback.connections.books, ...(parsed.connections?.books || {}) },
    },
    routine: Array.isArray(parsed.routine) ? parsed.routine : [],
    books: Array.isArray(parsed.books) ? parsed.books : [],
    readingLogs: Array.isArray(parsed.readingLogs) ? parsed.readingLogs : [],
    typingSessions: Array.isArray(parsed.typingSessions) ? parsed.typingSessions : [],
    weeklyMeals: parsed.weeklyMeals || {},
    waterByDate: parsed.waterByDate || {},
    moodEntries: Array.isArray(parsed.moodEntries) ? parsed.moodEntries : [],
    mails: Array.isArray(parsed.mails) ? parsed.mails : [],
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
  };
}

function loadLocalState(): CadenceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    return normalizeState(JSON.parse(raw) as Partial<CadenceState>);
  } catch {
    return buildInitialState();
  }
}

type Listener = () => void;
let memoryState: CadenceState = loadLocalState();
let dbStatus: DbSyncStatus = "loading";
let saveTimer: number | undefined;
let initializedRemote = false;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((fn) => fn());
}

function stateKeyFor(st: CadenceState): string {
  return st.connections.books.email?.trim().toLowerCase() || "default";
}

async function persistToMongo(next: CadenceState) {
  const session = getSavedSession();
  if (!session?.token) {
    dbStatus = "local-only";
    notify();
    return;
  }
  dbStatus = "saving";
  notify();
  try {
    const res = await fetch("/api/state", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify({ state: next }),
    });
    dbStatus = res.ok ? "saved" : "local-only";
  } catch {
    dbStatus = "local-only";
  }
  notify();
}

function emit(next: CadenceState, skipRemote = false) {
  memoryState = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  notify();

  if (!skipRemote) {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      persistToMongo(memoryState);
    }, 450);
  }
}

export async function hydrateFromMongo() {
  if (initializedRemote) return;
  const session = getSavedSession();
  if (!session?.token) {
    dbStatus = "local-only";
    notify();
    return;
  }
  initializedRemote = true;
  try {
    const res = await fetch("/api/state", {
      headers: { Authorization: `Bearer ${session.token}` },
    });
    if (!res.ok) {
      dbStatus = "local-only";
      notify();
      return;
    }
    const data = await res.json();
    if (data?.state) {
      emit(normalizeState(data.state), true);
    }
    dbStatus = "saved";
  } catch {
    dbStatus = "local-only";
  }
  notify();
}

export function getCadenceState(): CadenceState {
  return memoryState;
}

export function updateCadenceState(updater: (prev: CadenceState) => CadenceState) {
  emit(updater(memoryState));
}

export function useCadenceStore() {
  const [state, setState] = useState<CadenceState>(memoryState);
  const [syncStatus, setSyncStatus] = useState<DbSyncStatus>(dbStatus);

  useEffect(() => {
    const listener = () => {
      setState(memoryState);
      setSyncStatus(dbStatus);
    };
    listeners.add(listener);
    hydrateFromMongo();
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const update = (updater: (prev: CadenceState) => CadenceState) => {
    emit(updater(memoryState));
  };

  return { state, update, syncStatus };
}
