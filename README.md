# Flight Price Recommender — Website

Landing site for the [Flight Price "Buy Now or Wait" predictor](https://github.com/kc-z-e-n/Flight-price-recommender).

Hosted on **Cloudflare Pages**.

## Responsibilities
- Explain the product, supported routes and backtest results
- "Open in Telegram" link to the bot (`https://t.me/<bot>?start=web`)

## Structure
Plain static site — no build step.
```
public/
  index.html   page
  styles.css   styles
  main.js      sets the Telegram bot link (edit TELEGRAM_BOT once the bot exists)
  favicon.svg
```

## Local preview
```bash
python3 -m http.server -d public 8000   # http://localhost:8000
```

## Tests
```bash
npm ci
npx playwright install chromium   # first time only
npm test                          # HTML validation + static checks + browser tests
```
- `lint:html` — html-validate (recommended rules)
- `test:static` — every local file/anchor exists, meta tags present, `TELEGRAM_BOT` is a valid username, example message matches the bot's format
- `test:e2e` — Playwright on desktop + mobile: no console/request errors, no horizontal scroll, bot buttons ("Coming soon" vs t.me link), section links, FAQ

CI (`.github/workflows/ci.yml`) runs all three on every push to `main` and on pull requests.

## Deploy (Cloudflare Pages)
1. Cloudflare dashboard → Workers & Pages → Create → Pages → **Connect to Git** → pick this repo.
2. Framework preset: **None**. Build command: *(empty)*. Build output directory: **`public`**.
3. Deploy. Every push to `main` redeploys; branches get preview URLs.
