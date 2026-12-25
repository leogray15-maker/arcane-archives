/**
 * Data layer for Arcane Global Monitor
 * 
 * Production rules:
 * - Never expose API keys in frontend
 * - Use Cloudflare Workers / backend proxies for authenticated sources
 * - Always show last-updated and source
 * - Honest unavailable states
 */

import type { MarketQuote, NewsItem } from '../types';
import { DEMO_MARKETS, DEMO_NEWS } from '../data/demo';

const USGS_EARTHQUAKES = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson';

export interface EarthquakeFeature {
  id: string;
  properties: {
    mag: number;
    place: string;
    time: number;
    url: string;
    title: string;
  };
  geometry: {
    coordinates: [number, number, number];
  };
}

export async function fetchEarthquakes(): Promise<EarthquakeFeature[]> {
  try {
    const res = await fetch(USGS_EARTHQUAKES, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`USGS ${res.status}`);
    const data = await res.json();
    return data.features ?? [];
  } catch (e) {
    console.warn('[AGM] USGS earthquakes unavailable', e);
    return [];
  }
}

/**
 * Market quotes — production should proxy Finnhub / Twelve Data / FMP via Worker.
 * This function returns demo data with clear isDemo flag until keys are configured.
 */
export async function fetchMarketQuotes(): Promise<MarketQuote[]> {
  // TODO: Replace with authenticated backend proxy
  // Example: const res = await fetch('/api/markets/quotes');
  return DEMO_MARKETS.map(q => ({
    ...q,
    updatedAt: new Date().toISOString(),
  }));
}

/**
 * News feed — production should use NewsAPI, GDELT DOC 2.0, or curated RSS via Worker.
 */
export async function fetchNewsFeed(): Promise<NewsItem[]> {
  // TODO: Replace with authenticated backend proxy + deduplication
  return DEMO_NEWS;
}

export function formatRelativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function formatPrice(n: number, decimals = 2): string {
  return n.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
