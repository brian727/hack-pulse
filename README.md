# Hack Pulse

An automated cybersecurity incident dashboard that ingests security news RSS feeds, classifies and deduplicates breach reports using the Gemini API, and publishes a static visual dashboard via GitHub Pages.

**Live Demo:** [brian727.github.io/hack-pulse](https://brian727.github.io/hack-pulse/)

---

## Architecture & Data Pipeline

Hack Pulse runs a **static, git-backed ingestion pipeline** automated through GitHub Actions:

1. **Scheduled Ingestion (`update.yml`)** — Runs every 6 hours (`cron: "0 */6 * * *"`), validates the `GEMINI_API_KEY` secret with a fail-fast guard step, and executes `npm run ingest`.
2. **Parse, Classify & Deduplicate (`src/ingest.ts`)** — Fetches recent articles via `rss-parser`, structures each incident (victim, industry, attack type, summary, source links) using `@google/genai` (`gemini-3.5-flash-lite`), and writes the deduplicated dataset to `data/incidents.json`.
3. **Commit & Automated Deploy (`deploy.yml`)** — Updated snapshots commit directly back to `main`, automatically triggering an Astro static build and deployment to GitHub Pages.

## Data Sources

Incidents are aggregated from the following public cybersecurity RSS feeds. Every dashboard entry links directly back to the original reporting outlet(s) for verification:

| Source | Focus |
| :--- | :--- |
| **[BleepingComputer](https://www.bleepingcomputer.com/)** | Breaking breaches, ransomware, and malware news |
| **[The Hacker News](https://thehackernews.com/)** | Vulnerabilities, cyberattacks, and threat intelligence |
| **[Krebs on Security](https://krebsonsecurity.com/)** | Investigative cybersecurity and cybercrime reporting |

*(Update or expand this table to match the exact RSS feed URLs configured in `src/ingest.ts`.)*

## Key Features

- **Interactive Visualizations** — Client-side **Chart.js** horizontal bar chart (incidents by industry) and doughnut chart (attack-type breakdown).
- **Click-to-Filter Feed** — Clicking an industry bar dynamically filters the incident cards below with no page reloads.
- **Multi-Source Attribution** — Deduplicated incident cards link to every source outlet covering the same event.
- **CI/CD Guardrails** — Fail-fast secret validation, conditional commits (only writes when new data is detected), and decoupled ingest/deploy workflows.

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Ingestion & Typing** | Node.js, TypeScript (`tsx`), `rss-parser` |
| **AI Classification** | Google GenAI SDK (`@google/genai`, `gemini-3.5-flash-lite`) |
| **Frontend** | Astro, Tailwind CSS v4 (`@tailwindcss/vite`), Chart.js |
| **Automation & Hosting** | GitHub Actions, GitHub Pages |

## Project Structure

```text
├── .github/workflows/
│   ├── update.yml          # Scheduled RSS ingestion + conditional commit
│   └── deploy.yml          # Astro build + GitHub Pages deployment
├── data/
│   └── incidents.json      # Structured, deduplicated incident store
├── src/
│   ├── ingest.ts           # RSS fetching, Gemini classification, JSON persistence
│   ├── types.ts            # Shared Incident TypeScript interfaces
│   ├── styles/
│   │   └── global.css      # Tailwind v4 entry point
│   └── pages/
│       └── index.astro     # Static dashboard & Chart.js client logic
└── astro.config.mjs        # GitHub Pages site/base & Vite Tailwind config