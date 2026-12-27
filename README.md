<div align="center">

<img src="./public/pledgeon-logo.png" alt="Pledgeon Logo" width="84" />

# Pledgeon

**Calm, focused study space, syllabus tracker & rapid exam planner — Production by Team Alum.**

[![Live App](https://img.shields.io/badge/Live-pledgeon.vercel.app-0044E5?style=for-the-badge)](https://pledgeon.vercel.app/)
[![Companion Timer](https://img.shields.io/badge/Timer-Atlera_Timer-0B1538?style=for-the-badge)](https://atlera-timer.vercel.app/)
[![Team Alum](https://img.shields.io/badge/Built_by-Team_Alum-1D4ED8?style=for-the-badge)](https://team-alum.vercel.app/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=000)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=fff)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=fff)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_RLS-3FCF8E?style=flat-square&logo=supabase&logoColor=000)](https://supabase.com/)

</div>

---

## Overview

**Pledgeon** is a distraction-free, Android-friendly web study space designed for Indian school and competitive exam students. It starts completely fresh (zero fake prefilled data), pairs clean 8-point grid hierarchy with fast daily workflows, syncs progress via Supabase with strict Row Level Security, and hands off focus blocks directly to **[Atlera Timer](https://atlera-timer.vercel.app/)**.

## Supported Exams

| Exam | Subjects |
| :--- | :--- |
| **9th Std** | Mathematics, Science, English, Social Science |
| **10th Std** | Mathematics, Science, English, Social Science |
| **11th JEE** | Mathematics, Physics, Chemistry |
| **12th JEE** | Mathematics, Physics, Chemistry |
| **NEET** | Biology, Physics, Chemistry |
| **CUET** | Mathematics, English, General Test |
| **CLAT** | English, Legal Reasoning, Logical Reasoning |
| **NATA** | Mathematics, Drawing, Aptitude |
| **NDA** | Mathematics, English, General Test |

## Key Features

- **Step-by-step Onboarding**: Minimal returning **Sign in** screen and a guided **3-step new user flow** (`Name → Preferred Exam → Account`) with Google OAuth (PKCE), email/password sign-up, and Guest mode.
- **Progress Overview**: At-a-glance read-only syllabus completion, streak summary, and direct handoffs (`Make your progress →` to weakest subject in Tracker, and `Tasklist` to Today).
- **Daily Tasklist (`Today`)**: Clean, focused 3-task daily pledge card with one-tap **Open in Atlera** handoff.
- **Syllabus Tracker**: 5-step chapter mastery checklist (`Notes`, `Lecture`, `Formula`, `Questions`, `PYQ`), segmented `All | Completed | In progress` filter pills, live streak pill, and `Smart Insight`.
- **Smart Hub (Exam-Tomorrow Planner)**: Instant time presets, exam date/time picker, fast list-view topic entry, automatic priority-weighted time allocation, and one-tap **Open top topic in Atlera**.
- **Study Calendar**: Monthly grid synced with studied days, Smart Hub exam countdown date, manual studied-day toggle, and `Study / Test / Exam` event notes.
- **Streaks & Advancements**: Realistic animated streak flame, study history stamps, Minecraft-style **Advancement Made!** toast notifications with sound effects, 19 badges across `Starter`, `Streak`, `Consistency`, `Mastery`, and `Skills (Coming soon)`, and a reusable 9-slice `MinecraftMessageBox`.
- **Two-Way Atlera Timer Integration**: URL-parameter handoff (`?source=pledgeon&...`) into **[Atlera Timer](https://atlera-timer.vercel.app/)**, syncing completed focus minutes and task completion back to Pledgeon (`?atlera_done=1&...`).
- **Themes & Mobile UX**: Toggle between **Classic** royal-blue and live animated **Minecraft Cherry Blossom** (`<canvas>` full screen on desktop, half-cut `50dvh` fade on Android).
- **Privacy-First Architecture**:
  - Students' **My Enemy** distraction pledge and check-ins are **never synced to the database** — they stay strictly on the user's own device.
  - Admin analytics (`Team Alum Admin`) display **only display names** and aggregate usage stats (no emails, no user IDs, no private pledge text).
  - Row Level Security (`auth.uid() = user_id`) isolates every student's rows.

## Tech Stack

- **Frontend**: React 19, TypeScript 5.7, Vite 8, Tailwind CSS v4
- **Auth & Cloud Sync**: Supabase Auth (Email/Password + Google OAuth PKCE), PostgreSQL with Row Level Security
- **Hosting**: Vercel (SPA routing + immutable cache headers for `/sounds/*`)
- **Companion App**: [Atlera Timer](https://atlera-timer.vercel.app/)
- **SEO**: `robots.txt`, `sitemap.xml`, `llms.txt`, `site.webmanifest`, Open Graph, Twitter Card, and JSON-LD (`WebApplication` + `Organization` + `FAQPage`)

## Project Structure

```text
├── public/
│   ├── pledgeon-logo.png      # Brand mark
│   ├── favicon.png            # Favicon
│   ├── sounds/                # Advancement audio
│   ├── robots.txt             # Search engine crawl rules
│   ├── sitemap.xml            # XML sitemap
│   ├── site.webmanifest       # Web app manifest
│   └── llms.txt               # Structured summary for AI & search bots
├── src/
│   ├── components/            # Login, GooglePickerModal, Setup, UI, Icons, Themes, Minecraft UI
│   ├── views/                 # Progress, Today, Tracker, Calendar, Smart Hub, Streaks, Advancements
│   ├── data/                  # Syllabus, Progress snapshot, Auth state, Smart Plan engine
│   ├── services/              # Supabase client, Cloud sync, Privacy-safe analytics
│   ├── utils/                 # Sound effects
│   ├── App.tsx
│   └── index.css
├── supabase/
│   └── migrations/
│       ├── 0001_pledgeon.sql            # RLS-protected user state, smart plans & calendar tables
│       └── 0002_pledgeon_analytics.sql  # Aggregate analytics & owner-gated moderation RPCs
├── .env.example
├── index.html                 # SEO meta tags, JSON-LD & semantic fallback HTML
└── vercel.json
```

## Local Development

1. **Clone & install**
   ```bash
   git clone https://github.com/sudarshandev-llm/pledgeon.git
   cd pledgeon
   npm install
   ```

2. **Environment variables** *(optional — falls back cleanly to local browser mode without keys)*
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase project's **Project URL** and **publishable / anon key**:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   ```

3. **Run database migrations** *(if using Supabase)*
   Execute `supabase/migrations/0001_pledgeon.sql` and `supabase/migrations/0002_pledgeon_analytics.sql` in your Supabase SQL Editor.

4. **Start dev server**
   ```bash
   npm run dev
   ```

5. **Type-check & production build**
   ```bash
   npx tsc --noEmit && npm run build
   ```

## Links

- **Live App**: https://pledgeon.vercel.app/
- **Atlera Timer**: https://atlera-timer.vercel.app/
- **Team Alum**: https://team-alum.vercel.app/
- **Source**: https://github.com/sudarshandev-llm/pledgeon

---

<p align="center">
  © 2026 <strong>Pledgeon</strong> · Production by <strong>Team Alum</strong>
</p>
