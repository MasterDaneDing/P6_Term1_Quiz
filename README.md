# P6 Term 1 Storybook Quiz

Requires Node 22.18+ (runs server.ts natively).

```bash
npm install
npm run dev                 # dev server with Vite, http://localhost:3000
npm run build && npm start  # production
```

Optional: copy `.env.example` to `.env` and set `GEMINI_API_KEY` to enable the
Teacher illustration studio (image regeneration). The quiz works without it.
Set `PORT` to change the port.

## Website (GitHub Pages)

Published from the `gh-pages` branch. To update the live site after changes:
`npm run deploy:pages` (builds and pushes to `gh-pages`).

Live at:
https://masterdaneding.github.io/P6_Term1_Quiz/

The Pages build is static (no Express server), so the Teacher illustration
generator is unavailable there; the quiz itself, grading and PDF export all
run in the browser.
