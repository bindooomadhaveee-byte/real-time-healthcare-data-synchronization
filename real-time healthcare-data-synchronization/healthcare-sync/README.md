# HealthSync — Real-Time Healthcare Data Synchronization

A fully client-side healthcare dashboard that simulates real-time patient vitals monitoring, alert management, and system sync status.

## Project structure

```
healthcare-sync/
├── index.html        ← Main dashboard
├── css/
│   └── style.css     ← All styles (light + dark mode)
├── js/
│   └── app.js        ← Live data simulation & Chart.js chart
└── README.md
```

## Features

- **Live vitals** — Heart rate, SpO₂, BP, temperature, respiratory rate, blood glucose update every 1.5 s
- **Rolling ECG chart** — 30-second heart rate trend via Chart.js
- **Alert feed** — Critical → warning → info → resolved, with room and doctor info
- **Sync status panel** — Per-system progress bars (EMR, Lab, PACS, Device telemetry)
- **Force sync** — Button resets PACS progress and triggers a resync cycle
- **Dark mode** — Fully automatic via `prefers-color-scheme`
- **Responsive** — Two-column layout collapses to single column on narrow screens

## How to run

Open `index.html` directly in any modern browser — no build step or server required.

For a local dev server (optional, eliminates any CORS edge cases):

```bash
npx serve .
# or
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## External dependencies (CDN)

| Library | Version | Purpose |
|---------|---------|---------|
| Chart.js | 4.4.1 | Heart rate trend chart |
| Tabler Icons | latest | UI icons |

Both load from CDN — an internet connection is required on first load. Subsequent visits use the browser cache.

## Extending

- **Real data**: Replace the `setInterval` simulation in `app.js` with WebSocket messages or SSE from your backend.
- **More patients**: Duplicate a `.patient-row` block in `index.html` and add matching vitals logic in `app.js`.
- **HL7/FHIR**: Connect the sync log to a real FHIR R4 endpoint and update `kpiSynced` from actual record counts.
