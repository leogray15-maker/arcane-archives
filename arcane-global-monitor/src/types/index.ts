export type TimeRange = '1h' | '6h' | '24h' | '48h' | '7d' | '30d' | 'all';

export type MapLayerId =
  | 'geopolitical'
  | 'conflicts'
  | 'instability'
  | 'disasters'
  | 'earthquakes'
  | 'wildfires'
  | 'weather'
  | 'floods'
  | 'volcanic'
  | 'humanitarian'
  | 'sanctions'
  | 'trade'
  | 'energy'
  | 'pipelines'
  | 'cables'
  | 'shipping'
  | 'chokepoints'
  | 'supplychain'
  | 'cyber'
  | 'tech'
  | 'economic'
  | 'financial'
  | 'infrastructure'
  | 'satellite'
  | 'space'
  | 'military';

export interface MapLayer {
  id: MapLayerId;
  label: string;
  category: string;
  enabled: boolean;
  count?: number;
  color: string;
}

export interface NewsItem {
  id: string;
  headline: string;
  publisher: string;
  publishedAt: string;
  country?: string;
  category: string;
  tags: string[];
  credibility: number;
  importance: 'low' | 'medium' | 'high' | 'critical';
  lat?: number;
  lon?: number;
  url?: string;
  isDemo?: boolean;
}

export interface MarketQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  updatedAt: string;
  source: string;
  isLive: boolean;
  isDemo?: boolean;
}

export interface CountryRisk {
  code: string;
  name: string;
  score: number;
  change: number;
  factors: string;
}

export interface RiskIndex {
  overall: number;
  trend: 'rising' | 'stable' | 'falling';
  geopolitical: number;
  economic: number;
  financial: number;
  energy: number;
  supplyChain: number;
  cyber: number;
  environmental: number;
  political: number;
  updatedAt: string;
  methodology: string;
}

export interface AIInsight {
  id: string;
  title: string;
  body: string;
  confidence: number;
  sources: string[];
  timestamp: string;
  type: 'brief' | 'alert' | 'analysis';
  isDemo?: boolean;
}

export interface Chokepoint {
  id: string;
  name: string;
  status: 'normal' | 'elevated' | 'critical';
  riskScore: number;
  notes: string;
  lat: number;
  lon: number;
}
