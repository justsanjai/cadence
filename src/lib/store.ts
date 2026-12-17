import { useEffect, useState } from "react";
import { todayKey } from "@/lib/utils";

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
  status: "reading" | "finished" | "queued";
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
  source: "routine" | "hobby" | "mail" | "wellness" | "meal";
  time: string;
  read: boolean;
  urgent?: boolean;
}

export interface CadenceState {
  profile: {
    name: string;
    dailyReadingGoalMin: number;
    dailyTypingGoalMin: number;
    dailyWaterGoalGlasses: number;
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

const STORAGE_KEY = "cadence_os_v1";

function buildInitialState(): CadenceState {
  const today = todayKey();
  return {
    profile: {
      name: "Sanjai",
      dailyReadingGoalMin: 30,
      dailyTypingGoalMin: 15,
      dailyWaterGoalGlasses: 8,
    },
    routine: [
      { id: "r1", title: "Wake up, hydrate & 5 min sunlight", time: "06:30", period: "morning", completedDates: [today] },
      { id: "r2", title: "10 min mindful breathing & stretch", time: "06:45", period: "morning", completedDates: [today] },
      { id: "r3", title: "Morning reading block (quiet pages)", time: "07:15", period: "morning", completedDates: [] },
      { id: "r4", title: "Typing warm-up (15 min accuracy drill)", time: "08:00", period: "morning", completedDates: [] },
      { id: "r5", title: "Focused deep work & inbox triage", time: "10:00", period: "afternoon", completedDates: [] },
      { id: "r6", title: "Balanced lunch & 15 min screen-free walk", time: "13:00", period: "afternoon", completedDates: [] },
      { id: "r7", title: "Evening reflection & tomorrow's plan", time: "20:30", period: "evening", completedDates: [] },
      { id: "r8", title: "Screens off & wind-down reading", time: "22:00", period: "evening", completedDates: [] },
    ],
    books: [
      { id: "b1", title: "The Courage to Be Disliked", author: "Ichiro Kishimi & Fumitake Koga", totalPages: 288, currentPage: 142, status: "reading" },
      { id: "b2", title: "Meditations", author: "Marcus Aurelius", totalPages: 210, currentPage: 64, status: "reading" },
      { id: "b3", title: "Atomic Habits", author: "James Clear", totalPages: 320, currentPage: 320, status: "finished" },
      { id: "b4", title: "Deep Work", author: "Cal Newport", totalPages: 296, currentPage: 0, status: "queued" },
    ],
    readingLogs: [
      { id: "rl1", bookTitle: "The Courage to Be Disliked", pages: 18, minutes: 25, date: today, note: "Separation of tasks brings real calm." },
    ],
    typingSessions: [
      { id: "ts1", wpm: 74, accuracy: 97, minutes: 10, mode: "Built-in Practice", date: today },
      { id: "ts2", wpm: 71, accuracy: 96, minutes: 15, mode: "Monkeytype 60s", date: "2026-12-16" },
      { id: "ts3", wpm: 69, accuracy: 95, minutes: 15, mode: "Built-in Practice", date: "2026-12-15" },
    ],
    weeklyMeals: {
      Monday: { breakfast: "Oats with banana, chia seeds & almonds", lunch: "Brown rice, dal tadka, sautéed greens & curd", snack: "Roasted makhana & green tea", dinner: "Grilled paneer/tofu salad & vegetable soup", notes: "Light, steady energy for Monday." },
      Tuesday: { breakfast: "2 boiled eggs / besan chilla & mint chutney", lunch: "Millet khichdi with ghee & cucumber raita", snack: "Apple slices with peanut butter", dinner: "Stir-fried veggies with quinoa or chapati", notes: "High protein & gut friendly." },
      Wednesday: { breakfast: "Idli / dosa with sambar & coconut chutney", lunch: "Rajma chawal & kachumber salad", snack: "Handful of walnuts & dates", dinner: "Clear lentil soup & toasted sourdough", notes: "Mid-week comfort & fiber." },
      Thursday: { breakfast: "Greek yogurt bowl with berries & flax", lunch: "Chapati, palak paneer / chole & salad", snack: "Sprouts chaat with lemon", dinner: "Baked sweet potato, greens & soup", notes: "Iron & slow carbs." },
      Friday: { breakfast: "Poha with peanuts, peas & lemon", lunch: "Lemon rice, curd & roasted vegetables", snack: "Buttermilk & roasted chana", dinner: "Vegetable millet bowl with tahini", notes: "Hydrating & easy to digest." },
      Saturday: { breakfast: "Avocado / hummus toast & herbal tea", lunch: "Home-cooked thali with seasonal sabzi", snack: "Fresh papaya or watermelon bowl", dinner: "Light moong dal soup & stir-fry", notes: "Weekend reset." },
      Sunday: { breakfast: "Warm pancakes or vegetable upma", lunch: "Special Sunday meal — eat mindfully", snack: "Herbal tea & dark chocolate square", dinner: "Early light dinner (khichdi or soup)", notes: "Prep groceries for Monday." },
    },
    waterByDate: { [today]: 4 },
    moodEntries: [
      {
        id: "m1",
        date: today,
        score: 4,
        tags: ["Calm", "Focused"],
        gratitude: "Quiet morning before checking messages, steady progress on my reading.",
        reflection: "Keeping my routine simple makes it much easier to stay consistent.",
      },
    ],
    mails: [
      {
        id: "mail1",
        sender: "Vercel",
        subject: "Deployment ready — quiet-growth production",
        preview: "Your latest commit deployed cleanly to production in 28s with zero warnings.",
        category: "updates",
        time: "09:14",
        unread: true,
        starred: true,
        archived: false,
      },
      {
        id: "mail2",
        sender: "GitHub",
        subject: "[justsanjai/quiet-growth] Dependabot security alert",
        preview: "A minor dependency update is available in package-lock.json.",
        category: "important",
        time: "08:42",
        unread: true,
        starred: false,
        archived: false,
      },
      {
        id: "mail3",
        sender: "The Marginalian",
        subject: "Sunday reading: On attention, stillness, and craft",
        preview: "Weekly essays on literature, philosophy, and cultivating a quiet mind.",
        category: "newsletter",
        time: "07:30",
        unread: true,
        starred: false,
        archived: false,
      },
      {
        id: "mail4",
        sender: "Bank Alert",
        subject: "Monthly statement is ready to view",
        preview: "Your November statement has been generated and is available in your portal.",
        category: "important",
        time: "Yesterday",
        unread: false,
        starred: false,
        archived: false,
      },
    ],
    notifications: [
      {
        id: "n1",
        title: "2 important mails need attention",
        detail: "GitHub security update & Bank statement waiting in your Inbox.",
        source: "mail",
        time: "15m ago",
        read: false,
        urgent: true,
      },
      {
        id: "n2",
        title: "Morning reading & typing block",
        detail: "5 more minutes of reading and 15 min typing drill left for today's goal.",
        source: "hobby",
        time: "1h ago",
        read: false,
      },
      {
        id: "n3",
        title: "Hydration check-in",
        detail: "You are at 4/8 glasses today — grab a glass of water before lunch.",
        source: "meal",
        time: "2h ago",
        read: false,
      },
      {
        id: "n4",
        title: "Mental health pause",
        detail: "Take 2 minutes for box breathing between deep-work blocks.",
        source: "wellness",
        time: "3h ago",
        read: true,
      },
    ],
  };
}

function loadState(): CadenceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as Partial<CadenceState>;
    const fallback = buildInitialState();
    return {
      profile: { ...fallback.profile, ...(parsed.profile || {}) },
      routine: Array.isArray(parsed.routine) ? parsed.routine : fallback.routine,
      books: Array.isArray(parsed.books) ? parsed.books : fallback.books,
      readingLogs: Array.isArray(parsed.readingLogs) ? parsed.readingLogs : fallback.readingLogs,
      typingSessions: Array.isArray(parsed.typingSessions) ? parsed.typingSessions : fallback.typingSessions,
      weeklyMeals: parsed.weeklyMeals || fallback.weeklyMeals,
      waterByDate: parsed.waterByDate || fallback.waterByDate,
      moodEntries: Array.isArray(parsed.moodEntries) ? parsed.moodEntries : fallback.moodEntries,
      mails: Array.isArray(parsed.mails) ? parsed.mails : fallback.mails,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : fallback.notifications,
    };
  } catch {
    return buildInitialState();
  }
}

type Listener = () => void;
let memoryState: CadenceState = loadState();
const listeners = new Set<Listener>();

function emit(next: CadenceState) {
  memoryState = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  listeners.forEach((fn) => fn());
}

export function useCadenceStore() {
  const [state, setState] = useState<CadenceState>(memoryState);

  useEffect(() => {
    const listener = () => setState(memoryState);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const update = (updater: (prev: CadenceState) => CadenceState) => {
    emit(updater(memoryState));
  };

  const resetDemoData = () => {
    emit(buildInitialState());
  };

  return { state, update, resetDemoData };
}
