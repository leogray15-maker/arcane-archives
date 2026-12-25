import { useState } from 'react';
import type { NewsItem, MarketQuote, CountryRisk, RiskIndex, AIInsight, Chokepoint } from '../types';
import { formatRelativeTime, formatPrice } from '../lib/api';
import { CHOKEPOINTS } from '../data/demo';

interface Props {
  news: NewsItem[];
  markets: MarketQuote[];
  countryRisk: CountryRisk[];
  riskIndex: RiskIndex;
  insights: AIInsight[];
}

type PanelTab = 'news' | 'markets' | 'risk' | 'ai' | 'energy';

export function RightPanels({ news, markets, countryRisk, riskIndex, insights }: Props) {
  const [tab, setTab] = useState<PanelTab>('news');

  return (
    <div className="right-panels">
      <div className="panel-tabs">
        {(['news', 'markets', 'risk', 'ai', 'energy'] as PanelTab[]).map((t) => (
          <button
            key={t}
            className={`panel-tab ${tab === t ? 'active' : ''}`}
            onClick={() => setTab(t)}
          >
            {t === 'ai' ? 'AI Insights' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="panel-content">
        {tab === 'news' && <NewsPanel news={news} />}
        {tab === 'markets' && <MarketsPanel markets={markets} />}
        {tab === 'risk' && <RiskPanel riskIndex={riskIndex} countryRisk={countryRisk} />}
        {tab === 'ai' && <AIPanel insights={insights} />}
        {tab === 'energy' && <EnergyPanel />}
      </div>
    </div>
  );
}

function NewsPanel({ news }: { news: NewsItem[] }) {
  return (
    <div className="panel-section">
      <div className="panel-section-title">
        <span className="live-dot" />
        World News
        <span className="badge badge-demo" style={{ marginLeft: 'auto' }}>DEMO FEED</span>
      </div>
      {news.length === 0 && (
        <div className="unavailable">
          <strong>No items</strong>
          Connect NewsAPI / GDELT / RSS via backend.
        </div>
      )}
      {news.map((item) => (
        <article key={item.id} className="news-card">
          <div className="news-meta">
            <span className="news-publisher">{item.publisher}</span>
            {item.tags.map((t) => (
              <span key={t} className={`news-tag tag-${t}`}>{t}</span>
            ))}
            <span className="cred-badge">CRED {item.credibility}</span>
          </div>
          <h3 className="news-headline">{item.headline}</h3>
          <div className="news-time">
            {formatRelativeTime(item.publishedAt)}
            {item.country && ` · ${item.country}`}
            {item.isDemo && ' · demo'}
          </div>
        </article>
      ))}
    </div>
  );
}

function MarketsPanel({ markets }: { markets: MarketQuote[] }) {
  return (
    <>
      <div className="panel-section">
        <div className="panel-section-title">
          Markets
          <span className="badge badge-demo" style={{ marginLeft: 'auto' }}>DEMO PRICES</span>
        </div>
        <p className="dim" style={{ fontSize: 11, marginBottom: 8 }}>
          Replace with Finnhub / Twelve Data / FMP proxy. All values below are illustrative.
        </p>
        {markets.map((m) => (
          <div key={m.symbol} className="market-row">
            <span className="market-name">{m.name}</span>
            <span className="market-price mono">{formatPrice(m.price, m.price > 100 ? 0 : 2)}</span>
            <span className={`market-change mono ${m.changePct >= 0 ? 'positive' : 'negative'}`}>
              {m.changePct >= 0 ? '+' : ''}{m.changePct.toFixed(2)}%
            </span>
          </div>
        ))}
      </div>
      <div className="panel-section">
        <div className="panel-section-title">Session Status</div>
        <div className="market-row">
          <span className="market-name">London</span>
          <span className="muted mono">08:00–16:30 GMT</span>
        </div>
        <div className="market-row">
          <span className="market-name">New York</span>
          <span className="muted mono">13:30–20:00 GMT</span>
        </div>
        <div className="market-row">
          <span className="market-name">Tokyo</span>
          <span className="muted mono">00:00–06:00 GMT</span>
        </div>
        <div className="market-row">
          <span className="market-name">Sydney</span>
          <span className="muted mono">22:00–04:00 GMT</span>
        </div>
      </div>
    </>
  );
}

function RiskPanel({ riskIndex, countryRisk }: { riskIndex: RiskIndex; countryRisk: CountryRisk[] }) {
  return (
    <>
      <div className="panel-section">
        <div className="panel-section-title">
          Arcane Global Risk Index
          <span className="badge badge-demo" style={{ marginLeft: 'auto' }}>ILLUSTRATIVE</span>
        </div>
        <div className="risk-gauge">
          <div>
            <div className="risk-score">{riskIndex.overall}</div>
            <div className="risk-label">Overall · {riskIndex.trend}</div>
          </div>
          <div className="risk-bar">
            <div className="risk-bar-fill" style={{ width: `${riskIndex.overall}%` }} />
          </div>
        </div>
        <p className="dim" style={{ fontSize: 10, marginBottom: 10 }}>
          {riskIndex.methodology}
        </p>
        {[
          ['Geopolitical', riskIndex.geopolitical],
          ['Economic', riskIndex.economic],
          ['Financial', riskIndex.financial],
          ['Energy', riskIndex.energy],
          ['Supply Chain', riskIndex.supplyChain],
          ['Cyber', riskIndex.cyber],
          ['Environmental', riskIndex.environmental],
          ['Political', riskIndex.political],
        ].map(([label, score]) => (
          <div key={label as string} className="country-row">
            <span className="country-name muted">{label}</span>
            <div className="country-bar">
              <div
                className="country-bar-fill"
                style={{
                  width: `${score}%`,
                  background: Number(score) > 70 ? 'var(--conflict)' : Number(score) > 50 ? 'var(--warning)' : 'var(--positive)',
                }}
              />
            </div>
            <span className="country-score mono">{score}</span>
          </div>
        ))}
      </div>
      <div className="panel-section">
        <div className="panel-section-title">Country Instability</div>
        {countryRisk.map((c) => (
          <div key={c.code} className="country-row">
            <span
              className="country-flag"
              style={{
                background: c.score >= 90 ? 'var(--conflict)' : c.score >= 70 ? 'var(--alert)' : 'var(--warning)',
              }}
            />
            <span className="country-name">{c.name}</span>
            <div className="country-bar">
              <div
                className="country-bar-fill"
                style={{
                  width: `${c.score}%`,
                  background: c.score >= 90 ? 'var(--conflict)' : c.score >= 70 ? 'var(--alert)' : 'var(--warning)',
                }}
              />
            </div>
            <span className="country-score mono">{c.score}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function AIPanel({ insights }: { insights: AIInsight[] }) {
  return (
    <div className="panel-section">
      <div className="panel-section-title">
        Arcane AI Analyst
        <span className="badge badge-demo" style={{ marginLeft: 'auto' }}>DEMO</span>
      </div>
      <p className="dim" style={{ fontSize: 11, marginBottom: 12 }}>
        Production AI reports must cite sources, show confidence, and separate verified facts from interpretation. Connect your preferred model via backend.
      </p>
      {insights.map((ins) => (
        <div key={ins.id} className="ai-brief">
          <div className="ai-brief-header">
            <span>✦</span> {ins.title}
          </div>
          <div className="ai-brief-body">{ins.body}</div>
          <div className="ai-brief-footer">
            Confidence: {ins.isDemo ? 'N/A (demo)' : `${(ins.confidence * 100).toFixed(0)}%`} ·{' '}
            {new Date(ins.timestamp).toUTCString()}
            <br />
            Sources: {ins.sources.join('; ')}
          </div>
        </div>
      ))}
      <div className="unavailable" style={{ marginTop: 16 }}>
        <strong>Ask the Analyst</strong>
        Example prompts will appear here once the backend LLM route is live.
      </div>
    </div>
  );
}

function EnergyPanel() {
  return (
    <div className="panel-section">
      <div className="panel-section-title">Trade Chokepoints</div>
      {CHOKEPOINTS.map((cp) => (
        <div key={cp.id} className="news-card" style={{ cursor: 'default' }}>
          <div className="news-meta">
            <span className="news-publisher">{cp.name}</span>
            <span
              className={`news-tag ${
                cp.status === 'critical' ? 'tag-conflict' : cp.status === 'elevated' ? 'tag-alert' : 'tag-markets'
              }`}
            >
              {cp.status}
            </span>
            <span className="cred-badge">{cp.riskScore}/100</span>
          </div>
          <div className="news-headline" style={{ fontSize: 12 }}>{cp.notes}</div>
        </div>
      ))}
      <p className="dim" style={{ fontSize: 10, marginTop: 12 }}>
        Status is illustrative. Wire AIS / shipping disruption feeds and official notices for production.
      </p>
    </div>
  );
}
