import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Settings, 
  Award, 
  ShoppingBag, 
  Wifi, 
  WifiOff 
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOnline: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, isOnline }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
    { id: 'users', label: 'Users & Partners', icon: Users },
    { id: 'subscriptions', label: 'Subscriptions', icon: Award },
    { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag },
  ];

  return (
    <aside style={styles.sidebar} className="glass">
      <div style={styles.logoContainer}>
        <div style={styles.logoGlow}></div>
        <h2 style={styles.logoText}>
          INSTANT<span style={styles.logoSubtext}>WASH</span>
        </h2>
      </div>

      <nav style={styles.nav}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                ...styles.navItem,
                ...(isActive ? styles.navItemActive : {}),
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.background = 'transparent';
              }}
            >
              <Icon 
                size={20} 
                style={{
                  ...styles.icon,
                  color: isActive ? 'var(--accent-secondary)' : 'var(--text-muted)'
                }} 
              />
              <span style={isActive ? styles.labelTextActive : styles.labelText}>
                {item.label}
              </span>
              {isActive && <div style={styles.activeIndicator}></div>}
            </button>
          );
        })}
      </nav>

      <div style={styles.statusPanel} className="glass">
        {isOnline ? (
          <div style={styles.statusIndicator}>
            <Wifi size={16} color="var(--success)" style={styles.statusIcon} />
            <span style={{ color: 'var(--success)', fontSize: '0.8rem', fontWeight: 600 }}>LIVE SERVER</span>
          </div>
        ) : (
          <div style={styles.statusIndicator}>
            <WifiOff size={16} color="var(--warning)" style={styles.statusIcon} />
            <span style={{ color: 'var(--warning)', fontSize: '0.8rem', fontWeight: 600 }}>MOCK MODE</span>
          </div>
        )}
        <p style={styles.statusText}>v1.0.0 (NestJS fallback active)</p>
      </div>
    </aside>
  );
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    width: '280px',
    height: 'calc(100vh - 2rem)',
    margin: '1rem 0 1rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    padding: '2rem 1.5rem',
    borderRadius: 'var(--radius-lg)',
    zIndex: 10,
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '3rem',
    position: 'relative',
  },
  logoGlow: {
    position: 'absolute',
    width: '40px',
    height: '40px',
    background: 'var(--accent-secondary)',
    filter: 'blur(30px)',
    left: '-10px',
    top: '-5px',
  },
  logoText: {
    fontSize: '1.4rem',
    fontWeight: '800',
    fontFamily: 'var(--font-display)',
    letterSpacing: '0.05em',
    color: 'var(--text-primary)',
  },
  logoSubtext: {
    color: 'var(--accent-secondary)',
    fontWeight: '400',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    flex: 1,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    padding: '1rem 1.25rem',
    borderRadius: 'var(--radius-sm)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    textAlign: 'left',
    transition: 'var(--transition)',
    position: 'relative',
    border: 'none',
  },
  navItemActive: {
    background: 'rgba(6, 182, 212, 0.08)',
    color: 'var(--text-primary)',
  },
  icon: {
    marginRight: '1rem',
    transition: 'var(--transition)',
  },
  labelText: {
    fontSize: '0.95rem',
    fontWeight: 500,
  },
  labelTextActive: {
    fontSize: '0.95rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  activeIndicator: {
    position: 'absolute',
    left: 0,
    top: '25%',
    height: '50%',
    width: '4px',
    background: 'var(--accent-secondary)',
    borderRadius: '0 4px 4px 0',
    boxShadow: '0 0 10px var(--accent-secondary)',
  },
  statusPanel: {
    padding: '1rem',
    borderRadius: 'var(--radius-sm)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  statusIcon: {
    animation: 'pulse-glow 2s infinite',
  },
  statusText: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
  },
};
