<div align="center">
  <img src="./docs/grit-banner.svg" alt="Grit — Daily Study & Habit Log" width="100%" />

  <p><strong>A quieter way to build focus, one day at a time.</strong></p>

  <p>
    <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-18-20232a?logo=react&logoColor=61dafb" alt="React 18" /></a>
    <a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white" alt="Vite 6" /></a>
    <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" alt="Strict TypeScript" /></a>
    <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-3-06b6d4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 3" /></a>
    <img src="https://img.shields.io/badge/Storage-local--first-829675" alt="Local-first storage" />
  </p>
</div>

Grit is a personal study timer and habit log designed to make it easier to put your phone down, focus on one thing, and keep showing up. It is a single-page React app with **no account, no backend, and no server-side database**: your study records and preferences are saved in your browser.

> **Your data stays in your browser.** Hosting Grit on Vercel serves the app, but does not sync your data to Vercel or between devices. See [Privacy and data](#privacy-and-data) before deploying.

## Contents

- [What Grit does](#what-grit-does)
- [Getting started](#getting-started)
- [Deploy to Vercel](#deploy-to-vercel)
- [Privacy and data](#privacy-and-data)
- [Technology](#technology)
- [Project structure](#project-structure)
- [Development notes](#development-notes)

## What Grit does

### Focus timer

- Start a focused session for **25, 50, or 90 minutes** and associate it with a subject.
- Pause, resume, finish, or discard a session.
- Measure elapsed time using clock timestamps, so time continues to be accounted for when the page is in the background or the browser is busy.
- See a gentle indicator when you leave the active browser tab during a session.
- Review saved sessions, or add, edit, and delete study time manually.

### Subjects and study log

- Create subjects with names and colors, then edit or delete them in Settings.
- Review each session's subject, date, duration, and optional note.
- Editing or deleting a subject is handled in Settings; deleting a subject also removes its linked study sessions after confirmation.

### Habits and consistency

- Add daily habits and check them off as you complete them.
- Track a 14-day habit calendar, current streaks, and optional notes about what might make a habit easier.
- See your study consistency in the dashboard and in a 16-week heatmap.

### Dashboard and insights

- See today's study total, daily-goal progress, current study streak, and habit check-in.
- Set a daily study goal from **1 to 12 whole hours** in Settings.
- Explore study-time charts for the last 7, 30, or 90 days.
- Review subject time with a breakdown chart and chart tooltips.

### Your space and backups

- Add or change the name shown in your Grit space.
- Export your app data to a JSON backup and import it later.
- Load sample data to explore the charts, then clear the sample data when you're done.
- Clear all locally saved data from Settings.

## Getting started

### Requirements

- Node.js 20 or later
- npm

### Run locally

```bash
git clone https://github.com/YOUR_USERNAME/grit.git
cd grit
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### Build and preview

```bash
npm run build
npm run preview
```

The production files are generated in `dist/`. The build runs the TypeScript project check before bundling the app.

## Deploy to Vercel

Grit is a client-side Vite app, so Vercel can build and serve it as a static site. **No backend, database, environment variables, or secrets are required.**

### 1. Push the project to GitHub

Create a GitHub repository named `grit`, then run these commands from the project folder. Replace `YOUR_USERNAME` with your GitHub username:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/grit.git
git push -u origin main
```

If Git is already initialized, skip `git init`. If you already have an `origin` remote, update it instead of adding it again.

### 2. Import the repository in Vercel

1. Sign in to [Vercel](https://vercel.com/) and choose **Add New → Project**.
2. Connect GitHub if prompted, then import the `grit` repository.
3. Use these project settings:

   | Setting | Value |
   | --- | --- |
   | Framework Preset | Vite |
   | Root Directory | `./` |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |
   | Install Command | `npm install` |
   | Environment Variables | None |

4. Choose **Deploy**. Vercel will install dependencies, build the app, and provide a hosted URL.

### 3. Keep it up to date

After the initial deployment, push changes to the connected GitHub branch. Vercel will build and deploy the updated site automatically. You can optionally attach a custom domain in the Vercel project settings.

> **Important:** Your `localhost` data and your deployed site's data belong to different browser origins. To move your data, export a JSON backup from Settings on the old origin and import it on the new one. Each visitor's browser has its own local data; this is not a shared or synchronized account.

## Privacy and data

- Grit stores app state in the browser's `localStorage` under the versioned key `grit_state_v1`.
- There is no Grit API, authentication flow, database, or cross-device sync.
- Browser storage is tied to the site origin and browser profile. Clearing site data or using a different browser/device may make that data unavailable.
- Use **Export JSON** in Settings to keep a backup. Treat the backup as private: it contains your study and habit records.
- Vercel hosts the static app files; it does not receive Grit's local study records through the app.
- A deployed site is publicly reachable unless you configure access restrictions separately. Do not rely on browser storage as protection for sensitive information, especially on a shared device.

## Technology

- **React 18** and **TypeScript** with strict type checking
- **Vite** for local development and production builds
- **Tailwind CSS** with CSS-variable-based design tokens
- **Recharts** for study analytics
- **Framer Motion** for interface motion
- **Lucide React** for icons
- **React Context + `useReducer`** for app state
- **Browser `localStorage`** for persistence and JSON files for portable backups

## Project structure

```text
src/
├── components/
│   ├── analytics/    # Study charts, subject breakdown, consistency heatmap
│   ├── dashboard/    # Daily overview and progress
│   ├── habits/       # Habit check-ins and consistency
│   ├── layout/       # App shell and navigation
│   ├── settings/     # Personalization, subjects, goals, backups
│   ├── timer/        # Focus timer and editable session log
│   └── ui/           # Shared interface primitives
├── hooks/            # Timer, tab visibility, and local-storage hooks
├── store/            # App context, reducer, and persistence
├── types/            # Shared TypeScript state and model types
├── utils/            # Date/time, goal, and sample-data helpers
├── App.tsx
└── main.tsx
docs/
└── grit-banner.svg   # Animated README banner
```

## Development notes

- `npm run dev` starts the Vite development server.
- `npm run build` runs `tsc -b` and creates the production bundle.
- `npm run preview` serves the production bundle locally for a final check.
- There are currently no environment variables to configure.
- The project does not include a `LICENSE` file yet; add one before presenting the project as open source under a particular license.