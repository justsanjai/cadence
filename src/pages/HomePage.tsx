import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  Droplets,
  HeartHandshake,
  Keyboard,
  Link2,
  Mail,
  Plus,
  Sparkles,
  Utensils,
} from "lucide-react";
import { useCadenceStore } from "@/lib/store";
import { cn, DAYS_OF_WEEK, dayOfWeekIndex, todayKey } from "@/lib/utils";
import { Badge, Button, Card, ProgressBar, ProgressRing, useToast } from "@/components/ui/primitives";
import { ConnectBooksDialog } from "@/components/ConnectBooksDialog";

function greeting(): string {
  const h = new Date().getHours();
  return h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export function HomePage() {
  const { state, update } = useCadenceStore();
  const toast = useToast();
  const [connectOpen, setConnectOpen] = useState(false);

  const today = todayKey();
  const dayName = DAYS_OF_WEEK[dayOfWeekIndex()];
  const booksConnected = Boolean(state.connections.books.token);

  // Routine stats
  const routineDone = state.routine.filter((r) => r.completedDates.includes(today)).length;
  const routineTotal = state.routine.length;
  const routinePct = routineTotal ? Math.round((routineDone / routineTotal) * 100) : 0;

  // Hobbies stats
  const readMinutesToday = state.readingLogs
    .filter((l) => l.date === today)
    .reduce((acc, l) => acc + l.minutes, 0);
  const readPct = Math.min(100, Math.round((readMinutesToday / state.profile.dailyReadingGoalMin) * 100));

  const typingMinutesToday = state.typingSessions
    .filter((s) => s.date === today)
    .reduce((acc, s) => acc + s.minutes, 0);
  const typingPct = Math.min(100, Math.round((typingMinutesToday / state.profile.dailyTypingGoalMin) * 100));
  const latestTyping = state.typingSessions[0];
  const currentBook = state.books.find((b) => b.status === "reading") || state.books[0];

  // Meals & water
  const todayMeals = state.weeklyMeals[dayName];
  const water = state.waterByDate[today] || 0;

  // Mental health
  const todayMood = state.moodEntries.find((m) => m.date === today);

  // Mails & notifications
  const unreadMails = state.mails.filter((m) => m.unread && !m.archived);
  const unreadNotifs = state.notifications.filter((n) => !n.read);

  const toggleRoutine = (id: string) => {
    update((prev) => ({
      ...prev,
      routine: prev.routine.map((r) => {
        if (r.id !== id) return r;
        const done = r.completedDates.includes(today);
        return {
          ...r,
          completedDates: done ? r.completedDates.filter((d) => d !== today) : [...r.completedDates, today],
        };
      }),
    }));
  };

  const addWater = () => {
    update((prev) => ({
      ...prev,
      waterByDate: { ...prev.waterByDate, [today]: Math.min(16, (prev.waterByDate[today] || 0) + 1) },
    }));
    toast("Logged 1 glass of water");
  };

  return (
    <div className="space-y-10">
      {/* Editorial Greeting Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-ink-soft dark:text-white/50">
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.025em] sm:text-[34px]">
            {greeting()}, {state.profile.name}
          </h1>
          <p className="mt-1.5 text-[15px] text-ink-soft dark:text-white/55">
            {routineTotal > 0
              ? `${routineDone} of ${routineTotal} routine habits done · ${unreadMails.length} unread mails · ${unreadNotifs.length} alerts`
              : "Your personal workspace — only your real synced and logged data appears here."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {!booksConnected && (
            <Button variant="secondary" size="sm" onClick={() => setConnectOpen(true)}>
              <Link2 className="h-4 w-4" /> Connect books.gokgok.in
            </Button>
          )}
          <Link to="/hobbies">
            <Button variant="secondary" size="sm">
              <Keyboard className="h-4 w-4" /> Practice typing
            </Button>
          </Link>
          <Link to="/wellness">
            <Button variant="accent" size="sm">
              <Sparkles className="h-4 w-4" /> Mental check-in
            </Button>
          </Link>
        </div>
      </header>

      {/* Top Row: Routine + Hobbies */}
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
                  Daily Routine
                </p>
                <h2 className="mt-1 text-lg font-semibold tracking-[-0.015em]">Today&apos;s rhythm</h2>
              </div>
              <ProgressRing value={routinePct} size={52} stroke={4}>
                <span className="tnum text-xs font-semibold">{routinePct}%</span>
              </ProgressRing>
            </div>

            {state.routine.length > 0 ? (
              <div className="mt-5 space-y-2">
                {state.routine.slice(0, 5).map((item) => {
                  const done = item.completedDates.includes(today);
                  return (
                    <button
                      key={item.id}
                      onClick={() => toggleRoutine(item.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition",
                        done
                          ? "border-line/60 bg-paper/70 text-ink-soft dark:border-night-line dark:bg-night/50 dark:text-white/45"
                          : "border-line bg-surface hover:border-ink/25 dark:border-night-line dark:bg-night-raised dark:hover:border-white/20"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
                          done
                            ? "border-accent bg-accent text-white"
                            : "border-line dark:border-night-line"
                        )}
                      >
                        {done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                      </span>
                      <span className={cn("flex-1 text-sm font-medium", done && "line-through")}>{item.title}</span>
                      <span className="tnum text-xs text-ink-faint dark:text-white/40">{item.time}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-dashed border-line px-4 py-8 text-center dark:border-night-line">
                <p className="text-sm font-medium">No routine blocks yet</p>
                <p className="mt-1 text-xs text-ink-soft dark:text-white/55">
                  Add your real morning, afternoon, and evening habits.
                </p>
                <Link to="/routine" className="mt-4 inline-block">
                  <Button size="sm" variant="secondary">
                    <Plus className="h-3.5 w-3.5" /> Set up routine
                  </Button>
                </Link>
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-line pt-4 dark:border-night-line">
            <span className="text-xs text-ink-soft dark:text-white/50">
              {routineTotal > 0 ? `${routineDone} of ${routineTotal} completed` : "Ready when you are"}
            </span>
            <Link to="/routine" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline dark:text-sage">
              Full routine <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Card>

        {/* Hobbies Monitor Card */}
        <Card className="flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
                Hobbies Monitor
              </p>
              <Link to="/hobbies" className="text-xs font-medium text-accent hover:underline dark:text-sage">
                Open studio
              </Link>
            </div>

            {/* Reading */}
            <div className="mt-4 rounded-xl border border-line bg-paper/60 p-4 dark:border-night-line dark:bg-night/50">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold">
                  <BookOpen className="h-4 w-4 text-accent dark:text-sage" /> Reading
                </span>
                <span className="tnum text-xs font-medium text-ink-soft dark:text-white/60">
                  {readMinutesToday} / {state.profile.dailyReadingGoalMin} min
                </span>
              </div>
              <ProgressBar value={readPct} className="mt-2.5" />
              {currentBook ? (
                <p className="mt-2.5 truncate text-xs text-ink-soft dark:text-white/55">
                  Currently: <span className="font-medium text-ink dark:text-white/85">{currentBook.title}</span> (
                  {currentBook.progressPercent !== undefined
                    ? `${currentBook.progressPercent}%`
                    : `p. ${currentBook.currentPage}/${currentBook.totalPages}`}
                  )
                </p>
              ) : (
                <p className="mt-2.5 text-xs text-ink-soft dark:text-white/55">
                  {booksConnected ? "No books found in books.gokgok.in yet." : "Connect books.gokgok.in or add a book."}
                </p>
              )}
            </div>

            {/* Typing */}
            <div className="mt-3 rounded-xl border border-line bg-paper/60 p-4 dark:border-night-line dark:bg-night/50">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold">
                  <Keyboard className="h-4 w-4 text-accent dark:text-sage" /> Typing
                </span>
                <span className="tnum text-xs font-medium text-ink-soft dark:text-white/60">
                  {typingMinutesToday} / {state.profile.dailyTypingGoalMin} min
                </span>
              </div>
              <ProgressBar value={typingPct} className="mt-2.5" />
              {latestTyping ? (
                <p className="mt-2.5 text-xs text-ink-soft dark:text-white/55">
                  Latest: <span className="tnum font-semibold text-ink dark:text-white/85">{latestTyping.wpm} WPM</span> ·{" "}
                  <span className="tnum">{latestTyping.accuracy}%</span> accuracy
                </p>
              ) : (
                <p className="mt-2.5 text-xs text-ink-soft dark:text-white/55">
                  No typing sessions logged today yet.
                </p>
              )}
            </div>
          </div>

          <Link to="/hobbies" className="block">
            <Button variant="secondary" className="w-full">
              Log reading or start typing drill
            </Button>
          </Link>
        </Card>
      </section>

      {/* Middle Row: What to Eat Today + Mental Health */}
      <section className="grid gap-4 md:grid-cols-2">
        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Utensils className="h-4 w-4 text-accent dark:text-sage" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
                  What to eat · {dayName}
                </p>
              </div>
              <Link to="/meals" className="text-xs font-medium text-accent hover:underline dark:text-sage">
                Weekly plan
              </Link>
            </div>

            {todayMeals ? (
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-xs font-medium text-ink-soft dark:text-white/50">Breakfast</dt>
                  <dd className="text-ink dark:text-white/90">{todayMeals.breakfast}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-xs font-medium text-ink-soft dark:text-white/50">Lunch</dt>
                  <dd className="text-ink dark:text-white/90">{todayMeals.lunch}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-xs font-medium text-ink-soft dark:text-white/50">Snack</dt>
                  <dd className="text-ink dark:text-white/90">{todayMeals.snack}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-20 shrink-0 text-xs font-medium text-ink-soft dark:text-white/50">Dinner</dt>
                  <dd className="text-ink dark:text-white/90">{todayMeals.dinner}</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-4 text-sm text-ink-soft dark:text-white/60">
                No meals planned for {dayName} yet.{" "}
                <Link to="/meals" className="text-accent underline dark:text-sage">
                  Add your {dayName} menu
                </Link>
                .
              </p>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-line pt-4 dark:border-night-line">
            <div className="flex items-center gap-2 text-sm">
              <Droplets className="h-4 w-4 text-accent dark:text-sage" />
              <span className="tnum font-medium">
                {water} / {state.profile.dailyWaterGoalGlasses}
              </span>
              <span className="text-xs text-ink-soft dark:text-white/50">glasses water</span>
            </div>
            <Button size="sm" variant="secondary" onClick={addWater}>
              +1 Glass
            </Button>
          </div>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HeartHandshake className="h-4 w-4 text-accent dark:text-sage" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
                  Mental Health &amp; Calm
                </p>
              </div>
              <Link to="/wellness" className="text-xs font-medium text-accent hover:underline dark:text-sage">
                Breathing &amp; journal
              </Link>
            </div>

            {todayMood ? (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">Mood {todayMood.score}/5</Badge>
                  {todayMood.tags.map((t) => (
                    <Badge key={t}>{t}</Badge>
                  ))}
                </div>
                {todayMood.gratitude && (
                  <blockquote className="rounded-xl border-l-2 border-accent bg-paper/70 px-4 py-3 font-serif text-[15px] italic text-ink dark:bg-night/50 dark:text-white/85">
                    &ldquo;{todayMood.gratitude}&rdquo;
                  </blockquote>
                )}
              </div>
            ) : (
              <p className="mt-4 text-sm text-ink-soft dark:text-white/60">
                You haven&apos;t checked in with your mind today. Take 60 seconds to breathe and note how you feel.
              </p>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-line pt-4 dark:border-night-line">
            <span className="text-xs text-ink-soft dark:text-white/50">Box breathing &amp; grounding ready</span>
            <Link to="/wellness">
              <Button size="sm" variant="secondary">
                {todayMood ? "Update check-in" : "Check in now"}
              </Button>
            </Link>
          </div>
        </Card>
      </section>

      {/* Bottom Row: Mails & Notifications */}
      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-accent dark:text-sage" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
                Priority Mails
              </p>
            </div>
            <Link to="/inbox" className="text-xs font-medium text-accent hover:underline dark:text-sage">
              Open inbox ({unreadMails.length})
            </Link>
          </div>
          <div className="mt-4 divide-y divide-line dark:divide-night-line">
            {unreadMails.slice(0, 3).map((m) => (
              <Link key={m.id} to="/inbox" className="block py-2.5 transition hover:opacity-80">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{m.sender}</span>
                  <div className="flex items-center gap-2">
                    {m.category === "important" && <Badge variant="amber">Important</Badge>}
                    <span className="tnum text-xs text-ink-faint dark:text-white/40">{m.time}</span>
                  </div>
                </div>
                <p className="mt-0.5 truncate text-sm text-ink-soft dark:text-white/65">{m.subject}</p>
              </Link>
            ))}
            {unreadMails.length === 0 && (
              <p className="py-4 text-sm text-ink-soft dark:text-white/55">No unread mails.</p>
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-accent dark:text-sage" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
                Notifications
              </p>
            </div>
            <Link to="/inbox" className="text-xs font-medium text-accent hover:underline dark:text-sage">
              View all ({unreadNotifs.length})
            </Link>
          </div>
          <div className="mt-4 divide-y divide-line dark:divide-night-line">
            {unreadNotifs.slice(0, 3).map((n) => (
              <Link key={n.id} to="/inbox" className="block py-2.5 transition hover:opacity-80">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{n.title}</span>
                  {n.urgent && <Badge variant="danger">Urgent</Badge>}
                </div>
                <p className="mt-0.5 truncate text-xs text-ink-soft dark:text-white/60">{n.detail}</p>
              </Link>
            ))}
            {unreadNotifs.length === 0 && (
              <p className="py-4 text-sm text-ink-soft dark:text-white/55">No unread notifications.</p>
            )}
          </div>
        </Card>
      </section>

      <ConnectBooksDialog open={connectOpen} onClose={() => setConnectOpen(false)} />
    </div>
  );
}
