## Minimal Expense Tracker

A lightweight web app for logging daily spending with on-device persistence. Totals update instantly for today, this week, this month, and across all time.

### Features
- Add expenses with date, category, amount, and optional notes
- Persistent storage via `localStorage` (no backend required)
- Quick totals for common time ranges
- Recent category suggestions and one-click deletion
- Clear-history action to reset the ledger

### Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to use the tracker.

### Production Build

```bash
npm run lint
npm run build
```

### Deployment

The project is ready to deploy on Vercel. Production URL: `https://agentic-42c8f038.vercel.app`.
