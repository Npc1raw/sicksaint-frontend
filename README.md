# SICKSAINT Frontend (Muse AI + Admin Panel)

Vite + React application containing the preserved Muse AI public website and the decoupled `/admin` dashboard.

## Setup & Local Development
```bash
cp .env.example .env
# Local dev default: VITE_API_BASE_URL=http://127.0.0.1:8000/api
npm install
npm run dev
```

## Production Build (Vercel)
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Configured in `vercel.json` so `/admin/*`, `/services/*`, `/catalog`, and `/contact` resolve cleanly on refresh.
- **Required Env Var:** `VITE_API_BASE_URL=https://<your-railway-backend>/api`

## Google Tag Manager (`GTM-5PH3X4ZS`)
- Installed once in `index.html` (`<head>` script + `<body>` `<noscript>` iframe).
- SPA route changes push `page_view`, and inquiry submissions push `generate_lead` via `src/utils/gtm.js`.
- **Verification (after Phase 2 deployment):** Open Tag Assistant (`https://tagassistant.google.com/`), connect your live Vercel URL, and verify `GTM-5PH3X4ZS` fires `page_view` and `generate_lead` without duplicate tags.
