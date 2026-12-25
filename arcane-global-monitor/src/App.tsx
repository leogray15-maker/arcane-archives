import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { MapView } from './components/MapView';
import { RightPanels } from './components/RightPanels';
import { DEFAULT_LAYERS } from './data/layers';
import {
  DEMO_NEWS,
  DEMO_MARKETS,
  DEMO_COUNTRY_RISK,
  DEMO_RISK_INDEX,
  DEMO_AI_INSIGHTS,
} from './data/demo';
import { fetchMarketQuotes, fetchNewsFeed, formatPrice } from './lib/api';
import type { MapLayer, TimeRange, NewsItem, MarketQuote } from './types';
import './styles/app.css';

export default function App() {
  const [layers, setLayers] = useState<MapLayer[]>(DEFAULT_LAYERS);
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');
  const [news, setNews] = useState<NewsItem[]>(DEMO_NEWS);
  const [markets, setMarkets] = useState<MarketQuote[]>(DEMO_MARKETS);
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    // Initial load — in production these hit your Cloudflare Worker
    fetchNewsFeed().then(setNews);
    fetchMarketQuotes().then(setMarkets);
  }, []);

  const toggleLayer = useCallback((id: string) => {
    setLayers((prev) =>
      prev.map((l) => (l.id === id ? { ...l, enabled: !l.enabled } : l))
    );
  }, []);

  return (
    <div className="app-shell">
      {/* Top ticker */}
      <div className="ticker">
        {markets.slice(0, 8).map((m) => (
          <div key={m.symbol} className="ticker-item">
            <span className="ticker-symbol">{m.symbol}</span>
            <span className="ticker-price mono">{formatPrice(m.price, m.price > 200 ? 0 : 2)}</span>
            <span className={`ticker-change mono ${m.changePct >= 0 ? 'positive' : 'negative'}`}>
              {m.changePct >= 0 ? '+' : ''}{m.changePct.toFixed(2)}%
            </span>
          </div>
        ))}
        <div className="ticker-item" style={{ marginLeft: 'auto' }}>
          <span className="badge badge-demo">PRICES DEMO</span>
        </div>
      </div>

      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo">
            <div className="logo-mark">A</div>
            <span>Arcane Global Monitor</span>
          </div>
          <nav className="nav-tabs">
            <button className="nav-tab active">Global</button>
            <button className="nav-tab">Geopolitics</button>
            <button className="nav-tab">Markets</button>
            <button className="nav-tab">Energy</button>
            <button className="nav-tab">Commodities</button>
            <button className="nav-tab">Intelligence</button>
          </nav>
        </div>
        <div className="header-right">
          <span className="status-dot" title="System online" />
          <span className="muted mono" style={{ fontSize: 11 }}>
            {clock.toISOString().replace('T', ' ').slice(0, 19)} UTC
          </span>
          <button className="btn btn-ghost">Save Layout</button>
          <button className="btn btn-primary">Generate Brief</button>
        </div>
      </header>

      {/* Sidebar */}
      <Sidebar />

      {/* Map */}
      <MapView
        layers={layers}
        onToggleLayer={toggleLayer}
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
        news={news}
      />

      {/* Right intelligence panels */}
      <RightPanels
        news={news}
        markets={markets}
        countryRisk={DEMO_COUNTRY_RISK}
        riskIndex={DEMO_RISK_INDEX}
        insights={DEMO_AI_INSIGHTS}
      />

      {/* Status bar */}
      <footer className="status-bar">
        <div className="status-left">
          <span>Arcane Global Monitor v1.0.0</span>
          <span>·</span>
          <span>The Arcane Archives</span>
          <span>·</span>
          <span>Global intelligence. Market awareness. Strategic insight.</span>
        </div>
        <div className="status-right">
          <span>USGS Earthquakes: live when layer enabled</span>
          <span>·</span>
          <span>News / Markets / Risk: demo until API keys connected</span>
          <span>·</span>
          <span>© {new Date().getFullYear()} Arcane Archives</span>
        </div>
      </footer>
    </div>
  );
}
