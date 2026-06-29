# ⚽ MatchOracle — World Cup 2026 Prediction Markets

AI prediction-market analyst for FIFA World Cup 2026 matches. Enter two teams and a
stage; Claude searches the live web for form, injuries, and odds, then returns
probability estimates, market prices (Polymarket / Kalshi / BetMGM), and edge analysis.

Same engine as the Trader AI app — soccer edition. **Not financial advice.**

## How it's wired (important)

Your Anthropic API key lives **server-side** in a Vercel serverless function
(`api/analyze.js`). The browser never sees it. This is the key difference from
pasting the component straight into a sandbox — a key in browser code would be
public on a deployed site.

```
src/App.jsx   →  fetch("/api/analyze")  →  api/analyze.js  →  Anthropic API
```

## Deploy to Vercel (fastest path)

1. Push this folder to a GitHub repo.
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
   Vercel auto-detects Vite; no build config needed.
3. In **Project Settings → Environment Variables**, add:
   - `ANTHROPIC_API_KEY` = your key from console.anthropic.com
4. Deploy. Done.

Or from the CLI:

```powershell
npm i -g vercel
vercel            # link & deploy a preview
vercel env add ANTHROPIC_API_KEY   # paste your key
vercel --prod     # ship to production
```

## Run locally

The frontend and the serverless function run together via `vercel dev`:

```powershell
npm install
npm i -g vercel
# put your key in .env.local  (copy from .env.example)
vercel dev        # serves frontend + /api on http://localhost:3000
```

(If you only run `npm run dev`, the Vite proxy forwards `/api` to a `vercel dev`
on port 3000, so run both — easiest is just `vercel dev`.)

## Notes

- Model is `claude-sonnet-4-6` in `api/analyze.js` — fast and cheap with web search.
  Bump to `claude-opus-4-8` there if you want max quality.
- Web search costs apply per request (the `web_search` tool). Watch your usage.
- Edit `SYSTEM_PROMPT` in `api/analyze.js` to change what the model returns.
