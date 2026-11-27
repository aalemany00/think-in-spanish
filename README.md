# Think in Spanish

A Spanish-learning site: reading, writing, and speaking practice, a dialect
picker (Mexican / Spain / Puerto Rican to start), spaced repetition built
from your own mistakes, and a toggleable AI tutor. See `CLAUDE.md` for the
design reasoning and architecture.

## Run locally

```bash
npm install
npm run dev
```

## Setup (one-time, do this yourself)

Not needed yet for the current scaffold-only state. Once accounts/sync and
the AI tutor are built, this section will cover:

1. Creating a free [Firebase](https://firebase.google.com/) project
   (Authentication + Firestore), same as the other artifacts.
2. Getting a free [Groq](https://console.groq.com/) API key for the tutor.
3. (Optional, later) A Google AI Studio key if you want to opt in to the
   higher-quality Gemini mode.

## Deploy

Push to a GitHub repo and enable GitHub Pages, same as the other artifacts.

## Status

See `LOG.md` for the plans/changes log.
