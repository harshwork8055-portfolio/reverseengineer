# reverseengineer

Personalized Apple-inspired Bento Grid portfolio & digital garden built with **Vanilla HTML5 + Modular CSS + Native ES Modules** and a **Cloudflare Worker** backend.

## Personalize in One File
Edit `site.config.json` with your name, bio, career timeline, playlists, books, writing, projects, and links, then run:
```bash
npm run build
```

## Run Locally (Full Stack)
```bash
npm run dev
```
Starts the local server at `http://localhost:4321` with `/api/stats`, `/api/activity`, `/api/ratings`, `/api/subscribe`, and `/cdn-cgi/trace`.

## Deploy to Cloudflare Workers
1. Create a KV namespace (`npx wrangler kv namespace create PORTFOLIO_KV`) and update `wrangler.jsonc`.
2. Deploy:
```bash
npm run deploy
```
