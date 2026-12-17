import React, { useEffect, useState } from "react";
import { HeartHandshake, Pause, Play, RotateCcw, Sparkles, Wind } from "lucide-react";
import { useCadenceStore } from "@/lib/store";
import { cn, todayKey } from "@/lib/utils";
import { Badge, Button, Card, Field, Textarea, useToast } from "@/components/ui/primitives";

const MOOD_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: "Heavy",
  2: "Low",
  3: "Steady",
  4: "Calm",
  5: "Radiant",
};

const EMOTION_TAGS = ["Calm", "Focused", "Grateful", "Tired", "Overwhelmed", "Hopeful", "Restless"];

const GROUNDING_PRINCIPLES = [
  {
    title: "Separate your tasks",
    body: "Ask: Is this within my control right now? Focus only on your own actions today.",
  },
  {
    title: "5-4-3-2-1 Sensory Reset",
    body: "Name 5 things you see, 4 you feel, 3 you hear, 2 you smell, and 1 you taste when anxious.",
  },
  {
    title: "Protect the first 30 minutes",
    body: "Drink water, breathe, and read a few pages before opening email or social feeds.",
  },
];

export function WellnessPage() {
  const { state, update } = useCadenceStore();
  const toast = useToast();
  const today = todayKey();

  const existingToday = state.moodEntries.find((m) => m.date === today);
  const [score, setScore] = useState<1 | 2 | 3 | 4 | 5>(existingToday?.score || 4);
  const [tags, setTags] = useState<string[]>(existingToday?.tags || ["Calm"]);
  const [gratitude, setGratitude] = useState(existingToday?.gratitude || "");
  const [reflection, setReflection] = useState(existingToday?.reflection || "");

  // Guided breathing (Box Breathing: 4s inhale, 4s hold, 4s exhale, 4s hold)
  const [breathingActive, setBreathingActive] = useState(false);
  const [sec, setSec] = useState(0);

  useEffect(() => {
    if (!breathingActive) return;
    const id = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [breathingActive]);

  const cyclePos = sec % 16;
  const phase =
    cyclePos < 4
      ? { label: "Inhale slowly", count: 4 - cyclePos, scale: "scale-110" }
      : cyclePos < 8
      ? { label: "Hold gently", count: 8 - cyclePos, scale: "scale-110" }
      : cyclePos < 12
      ? { label: "Exhale completely", count: 12 - cyclePos, scale: "scale-90" }
      : { label: "Rest & hold", count: 16 - cyclePos, scale: "scale-90" };

  const toggleTag = (tag: string) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const saveCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    update((prev) => {
      const rest = prev.moodEntries.filter((m) => m.date !== today);
      return {
        ...prev,
        moodEntries: [
          {
            id: existingToday?.id || `m_${Date.now()}`,
            date: today,
            score,
            tags,
            gratitude: gratitude.trim(),
            reflection: reflection.trim(),
          },
          ...rest,
        ],
      };
    });
    toast("Mental health check-in saved");
  };

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
          Mental Health &amp; Stillness
        </p>
        <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.025em]">Mind Sanctuary</h1>
        <p className="mt-1 text-sm text-ink-soft dark:text-white/55">
          Slow your nervous system, check in honestly, and carry one quiet thought forward.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
        {/* Guided Box Breathing */}
        <Card className="flex flex-col items-center justify-between text-center">
          <div className="w-full text-left">
            <div className="flex items-center gap-2">
              <Wind className="h-4 w-4 text-accent dark:text-sage" />
              <h2 className="text-base font-semibold">Box Breathing (4-4-4-4)</h2>
            </div>
            <p className="mt-1 text-xs text-ink-soft dark:text-white/55">
              2 minutes resets cortisol and sharpens focus.
            </p>
          </div>

          <div className="my-8 flex flex-col items-center">
            <div
              className={cn(
                "flex h-40 w-40 items-center justify-center rounded-full border-2 border-accent/40 bg-accent-soft/60 transition-transform duration-1000 ease-in-out dark:border-sage/40 dark:bg-accent/20",
                breathingActive ? phase.scale : "scale-100"
              )}
            >
              <div>
                <p className="tnum text-3xl font-semibold text-accent dark:text-sage">
                  {breathingActive ? phase.count : "4"}
                </p>
                <p className="mt-1 text-xs font-medium text-ink dark:text-white/85">
                  {breathingActive ? phase.label : "Ready"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setBreathingActive((v) => !v)}
              variant={breathingActive ? "secondary" : "accent"}
            >
              {breathingActive ? (
                <>
                  <Pause className="h-4 w-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" /> Start breathing
                </>
              )}
            </Button>
            {sec > 0 && (
              <Button
                variant="ghost"
                onClick={() => {
                  setBreathingActive(false);
                  setSec(0);
                }}
              >
                <RotateCcw className="h-4 w-4" /> Reset
              </Button>
            )}
          </div>
        </Card>

        {/* Daily Mood & Gratitude Check-in */}
        <Card>
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-4 w-4 text-accent dark:text-sage" />
            <h2 className="text-base font-semibold">Daily Mood &amp; Reflection</h2>
          </div>

          <form onSubmit={saveCheckIn} className="mt-5 space-y-5">
            <div>
              <span className="text-[13px] font-medium">How does your mind feel today?</span>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {([1, 2, 3, 4, 5] as const).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setScore(val)}
                    className={cn(
                      "rounded-xl border py-2.5 text-center transition",
                      score === val
                        ? "border-accent bg-accent text-white"
                        : "border-line bg-paper/60 text-ink hover:border-ink/30 dark:border-night-line dark:bg-night/50 dark:text-white/80"
                    )}
                  >
                    <p className="tnum text-base font-semibold">{val}</p>
                    <p className="text-[11px] opacity-80">{MOOD_LABELS[val]}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[13px] font-medium">Tags</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {EMOTION_TAGS.map((tag) => {
                  const active = tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={cn(
                        "rounded-lg border px-3 py-1 text-xs font-medium transition",
                        active
                          ? "border-accent bg-accent-soft text-accent dark:border-sage/50 dark:bg-accent/30 dark:text-sage"
                          : "border-line text-ink-soft hover:text-ink dark:border-night-line dark:text-white/60"
                      )}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <Field label="One thing I'm grateful for today">
              <Textarea
                rows={2}
                value={gratitude}
                onChange={(e) => setGratitude(e.target.value)}
                placeholder="A quiet cup of tea, a good chapter, a kind message..."
              />
            </Field>

            <Field label="What would make today feel gentle and complete?">
              <Textarea
                rows={2}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Finish one meaningful task and step away from screens by 10 PM."
              />
            </Field>

            <Button type="submit" className="w-full sm:w-auto">
              <Sparkles className="h-4 w-4" /> Save check-in
            </Button>
          </form>
        </Card>
      </div>

      {/* Grounding Principles */}
      <section className="grid gap-4 md:grid-cols-3">
        {GROUNDING_PRINCIPLES.map((p) => (
          <Card key={p.title}>
            <Badge variant="accent">Practice</Badge>
            <h3 className="mt-3 font-serif text-lg font-medium">{p.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft dark:text-white/60">{p.body}</p>
          </Card>
        ))}
      </section>

      {/* Past Check-ins */}
      {state.moodEntries.length > 0 && (
        <Card>
          <h2 className="text-base font-semibold">Recent Check-ins</h2>
          <div className="mt-4 divide-y divide-line dark:divide-night-line">
            {state.moodEntries.map((entry) => (
              <div key={entry.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="accent">Mood {entry.score}/5 ({MOOD_LABELS[entry.score]})</Badge>
                    {entry.tags.map((t) => (
                      <Badge key={t}>{t}</Badge>
                    ))}
                  </div>
                  <span className="tnum text-xs text-ink-faint dark:text-white/40">{entry.date}</span>
                </div>
                {entry.gratitude && (
                  <p className="mt-2 font-serif text-[15px] italic text-ink dark:text-white/85">
                    &ldquo;{entry.gratitude}&rdquo;
                  </p>
                )}
                {entry.reflection && (
                  <p className="mt-1 text-xs text-ink-soft dark:text-white/60">{entry.reflection}</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
