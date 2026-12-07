<h1 align="center">Welcome to Живая речь 👋</h1>
<p>
  <a href="https://github.com/cryptoblinx/zhivaya-rech/graphs/commit-activity" target="_blank">
    <img alt="Maintenance" src="https://img.shields.io/badge/Maintained%3F-yes-green.svg" />
  </a>
  <a href="LICENSE" target="_blank">
    <img alt="License: PolyForm Noncommercial 1.0.0" src="https://img.shields.io/github/license/cryptoblinx/zhivaya-rech" />
  </a>
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-PWA-blue.svg" />
</p>

> A personal Russian study app (A1 to A2) for the iPhone: spaced repetition, pronunciation practice and a book-grounded AI voice tutor.

A personal Russian-learning app (A1 → A2) I built for myself, following the study plan of the textbook «Живая речь. A1». It's an installable PWA designed for the iPhone, with spaced repetition, the book's exercises, pronunciation practice with speech recognition, graded Tolstoy readers and an AI tutor you can talk to.

> **Personal, non-commercial project.** Not affiliated with the textbook, its authors or its publisher. The code is licensed for non-commercial use only, and the textbook-derived content is not licensed at all. See [NOTICE.md](NOTICE.md) and [LICENSE](LICENSE).

## Features

- **Spaced repetition** with [FSRS](https://github.com/open-spaced-repetition/ts-fsrs): learn new words in short drills (recognize, listen, type), then review them when they are due.
- **Book units and exercises**: grammar summaries, tables, examples, vocabulary and the exercises of each unit, with instant checking and a log of every wrong answer.
- **Speak (shadowing)**: listen to a phrase, repeat it, record yourself. The phone's speech recognizer checks which words were understood, maps the misses to typical sound problems (ы/и, soft consonants, voicing…) and builds a list of trouble words. Recordings never leave the device.
- **AI tutor** (Claude, through a Cloudflare Pages Function):
  - Grounded in the book: it only uses grammar and vocabulary taught up to the current unit.
  - Knows your weak spots (recent mistakes, forgotten flashcards, mispronounced words) and drills them.
  - Voice mode: dictate in Russian, English or Spanish, and hear replies read aloud (Russian voice for Russian, English voice for the rest).
- **Reader**: public-domain Leo Tolstoy stories with tap-to-translate words, sentence audio and interlinear translation.
- **Progress and motivation**: XP, levels, streaks, achievements, a heatmap, meme reactions.
- **Private by design**:
  - The whole site sits behind a password gate (HMAC cookie).
  - Progress is backed up to Cloudflare KV and restored on any device you log in from.
  - Audio recordings stay on the phone.
- **Offline-first PWA**: a service worker caches the app shell and media.

## Stack

React 19, TypeScript, Vite, Zustand, ts-fsrs, Motion, Cloudflare Pages + Pages Functions + KV, Anthropic API, Web Speech API (recognition and synthesis), IndexedDB, Fish Audio (pre-generated audio).

## Run it locally

```bash
npm install
npm run dev
```

The tutor needs an Anthropic API key in `.env.local` (git-ignored):

```
ANTHROPIC_API_KEY=your-key
```

In development the Pages Functions run inside Vite (see `pagesFunctionsDev` in `vite.config.ts`), with an in-memory stand-in for KV.

## Deploy (Cloudflare Pages)

```bash
npx wrangler kv namespace create zr-sync          # paste the id into wrangler.toml
npx wrangler pages project create zhivaya-rech
npx wrangler pages secret put APP_PASSWORD --project-name zhivaya-rech
npx wrangler pages secret put ANTHROPIC_API_KEY --project-name zhivaya-rech
npm run build
npx wrangler pages deploy
```

Optional: `CHAT_MODEL` overrides the tutor model.

## Project layout

| Path | What it is |
| --- | --- |
| `src/screens/` | App screens: Today, Path, unit view, sessions, Speak, Reader, Tutor, Journey |
| `src/lib/` | SRS store, speech, recognition and pronunciation scoring, learner profile, sync |
| `src/data/` | Course content (see [NOTICE.md](NOTICE.md)) and Tolstoy readers |
| `functions/` | Password gate, tutor endpoint, progress backup endpoint |
| `scripts/` | One-off content pipeline: structuring units, generating audio and illustrations, annotating readers. They expect source material and API keys that are not part of this repo. |

## Author

👤 **cryptoblinx**

* GitHub: [@cryptoblinx](https://github.com/cryptoblinx)

## 🤝 Contributing

Contributions, issues and feature requests are welcome!<br />Feel free to check the [issues page](https://github.com/cryptoblinx/zhivaya-rech/issues).

## Show your support

Give a ⭐️ if this project helped you!

## 📝 License

Source code: [PolyForm Noncommercial 1.0.0](LICENSE), © 2026 codingcatto. Textbook-derived material, memes and other third-party content are **not** covered; see [NOTICE.md](NOTICE.md).

***
_This README was generated with ❤️ by [readme-md-generator](https://github.com/kefranabg/readme-md-generator)_
