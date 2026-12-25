import {
  LayoutDashboard,
  Globe,
  LineChart,
  TrendingUp,
  Zap,
  Cpu,
  Landmark,
  Newspaper,
  Shield,
  Star,
  BookOpen,
  Radio,
  Settings,
  Users,
  Store,
} from 'lucide-react';

const NAV = [
  {
    label: 'THE ARCHIVES',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'vault', label: 'The Vault', icon: BookOpen },
      { id: 'insight', label: 'Daily Insight', icon: Star },
      { id: 'warroom', label: 'War Room', icon: Shield },
      { id: 'livecalls', label: 'Live Calls', icon: Radio },
    ],
  },
  {
    label: 'MARKETS',
    items: [
      { id: 'trading', label: 'Trading Floor', icon: LineChart },
      { id: 'watchtower', label: 'Watchtower', icon: Globe, active: true },
      { id: 'stockpicks', label: 'Stock Picks', icon: TrendingUp },
      { id: 'signals', label: 'Signals', icon: Zap },
      { id: 'bullion', label: 'Bullion', icon: Landmark },
    ],
  },
  {
    label: 'INTELLIGENCE',
    items: [
      { id: 'geopolitics', label: 'Geopolitics', icon: Globe },
      { id: 'energy', label: 'Energy', icon: Zap },
      { id: 'tech', label: 'Technology', icon: Cpu },
      { id: 'news', label: 'News', icon: Newspaper },
    ],
  },
  {
    label: 'MEMBERS',
    items: [
      { id: 'referrals', label: 'Referrals', icon: Users },
      { id: 'store', label: 'Store', icon: Store },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function Sidebar() {
  return (
    <aside className="sidebar">
      {NAV.map((section) => (
        <div key={section.label} className="sidebar-section">
          <div className="sidebar-label">{section.label}</div>
          {section.items.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`sidebar-item ${item.active ? 'active' : ''}`}
              >
                <Icon size={16} />
                {item.label}
              </a>
            );
          })}
        </div>
      ))}

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="user-avatar">LG</div>
          <div className="user-info">
            <div className="user-name">Leo Gray</div>
            <div className="user-role">Admin</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
