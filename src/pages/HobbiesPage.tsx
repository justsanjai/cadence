import React, { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, CheckCircle2, Keyboard, Link2, Plus, RotateCcw } from "lucide-react";
import { useCadenceStore } from "@/lib/store";
import { cn, todayKey } from "@/lib/utils";
import { ConnectBooksDialog } from "@/components/ConnectBooksDialog";
import {
  Badge,
  Button,
  Card,
  Dialog,
  Field,
  Input,
  ProgressBar,
  Select,
  Textarea,
  useToast,
} from "@/components/ui/primitives";

const TYPING_PASSAGES = [
  "The obstacle is the way. When we slow down our attention, even ordinary mornings become quiet laboratories for clarity, patience, and deliberate craft.",
  "Happiness is not something ready made. It comes from your own actions, from reading deeply, typing with calm precision, and honoring the small promises you make to yourself.",
  "All problems are interpersonal relationship problems, yet peace begins the moment we separate our own tasks from the expectations of others and focus on what we can build today.",
  "Consistency beats intensity. Fifteen focused minutes of practice every morning compounds quietly over months into effortless fluency and steady confidence.",
];

export function HobbiesPage() {
  const { state, update } = useCadenceStore();
  const toast = useToast();
  const today = todayKey();

  const [tab, setTab] = useState<"reading" | "typing">("reading");
  const [connectOpen, setConnectOpen] = useState(false);
  const booksConnected = Boolean(state.connections.books.token);

  // Reading dialogs
  const [openAddBook, setOpenAddBook] = useState(false);
  const [bookTitle, setBookTitle] = useState("");
  const [bookAuthor, setBookAuthor] = useState("");
  const [bookPages, setBookPages] = useState("240");

  const [openLogRead, setOpenLogRead] = useState(false);
  const [logBookId, setLogBookId] = useState(state.books[0]?.id || "");
  const [logPages, setLogPages] = useState("15");
  const [logMinutes, setLogMinutes] = useState("20");
  const [logNote, setLogNote] = useState("");

  // Typing external log dialog
  const [openLogType, setOpenLogType] = useState(false);
  const [extWpm, setExtWpm] = useState("75");
  const [extAcc, setExtAcc] = useState("97");
  const [extMin, setExtMin] = useState("10");
  const [extMode, setExtMode] = useState("Monkeytype 60s");

  // Live typing studio state
  const [passageIdx, setPassageIdx] = useState(0);
  const passage = TYPING_PASSAGES[passageIdx];
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finished, setFinished] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!startedAt || finished) return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.max(1, Math.floor((Date.now() - startedAt) / 1000)));
    }, 250);
    return () => window.clearInterval(id);
  }, [startedAt, finished]);

  const typingLiveStats = useMemo(() => {
    let correct = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === passage[i]) correct++;
    }
    const accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;
    const mins = Math.max(elapsedSec / 60, 1 / 60);
    const wpm = typed.length > 0 ? Math.round(correct / 5 / mins) : 0;
    return { correct, accuracy, wpm };
  }, [typed, passage, elapsedSec]);

  const resetTyping = (nextPassage = false) => {
    if (nextPassage) setPassageIdx((i) => (i + 1) % TYPING_PASSAGES.length);
    setTyped("");
    setStartedAt(null);
    setElapsedSec(0);
    setFinished(false);
    setTimeout(() => inputRef.current?.focus(), 20);
  };

  const saveTypingSession = (wpm: number, accuracy: number, seconds: number, mode = "Built-in Practice") => {
    const minutes = Math.max(1, Math.round(seconds / 60));
    update((prev) => ({
      ...prev,
      typingSessions: [
        {
          id: `ts_${Date.now()}`,
          wpm,
          accuracy,
          minutes,
          mode,
          date: today,
        },
        ...prev.typingSessions,
      ],
    }));
    toast(`Saved typing session: ${wpm} WPM · ${accuracy}% accuracy`);
  };

  const handleTypingChange = (val: string) => {
    if (finished) return;
    if (!startedAt && val.length > 0) {
      setStartedAt(Date.now());
    }
    const clamped = val.slice(0, passage.length);
    setTyped(clamped);
    if (clamped.length === passage.length) {
      const finalSec = startedAt ? Math.max(1, Math.round((Date.now() - startedAt) / 1000)) : 15;
      let correct = 0;
      for (let i = 0; i < clamped.length; i++) {
        if (clamped[i] === passage[i]) correct++;
      }
      const acc = Math.round((correct / clamped.length) * 100);
      const wpm = Math.round(correct / 5 / (finalSec / 60));
      setElapsedSec(finalSec);
      setFinished(true);
      saveTypingSession(wpm, acc, finalSec, "Built-in Practice");
    }
  };

  // Reading handlers
  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim()) return;
    const newId = `b_${Date.now()}`;
    update((prev) => ({
      ...prev,
      books: [
        {
          id: newId,
          title: bookTitle.trim(),
          author: bookAuthor.trim() || "Unknown",
          totalPages: Math.max(1, Number(bookPages) || 200),
          currentPage: 0,
          status: "reading",
        },
        ...prev.books,
      ],
    }));
    setBookTitle("");
    setBookAuthor("");
    setOpenAddBook(false);
    toast("Book added to your reading monitor");
  };

  const handleLogReading = (e: React.FormEvent) => {
    e.preventDefault();
    const book = state.books.find((b) => b.id === logBookId) || state.books[0];
    if (!book) return;
    const pages = Math.max(1, Number(logPages) || 10);
    const minutes = Math.max(1, Number(logMinutes) || 15);
    update((prev) => ({
      ...prev,
      books: prev.books.map((b) => {
        if (b.id !== book.id) return b;
        const nextPage = Math.min(b.totalPages, b.currentPage + pages);
        return {
          ...b,
          currentPage: nextPage,
          status: nextPage >= b.totalPages ? "finished" : "reading",
        };
      }),
      readingLogs: [
        {
          id: `rl_${Date.now()}`,
          bookTitle: book.title,
          pages,
          minutes,
          date: today,
          note: logNote.trim() || undefined,
        },
        ...prev.readingLogs,
      ],
    }));
    setLogNote("");
    setOpenLogRead(false);
    toast(`Logged ${pages} pages (${minutes} min)`);
  };

  const handleLogExternalTyping = (e: React.FormEvent) => {
    e.preventDefault();
    saveTypingSession(
      Math.max(1, Number(extWpm) || 60),
      Math.min(100, Math.max(1, Number(extAcc) || 95)),
      Math.max(1, Number(extMin) || 10) * 60,
      extMode.trim() || "External Practice"
    );
    setOpenLogType(false);
  };

  const readMinToday = state.readingLogs.filter((l) => l.date === today).reduce((a, b) => a + b.minutes, 0);
  const typeMinToday = state.typingSessions.filter((s) => s.date === today).reduce((a, b) => a + b.minutes, 0);
  const bestWpm = state.typingSessions.reduce((max, s) => Math.max(max, s.wpm), 0);
  const avgAcc = state.typingSessions.length
    ? Math.round(state.typingSessions.reduce((a, s) => a + s.accuracy, 0) / state.typingSessions.length)
    : 0;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
            Hobbies Monitor
          </p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.025em]">Reading &amp; Typing</h1>
          <p className="mt-1 text-sm text-ink-soft dark:text-white/55">
            Track your daily pages, speed, and accuracy in one calm workspace.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-line bg-surface p-1 dark:border-night-line dark:bg-night-raised">
          <button
            onClick={() => setTab("reading")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition",
              tab === "reading"
                ? "bg-ink text-white dark:bg-white dark:text-night"
                : "text-ink-soft hover:text-ink dark:text-white/60 dark:hover:text-white"
            )}
          >
            <BookOpen className="h-4 w-4" /> Reading
          </button>
          <button
            onClick={() => setTab("typing")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition",
              tab === "typing"
                ? "bg-ink text-white dark:bg-white dark:text-night"
                : "text-ink-soft hover:text-ink dark:text-white/60 dark:hover:text-white"
            )}
          >
            <Keyboard className="h-4 w-4" /> Typing
          </button>
        </div>
      </header>

      {tab === "reading" ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <p className="text-xs font-medium text-ink-soft dark:text-white/50">Today&apos;s Reading</p>
              <p className="tnum mt-1 text-2xl font-semibold">
                {readMinToday} / {state.profile.dailyReadingGoalMin} min
              </p>
              <ProgressBar
                value={(readMinToday / state.profile.dailyReadingGoalMin) * 100}
                className="mt-3"
              />
            </Card>
            <Card>
              <p className="text-xs font-medium text-ink-soft dark:text-white/50">Books in Progress</p>
              <p className="tnum mt-1 text-2xl font-semibold">
                {state.books.filter((b) => b.status === "reading").length}
              </p>
              <p className="mt-2 text-xs text-ink-soft dark:text-white/50">
                {state.books.filter((b) => b.status === "finished").length} finished overall
              </p>
            </Card>
            <Card className="flex flex-col justify-between">
              <p className="text-xs font-medium text-ink-soft dark:text-white/50">Quick Actions</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" onClick={() => setOpenLogRead(true)} disabled={state.books.length === 0}>
                  Log reading
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setOpenAddBook(true)}>
                  <Plus className="h-3.5 w-3.5" /> Add book
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setConnectOpen(true)}>
                  <Link2 className="h-3.5 w-3.5" /> {booksConnected ? "Sync books.gokgok.in" : "Connect books.gokgok.in"}
                </Button>
              </div>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <Card>
              <h2 className="text-base font-semibold">Your Bookshelf</h2>
              {state.books.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-line px-4 py-8 text-center dark:border-night-line">
                  <p className="text-sm font-medium">No books yet</p>
                  <p className="mt-1 text-xs text-ink-soft dark:text-white/55">
                    Connect your books.gokgok.in account to sync your real library, or add a book manually.
                  </p>
                  <div className="mt-4 flex justify-center gap-2">
                    <Button size="sm" onClick={() => setConnectOpen(true)}>
                      <Link2 className="h-3.5 w-3.5" /> Connect books.gokgok.in
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setOpenAddBook(true)}>
                      Add book
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {state.books.map((b) => {
                    const pct =
                      b.progressPercent !== undefined
                        ? b.progressPercent
                        : Math.round((b.currentPage / Math.max(1, b.totalPages)) * 100);
                    return (
                      <div
                        key={b.id}
                        className="rounded-xl border border-line bg-paper/50 p-4 dark:border-night-line dark:bg-night/40"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-serif text-[17px] font-medium leading-snug">{b.title}</p>
                            <p className="text-xs text-ink-soft dark:text-white/55">
                              {b.author}
                              {b.source === "books.gokgok.in" ? " · books.gokgok.in" : ""}
                            </p>
                          </div>
                          <Badge variant={b.status === "finished" ? "success" : b.status === "reading" ? "accent" : "neutral"}>
                            {b.status === "finished" ? "Finished" : b.status === "reading" ? "Reading" : "Queued"}
                          </Badge>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <ProgressBar value={pct} className="flex-1" />
                          <span className="tnum text-xs text-ink-soft dark:text-white/55">{pct}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            <Card>
              <h2 className="text-base font-semibold">Recent Reading Sessions</h2>
              {state.readingLogs.length === 0 ? (
                <p className="mt-4 text-sm text-ink-soft dark:text-white/55">
                  No reading sessions logged yet.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-line dark:divide-night-line">
                  {state.readingLogs.map((log) => (
                    <div key={log.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold">{log.bookTitle}</p>
                        <span className="tnum text-xs text-ink-faint dark:text-white/40">{log.date}</span>
                      </div>
                      <p className="tnum mt-0.5 text-xs text-ink-soft dark:text-white/60">
                        {log.pages} pages · {log.minutes} min
                      </p>
                      {log.note && (
                        <p className="mt-1.5 font-serif text-sm italic text-ink-soft dark:text-white/70">
                          &ldquo;{log.note}&rdquo;
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Typing Stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <p className="text-xs font-medium text-ink-soft dark:text-white/50">Today&apos;s Practice</p>
              <p className="tnum mt-1 text-2xl font-semibold">
                {typeMinToday} / {state.profile.dailyTypingGoalMin} min
              </p>
              <ProgressBar
                value={(typeMinToday / state.profile.dailyTypingGoalMin) * 100}
                className="mt-3"
              />
            </Card>
            <Card>
              <p className="text-xs font-medium text-ink-soft dark:text-white/50">Personal Best</p>
              <p className="tnum mt-1 text-2xl font-semibold">{bestWpm} WPM</p>
              <p className="mt-2 text-xs text-ink-soft dark:text-white/50">Average accuracy: {avgAcc}%</p>
            </Card>
            <Card className="flex flex-col justify-between">
              <p className="text-xs font-medium text-ink-soft dark:text-white/50">External Drill</p>
              <Button size="sm" variant="secondary" onClick={() => setOpenLogType(true)} className="mt-3 w-fit">
                <Plus className="h-3.5 w-3.5" /> Log Monkeytype / Keybr
              </Button>
            </Card>
          </div>

          {/* Interactive Live Typing Practice Studio */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4 dark:border-night-line">
              <div>
                <h2 className="text-base font-semibold">Live Typing Studio</h2>
                <p className="text-xs text-ink-soft dark:text-white/55">
                  Start typing below — your WPM and accuracy are measured automatically.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-ink-soft dark:text-white/50">WPM</p>
                  <p className="tnum text-lg font-semibold">{typingLiveStats.wpm}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-ink-soft dark:text-white/50">Accuracy</p>
                  <p className="tnum text-lg font-semibold">{typingLiveStats.accuracy}%</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] uppercase tracking-wider text-ink-soft dark:text-white/50">Time</p>
                  <p className="tnum text-lg font-semibold">{elapsedSec}s</p>
                </div>
              </div>
            </div>

            {/* Passage display */}
            <div className="mt-5 rounded-xl border border-line bg-paper/70 p-5 font-serif text-lg leading-relaxed tracking-wide dark:border-night-line dark:bg-night/60">
              {passage.split("").map((ch, idx) => {
                const isTyped = idx < typed.length;
                const isCorrect = isTyped && typed[idx] === ch;
                const isCurrent = idx === typed.length;
                return (
                  <span
                    key={idx}
                    className={cn(
                      isTyped
                        ? isCorrect
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "bg-red-500/20 text-red-700 underline dark:text-red-300"
                        : "text-ink-faint dark:text-white/35",
                      isCurrent && !finished && "border-l-2 border-accent dark:border-sage"
                    )}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>

            <div className="mt-4 space-y-3">
              <Textarea
                ref={inputRef}
                rows={3}
                value={typed}
                onChange={(e) => handleTypingChange(e.target.value)}
                placeholder="Click here and start typing the passage above..."
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                className="font-mono text-sm"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                {finished ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Completed &amp; saved to your log!
                  </span>
                ) : (
                  <span className="text-xs text-ink-soft dark:text-white/50">
                    {typed.length} / {passage.length} characters
                  </span>
                )}
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => resetTyping(false)}>
                    <RotateCcw className="h-3.5 w-3.5" /> Restart
                  </Button>
                  <Button size="sm" variant="accent" onClick={() => resetTyping(true)}>
                    Next passage
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          {/* Typing History */}
          <Card>
            <h2 className="text-base font-semibold">Recent Typing Sessions</h2>
            <div className="mt-4 divide-y divide-line dark:divide-night-line">
              {state.typingSessions.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-semibold">{s.mode}</p>
                    <p className="tnum text-xs text-ink-soft dark:text-white/55">
                      {s.date} · {s.minutes} min
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="accent" className="tnum">
                      {s.wpm} WPM
                    </Badge>
                    <Badge variant="success" className="tnum">
                      {s.accuracy}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Add Book Dialog */}
      <Dialog open={openAddBook} onClose={() => setOpenAddBook(false)} title="Add a book" size="sm">
        <form onSubmit={handleAddBook} className="space-y-4">
          <Field label="Book title">
            <Input value={bookTitle} onChange={(e) => setBookTitle(e.target.value)} required placeholder="e.g. Man's Search for Meaning" />
          </Field>
          <Field label="Author">
            <Input value={bookAuthor} onChange={(e) => setBookAuthor(e.target.value)} placeholder="e.g. Viktor E. Frankl" />
          </Field>
          <Field label="Total pages">
            <Input type="number" min={1} value={bookPages} onChange={(e) => setBookPages(e.target.value)} required />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpenAddBook(false)}>Cancel</Button>
            <Button type="submit">Add book</Button>
          </div>
        </form>
      </Dialog>

      {/* Log Reading Dialog */}
      <Dialog open={openLogRead} onClose={() => setOpenLogRead(false)} title="Log reading session" size="sm">
        <form onSubmit={handleLogReading} className="space-y-4">
          <Field label="Book">
            <Select value={logBookId} onChange={(e) => setLogBookId(e.target.value)}>
              {state.books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Pages read">
              <Input type="number" min={1} value={logPages} onChange={(e) => setLogPages(e.target.value)} required />
            </Field>
            <Field label="Minutes">
              <Input type="number" min={1} value={logMinutes} onChange={(e) => setLogMinutes(e.target.value)} required />
            </Field>
          </div>
          <Field label="Key takeaway (optional)">
            <Textarea rows={2} value={logNote} onChange={(e) => setLogNote(e.target.value)} placeholder="One line worth remembering..." />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpenLogRead(false)}>Cancel</Button>
            <Button type="submit">Save session</Button>
          </div>
        </form>
      </Dialog>

      {/* Log External Typing Dialog */}
      <Dialog open={openLogType} onClose={() => setOpenLogType(false)} title="Log typing session" size="sm">
        <form onSubmit={handleLogExternalTyping} className="space-y-4">
          <Field label="Platform / Mode">
            <Input value={extMode} onChange={(e) => setExtMode(e.target.value)} placeholder="e.g. Monkeytype 60s" />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="WPM">
              <Input type="number" min={1} value={extWpm} onChange={(e) => setExtWpm(e.target.value)} required />
            </Field>
            <Field label="Accuracy %">
              <Input type="number" min={1} max={100} value={extAcc} onChange={(e) => setExtAcc(e.target.value)} required />
            </Field>
            <Field label="Minutes">
              <Input type="number" min={1} value={extMin} onChange={(e) => setExtMin(e.target.value)} required />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpenLogType(false)}>Cancel</Button>
            <Button type="submit">Save session</Button>
          </div>
        </form>
      </Dialog>
      <ConnectBooksDialog open={connectOpen} onClose={() => setConnectOpen(false)} />
    </div>
  );
}
