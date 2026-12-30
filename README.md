<div align="center">
  <img src="./public/pledgeon-logo.png" alt="Pledgeon Logo" width="84" />
  <h1>Pledgeon</h1>
  <p>Focused study space, syllabus tracker, and exam planner for Indian board and entrance exam students.</p>
</div>

**Live Demo:** [https://pledgeon.vercel.app/](https://pledgeon.vercel.app/) · **Companion Timer:** [Atlera Timer](https://atlera-timer.vercel.app/) · **Team Site:** [https://team-alum.vercel.app](https://team-alum.vercel.app)

> **Screenshot:** _Add a full workspace screenshot here._

---

## Features

- **Supported Exams**: 9th Std, 10th Std, 11th JEE, 12th JEE, NEET, CUET, CLAT, NATA, and NDA.
- **Guided Onboarding**: Sign in with Google Identity Services (`signInWithIdToken`), email/password via Supabase Auth, or Guest mode.
- **Daily Tasklist (`Today`)**: Focused 3-task daily pledge card with one-tap **Open in Atlera** handoff.
- **Syllabus Tracker**: 5-step chapter mastery checklist (`Notes`, `Lecture`, `Formula`, `Questions`, `PYQ`), filter pills, streak indicator, and Smart Insight.
- **Smart Hub (Exam-Tomorrow Planner)**: Time presets, exam date/time picker, priority-weighted time allocation, and direct Atlera launch.
- **Study Calendar & Streaks**: Monthly grid, studied-day toggle, exam countdown notes, and advancement badges.
- **Two-Way Atlera Timer Integration**: Passes focus tasks to Atlera Timer via URL parameters and syncs completed sessions back.
- **Privacy-First Local Pledge**: Personal distraction pledge data stays strictly on the user's device and is not synced to the database.
- **Themes**: Classic and animated Cherry Blossom canvas theme.

## Tech Stack

- **Frontend:** React 19, TypeScript 5.7, Vite, Tailwind CSS v4
- **Auth & Database:** Supabase Auth and PostgreSQL with Row Level Security (`auth.uid() = user_id`)
- **Formatting:** `oxfmt`
- **Hosting:** Vercel (SPA routing configured via `vercel.json`)

## System Architecture

```mermaid
flowchart LR
    U[Student Browser: React 19 + TS SPA] -->|Auth & Sync| SB[(Supabase Auth + Postgres RLS)]
    U -->|Local Only| LS[(Device LocalStorage<br/>Personal Pledge & Offline State)]
    U <-->|URL Parameter Handoff| AT[Atlera Timer]
```

## Getting Started

```bash
npm install
npm run dev
```

Build and preview production output:

```bash
npm run build
npm run preview
```

Format code:

```bash
npm run format
```

## What I Learned

_To be added by Sudarshan Hadmode._

## Credits

Created by Sudarshan Hadmode.

## License

License choice pending confirmation (see Phase 3 review).
