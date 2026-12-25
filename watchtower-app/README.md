# Arcane Global Monitor

**Global intelligence. Market awareness. Strategic insight.**

Private intelligence terminal for [The Arcane Archives](https://arcanearchives.shop).

## What this is

A production-structured React + TypeScript + MapLibre GL JS foundation for the Arcane Global Monitor (Watchtower) module.

### Implemented

- Exact Arcane Archives design system (obsidian, deep purple, lavender, gold)
- Dense multi-panel desktop layout matching portal screenshots
- Interactive MapLibre map (dark basemap, 2D/3D pitch, zoom, reset)
- Toggleable layer catalogue (26 layers)
- Time-range filters (1h → All)
- Live USGS earthquake feed when the Earthquakes layer is enabled
- Trade chokepoint markers with status
- News / Markets / Risk / AI / Energy right panels
- Top market ticker
- Sidebar navigation aligned with existing portal
- Honest DEMO / ILLUSTRATIVE labels on all non-live data
- Modular data layer ready for Cloudflare Workers proxies

### Not yet connected (requires your keys + backend)

- Live news aggregation (NewsAPI / GDELT / curated RSS)
- Live market quotes (Finnhub / Twelve Data / FMP)
- Firebase Auth + membership gating
- AI Analyst with real citations
- Alert system (in-app / browser / Telegram / email)
- PDF briefing generator
- Saved layouts & watchlists in Firestore
- Continuous ingestion jobs

All of the above are scaffolded with clear TODO paths and never pretend to be live.

## Quick start

```bash
cd arcane-global-monitor
npm install
npm run dev
```

Open http://localhost:5173

## Integration into Arcane Archives

1. Copy this folder into your monorepo or serve as a sub-app.
2. Point the existing **Watchtower** sidebar route to this app (or embed via iframe / micro-frontend while you migrate).
3. Replace demo fetchers in `src/lib/api.ts` with calls to your Cloudflare Worker that holds API keys.
4. Wrap routes with your existing Firebase Auth + subscription claims.
5. Persist layer preferences, watchlists and AI reports to Firestore under the member UID.

## Design tokens

| Token | Value |
|-------|-------|
| Obsidian | `#09080D` |
| Deep purple | `#17141F` |
| Arcane lavender | `#B99AFB` |
| Antique gold | `#D6B65B` |
| Primary text | `#EAE6F2` |
| Muted text | `#9690A5` |

## Architecture notes

```
src/
  components/   MapView, RightPanels, Sidebar
  data/         layers catalogue + clearly labelled demo data
  lib/          api.ts (USGS live + demo markets/news)
  styles/       tokens + dense terminal CSS
  types/        shared TypeScript contracts
```

Data integrity rules are enforced in code comments and UI badges. Never remove the DEMO labels until the corresponding live pipeline is verified.

## License

Proprietary — The Arcane Archives. Not for redistribution.
