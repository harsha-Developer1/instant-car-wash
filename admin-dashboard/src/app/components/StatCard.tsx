import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change: string;
  trend: 'up' | 'down';
  glowColor: string;
}

export default function StatCard({ title, value, icon: Icon, change, trend, glowColor }: StatCardProps) {
  const isUp = trend === 'up';

  return (
    <div style={{ ...styles.card, '--glow-color': glowColor } as React.CSSProperties} className="glass">
      <div style={styles.cardHeader}>
        <span style={styles.title}>{title}</span>
        <div style={{ ...styles.iconWrapper, background: `rgba(${glowColor}, 0.15)` }}>
          <Icon size={20} style={{ color: `rgb(${glowColor})` }} />
        </div>
      </div>
      
      <div style={styles.cardBody}>
        <h3 style={styles.value}>{value}</h3>
        <div style={styles.trendContainer}>
          {isUp ? (
            <TrendingUp size={16} color="var(--success)" style={styles.trendIcon} />
          ) : (
            <TrendingDown size={16} color="var(--error)" style={styles.trendIcon} />
          )}
          <span style={{ color: isUp ? 'var(--success)' : 'var(--error)', fontWeight: 600, fontSize: '0.85rem' }}>
            {change}
          </span>
          <span style={styles.trendPeriod}>vs last week</span>
        </div>
      </div>
      <div style={{ ...styles.cardGlow, background: `radial-gradient(circle, rgba(${glowColor}, 0.15) 0%, transparent 70%)` }}></div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    overflow: 'hidden',
    flex: 1,
    minWidth: '240px',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  title: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  iconWrapper: {
    padding: '0.6rem',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    zIndex: 1,
  },
  value: {
    fontSize: '2rem',
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    color: 'var(--text-primary)',
  },
  trendContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
  },
  trendIcon: {
    marginRight: '0.15rem',
  },
  trendPeriod: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginLeft: '0.25rem',
  },
  cardGlow: {
    position: 'absolute',
    width: '180px',
    height: '180px',
    right: '-50px',
    bottom: '-50px',
    pointerEvents: 'none',
    zIndex: 0,
  },
};
