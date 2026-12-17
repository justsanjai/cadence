# Cadence — Personal Daily OS

A calm, editorial personal operating system for monitoring **Reading & Typing hobbies**, **Daily Routine**, **What to Eat Each Day**, **Mental Health & Stillness**, and **Focused Mails & Notifications** — built with the warm paper/ink/navy design language of [`quiet-growth`](https://github.com/justsanjai/quiet-growth) and ready to deploy on **Vercel**.

## Features

- **Home Dashboard (`/`)** — Daily greeting, today's routine rhythm, reading & typing hobby progress, today's meal plan & hydration, mental health check-in status, and priority mails/notifications.
- **Hobbies Monitor (`/hobbies`)** —
  - **Reading**: Bookshelf progress, page/minute logger, daily reading goal, and takeaway notes.
  - **Typing**: Interactive **Live Typing Studio** (real-time WPM, accuracy %, character-by-character feedback, auto-saved sessions) + external session logger (Monkeytype/Keybr).
- **Daily Routine (`/routine`)** — Morning, Afternoon, and Evening time-blocked habits with daily completion tracking.
- **Meal Planner (`/meals`)** — 7-day editable meal plan (Breakfast, Lunch, Snack, Dinner) + daily hydration tracker.
- **Mental Health Sanctuary (`/wellness`)** — Guided Box Breathing (4-4-4-4) visual pacer, daily mood & emotion check-in, gratitude & reflection journal, and grounding principles.
- **Mails & Notifications (`/inbox`)** — Focused triage for Important mails, Newsletters, Updates, and habit/routine alerts.

## Local Development

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Push this folder (`C:\projects\cadence`) to a new repository under `https://github.com/justsanjai`.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel will automatically detect `vercel.json` (`npm run build` -> `dist`) and deploy it.
