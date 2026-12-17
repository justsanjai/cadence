import React, { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { RoutinePeriod, useCadenceStore } from "@/lib/store";
import { cn, todayKey } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  Dialog,
  Field,
  IconButton,
  Input,
  ProgressBar,
  Select,
  useToast,
} from "@/components/ui/primitives";

const PERIODS: { key: RoutinePeriod; label: string; subtitle: string }[] = [
  { key: "morning", label: "Morning", subtitle: "Ground yourself before opening messages" },
  { key: "afternoon", label: "Afternoon", subtitle: "Deep work, nourishment & movement" },
  { key: "evening", label: "Evening", subtitle: "Reflect, unplug & prepare for rest" },
];

export function RoutinePage() {
  const { state, update } = useCadenceStore();
  const toast = useToast();
  const today = todayKey();

  const [openAdd, setOpenAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("09:00");
  const [period, setPeriod] = useState<RoutinePeriod>("morning");

  const doneCount = state.routine.filter((r) => r.completedDates.includes(today)).length;
  const totalCount = state.routine.length;
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  const toggleItem = (id: string) => {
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

  const removeItem = (id: string) => {
    update((prev) => ({
      ...prev,
      routine: prev.routine.filter((r) => r.id !== id),
    }));
    toast("Routine block removed");
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    update((prev) => ({
      ...prev,
      routine: [
        ...prev.routine,
        {
          id: `r_${Date.now()}`,
          title: title.trim(),
          time,
          period,
          completedDates: [],
        },
      ].sort((a, b) => a.time.localeCompare(b.time)),
    }));
    setTitle("");
    setOpenAdd(false);
    toast("Added to your daily routine");
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
            Proper Routine
          </p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.025em]">Daily Rhythm</h1>
          <p className="mt-1 text-sm text-ink-soft dark:text-white/55">
            Consistent small blocks keep your reading, typing, meals, and mind steady.
          </p>
        </div>
        <Button onClick={() => setOpenAdd(true)}>
          <Plus className="h-4 w-4" /> Add routine block
        </Button>
      </header>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Today&apos;s completion</p>
            <p className="tnum mt-0.5 text-2xl font-semibold">
              {doneCount} / {totalCount} blocks
            </p>
          </div>
          <Badge variant={pct === 100 ? "success" : "accent"}>{pct}% complete</Badge>
        </div>
        <ProgressBar value={pct} className="mt-4" />
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {PERIODS.map(({ key, label, subtitle }) => {
          const items = state.routine
            .filter((r) => r.period === key)
            .sort((a, b) => a.time.localeCompare(b.time));
          const periodDone = items.filter((r) => r.completedDates.includes(today)).length;

          return (
            <Card key={key} className="flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold">{label}</h2>
                  <p className="mt-0.5 text-xs text-ink-soft dark:text-white/50">{subtitle}</p>
                </div>
                <span className="tnum text-xs font-medium text-ink-soft dark:text-white/50">
                  {periodDone}/{items.length}
                </span>
              </div>

              <div className="mt-4 flex-1 space-y-2">
                {items.map((item) => {
                  const done = item.completedDates.includes(today);
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition",
                        done
                          ? "border-line/60 bg-paper/70 text-ink-soft dark:border-night-line dark:bg-night/50 dark:text-white/45"
                          : "border-line bg-surface dark:border-night-line dark:bg-night-raised"
                      )}
                    >
                      <button
                        onClick={() => toggleItem(item.id)}
                        className="flex flex-1 items-center gap-2.5 text-left"
                      >
                        <span
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition",
                            done ? "border-accent bg-accent text-white" : "border-line dark:border-night-line"
                          )}
                        >
                          {done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                        </span>
                        <span className={cn("flex-1 text-sm font-medium", done && "line-through")}>
                          {item.title}
                        </span>
                      </button>
                      <span className="tnum text-xs text-ink-faint dark:text-white/40">{item.time}</span>
                      <IconButton
                        label="Delete routine block"
                        onClick={() => removeItem(item.id)}
                        className="h-7 w-7 opacity-0 transition group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </IconButton>
                    </div>
                  );
                })}
                {items.length === 0 && (
                  <p className="py-6 text-center text-xs text-ink-soft dark:text-white/50">
                    No blocks in {label.toLowerCase()} yet.
                  </p>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Dialog open={openAdd} onClose={() => setOpenAdd(false)} title="Add routine block" size="sm">
        <form onSubmit={handleAdd} className="space-y-4">
          <Field label="Activity">
            <Input
              placeholder="e.g. 20 min reading before sleep"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Time">
              <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
            </Field>
            <Field label="Period">
              <Select value={period} onChange={(e) => setPeriod(e.target.value as RoutinePeriod)}>
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
                <option value="evening">Evening</option>
              </Select>
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpenAdd(false)}>
              Cancel
            </Button>
            <Button type="submit">Add block</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
