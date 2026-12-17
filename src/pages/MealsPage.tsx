import React, { useState } from "react";
import { Droplets, Edit3, Minus, Plus, Utensils } from "lucide-react";
import { DayMeals, useCadenceStore } from "@/lib/store";
import { cn, DAYS_OF_WEEK, dayOfWeekIndex, todayKey } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  Dialog,
  Field,
  Input,
  ProgressBar,
  Textarea,
  useToast,
} from "@/components/ui/primitives";

export function MealsPage() {
  const { state, update } = useCadenceStore();
  const toast = useToast();
  const today = todayKey();
  const todayName = DAYS_OF_WEEK[dayOfWeekIndex()];

  const [selectedDay, setSelectedDay] = useState<string>(todayName);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<DayMeals>(
    state.weeklyMeals[todayName] || { breakfast: "", lunch: "", snack: "", dinner: "", notes: "" }
  );

  const water = state.waterByDate[today] || 0;
  const waterGoal = state.profile.dailyWaterGoalGlasses;
  const meal = state.weeklyMeals[selectedDay];

  const adjustWater = (delta: number) => {
    update((prev) => ({
      ...prev,
      waterByDate: {
        ...prev.waterByDate,
        [today]: Math.max(0, Math.min(16, (prev.waterByDate[today] || 0) + delta)),
      },
    }));
  };

  const openEditor = () => {
    setDraft(
      state.weeklyMeals[selectedDay] || { breakfast: "", lunch: "", snack: "", dinner: "", notes: "" }
    );
    setEditing(true);
  };

  const saveMeal = (e: React.FormEvent) => {
    e.preventDefault();
    update((prev) => ({
      ...prev,
      weeklyMeals: {
        ...prev.weeklyMeals,
        [selectedDay]: draft,
      },
    }));
    setEditing(false);
    toast(`Updated ${selectedDay}'s meal plan`);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
            Nourishment
          </p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.025em]">What to Eat Each Day</h1>
          <p className="mt-1 text-sm text-ink-soft dark:text-white/55">
            Remove daily decision fatigue with a balanced, editable 7-day meal rhythm.
          </p>
        </div>
        <Button variant="secondary" onClick={openEditor}>
          <Edit3 className="h-4 w-4" /> Edit {selectedDay}
        </Button>
      </header>

      {/* Hydration Card */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent dark:bg-accent/30 dark:text-sage">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Today&apos;s Hydration</p>
              <p className="tnum text-xs text-ink-soft dark:text-white/55">
                {water} of {waterGoal} glasses ({water * 250} ml)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => adjustWater(-1)} aria-label="Decrease water">
              <Minus className="h-3.5 w-3.5" />
            </Button>
            <Button size="sm" onClick={() => adjustWater(1)}>
              <Plus className="h-3.5 w-3.5" /> Add glass
            </Button>
          </div>
        </div>
        <ProgressBar value={(water / waterGoal) * 100} className="mt-4" />
      </Card>

      {/* Day Selector */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {DAYS_OF_WEEK.map((day) => {
          const isToday = day === todayName;
          const isSelected = day === selectedDay;
          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={cn(
                "shrink-0 rounded-xl border px-4 py-2 text-sm font-medium transition",
                isSelected
                  ? "border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-night"
                  : "border-line bg-surface text-ink-soft hover:text-ink dark:border-night-line dark:bg-night-raised dark:text-white/60 dark:hover:text-white"
              )}
            >
              {day}
              {isToday && (
                <span
                  className={cn(
                    "ml-1.5 text-[10px] uppercase tracking-wider",
                    isSelected ? "opacity-75" : "text-accent dark:text-sage"
                  )}
                >
                  · Today
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Meals */}
      {meal ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { label: "Breakfast", time: "08:00", value: meal.breakfast },
            { label: "Lunch", time: "13:00", value: meal.lunch },
            { label: "Evening Snack", time: "17:00", value: meal.snack },
            { label: "Dinner", time: "20:00", value: meal.dinner },
          ].map((slot) => (
            <Card key={slot.label}>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
                  <Utensils className="h-3.5 w-3.5 text-accent dark:text-sage" /> {slot.label}
                </span>
                <Badge>{slot.time}</Badge>
              </div>
              <p className="mt-3 font-serif text-lg leading-snug text-ink dark:text-white/90">{slot.value}</p>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-10">
          <p className="text-sm font-medium">No meal plan saved for {selectedDay} yet</p>
          <p className="mt-1 text-xs text-ink-soft dark:text-white/55">
            Add your real breakfast, lunch, snack, and dinner plan for {selectedDay}.
          </p>
          <Button size="sm" onClick={openEditor} className="mt-4">
            <Edit3 className="h-3.5 w-3.5" /> Plan {selectedDay}&apos;s meals
          </Button>
        </Card>
      )}

      {meal?.notes && (
        <Card className="bg-paper/70 dark:bg-night-raised">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-soft dark:text-white/50">
            Nutrition Note for {selectedDay}
          </p>
          <p className="mt-1.5 text-sm text-ink-soft dark:text-white/75">{meal.notes}</p>
        </Card>
      )}

      <Dialog open={editing} onClose={() => setEditing(false)} title={`Edit ${selectedDay}'s meals`}>
        <form onSubmit={saveMeal} className="space-y-4">
          <Field label="Breakfast">
            <Input
              value={draft.breakfast}
              onChange={(e) => setDraft({ ...draft, breakfast: e.target.value })}
              required
            />
          </Field>
          <Field label="Lunch">
            <Input value={draft.lunch} onChange={(e) => setDraft({ ...draft, lunch: e.target.value })} required />
          </Field>
          <Field label="Evening Snack">
            <Input value={draft.snack} onChange={(e) => setDraft({ ...draft, snack: e.target.value })} required />
          </Field>
          <Field label="Dinner">
            <Input value={draft.dinner} onChange={(e) => setDraft({ ...draft, dinner: e.target.value })} required />
          </Field>
          <Field label="Notes (optional)">
            <Textarea
              rows={2}
              value={draft.notes || ""}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="submit">Save meals</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
