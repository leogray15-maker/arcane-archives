/**
 * DEMO / ILLUSTRATIVE DATA
 * Clearly labelled. Replace with live API responses in production.
 * Never present as live intelligence.
 */
import type { NewsItem, MarketQuote, CountryRisk, RiskIndex, AIInsight, Chokepoint } from '../types';

export const DEMO_NEWS: NewsItem[] = [
  {
    id: 'n1',
    headline: 'Christmas ceasefire between Russia and Ukraine enters second day amid mutual accusations of minor violations',
    publisher: 'Multiple sources',
    publishedAt: new Date(Date.now() - 3600000).toISOString(),
    country: 'Ukraine',
    category: 'Geopolitics',
    tags: ['conflict', 'alert'],
    credibility: 85,
    importance: 'high',
    lat: 50.45,
    lon: 30.52,
    isDemo: true,
  },
  {
    id: 'n2',
    headline: 'Russian attacks reported in Ukraine amid claims of Christmas truce violations — 2 killed, 10 injured (local reports)',
    publisher: 'Wire services',
    publishedAt: new Date(Date.now() - 7200000).toISOString(),
    country: 'Ukraine',
    category: 'Geopolitics',
    tags: ['conflict', 'alert'],
    credibility: 78,
    importance: 'high',
    lat: 46.63,
    lon: 32.61,
    isDemo: true,
  },
  {
    id: 'n3',
    headline: 'Christmas Eve storms bring flight chaos and flood warnings across parts of the US',
    publisher: 'Weather agencies',
    publishedAt: new Date(Date.now() - 46800000).toISOString(),
    country: 'United States',
    category: 'Natural disasters',
    tags: ['disaster'],
    credibility: 90,
    importance: 'medium',
    lat: 39.8,
    lon: -98.5,
    isDemo: true,
  },
  {
    id: 'n4',
    headline: 'Finland says object it shot down was likely a Russian cruise missile (official statement)',
    publisher: 'Official / Wire',
    publishedAt: new Date(Date.now() - 3000000).toISOString(),
    country: 'Finland',
    category: 'Geopolitics',
    tags: ['conflict', 'alert'],
    credibility: 88,
    importance: 'high',
    lat: 60.17,
    lon: 24.94,
    isDemo: true,
  },
  {
    id: 'n5',
    headline: 'Yemeni government forces and Houthi activity reported in Taiz area (local monitoring)',
    publisher: 'Regional monitoring',
    publishedAt: new Date(Date.now() - 1920000).toISOString(),
    country: 'Yemen',
    category: 'Geopolitics',
    tags: ['conflict', 'alert'],
    credibility: 55,
    importance: 'medium',
    lat: 13.58,
    lon: 44.02,
    isDemo: true,
  },
];

export const DEMO_MARKETS: MarketQuote[] = [
  { symbol: 'XAUUSD', name: 'Gold', price: 2642.84, change: 11.2, changePct: 0.42, updatedAt: new Date().toISOString(), source: 'Demo', isLive: false, isDemo: true },
  { symbol: 'XAGUSD', name: 'Silver', price: 29.84, change: -0.05, changePct: -0.18, updatedAt: new Date().toISOString(), source: 'Demo', isLive: false, isDemo: true },
  { symbol: 'BTCUSD', name: 'Bitcoin', price: 49762, change: 1290, changePct: 2.67, updatedAt: new Date().toISOString(), source: 'Demo', isLive: false, isDemo: true },
  { symbol: 'ETHUSD', name: 'Ethereum', price: 1589.6, change: 21.2, changePct: 1.35, updatedAt: new Date().toISOString(), source: 'Demo', isLive: false, isDemo: true },
  { symbol: 'WTI', name: 'WTI Crude', price: 80.87, change: -2.0, changePct: -2.4, updatedAt: new Date().toISOString(), source: 'Demo', isLive: false, isDemo: true },
  { symbol: 'BRENT', name: 'Brent Crude', price: 87.20, change: -6.2, changePct: -6.7, updatedAt: new Date().toISOString(), source: 'Demo', isLive: false, isDemo: true },
  { symbol: 'SPX', name: 'S&P 500', price: 7431, change: 52, changePct: 0.71, updatedAt: new Date().toISOString(), source: 'Demo', isLive: false, isDemo: true },
  { symbol: 'DXY', name: 'US Dollar Index', price: 104.12, change: 0.3, changePct: 0.29, updatedAt: new Date().toISOString(), source: 'Demo', isLive: false, isDemo: true },
  { symbol: 'VIX', name: 'VIX', price: 18.34, change: 0.8, changePct: 4.5, updatedAt: new Date().toISOString(), source: 'Demo', isLive: false, isDemo: true },
];

export const DEMO_COUNTRY_RISK: CountryRisk[] = [
  { code: 'UA', name: 'Ukraine', score: 100, change: 0, factors: 'Active conflict' },
  { code: 'SY', name: 'Syria', score: 74, change: 1, factors: 'Instability' },
  { code: 'YE', name: 'Yemen', score: 73, change: 0, factors: 'Conflict' },
  { code: 'RU', name: 'Russia', score: 72, change: 2, factors: 'Sanctions / conflict' },
  { code: 'PK', name: 'Pakistan', score: 70, change: 0, factors: 'Political / economic' },
];

export const DEMO_RISK_INDEX: RiskIndex = {
  overall: 71,
  trend: 'stable',
  geopolitical: 78,
  economic: 62,
  financial: 55,
  energy: 68,
  supplyChain: 64,
  cyber: 58,
  environmental: 45,
  political: 70,
  updatedAt: new Date().toISOString(),
  methodology: 'Composite of public conflict indicators, market volatility proxies, and open-source disruption reports. Scores are illustrative until live data pipelines are connected.',
};

export const DEMO_AI_INSIGHTS: AIInsight[] = [
  {
    id: 'ai1',
    title: 'World Brief (Demo)',
    body: 'The Christmas ceasefire between Russia and Ukraine entered its second day with mutual accusations of minor violations but no large-scale strikes reported in open sources. Russian attacks killed two and injured ten according to Ukrainian local authorities. Finland stated an object it shot down was likely a Russian cruise missile. Markets remain in a risk-off tone with gold near recent highs. This is a demonstration brief — connect live news + GDELT / official feeds for production use.',
    confidence: 0.0,
    sources: ['Demo data only — not live intelligence'],
    timestamp: new Date().toISOString(),
    type: 'brief',
    isDemo: true,
  },
];

export const CHOKEPOINTS: Chokepoint[] = [
  { id: 'hormuz', name: 'Strait of Hormuz', status: 'elevated', riskScore: 85, notes: 'Critical energy chokepoint. Monitor publicly reported disruptions.', lat: 26.5, lon: 56.5 },
  { id: 'suez', name: 'Suez Canal', status: 'normal', riskScore: 35, notes: 'Major trade artery.', lat: 30.5, lon: 32.3 },
  { id: 'malacca', name: 'Strait of Malacca', status: 'normal', riskScore: 40, notes: 'Key Asia energy route.', lat: 2.5, lon: 101.5 },
  { id: 'bab', name: 'Bab el-Mandeb', status: 'elevated', riskScore: 72, notes: 'Red Sea approaches — Houthi-related risk in open reporting.', lat: 12.6, lon: 43.3 },
  { id: 'panama', name: 'Panama Canal', status: 'normal', riskScore: 30, notes: 'Drought-related capacity limits historically reported.', lat: 9.1, lon: -79.7 },
  { id: 'bosporus', name: 'Bosporus', status: 'normal', riskScore: 45, notes: 'Black Sea access.', lat: 41.1, lon: 29.0 },
];
