import React from 'react';

interface ChartDataPoint {
  day: string;
  value: number;
}

interface LineChartProps {
  data: ChartDataPoint[];
}

export default function LineChart({ data }: LineChartProps) {
  const width = 600;
  const height = 240;
  const paddingLeft = 50;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const maxVal = Math.max(...data.map(d => d.value)) * 1.1; // Add 10% headroom
  const minVal = 0;

  // Generate points
  const points = data.map((d, i) => {
    const x = paddingLeft + (i / (data.length - 1)) * chartWidth;
    const y = paddingTop + chartHeight - ((d.value - minVal) / (maxVal - minVal)) * chartHeight;
    return { x, y, val: d.value, day: d.day };
  });

  // Generate SVG path d string
  const linePath = points.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    // Curve interpolation
    const prev = points[i - 1];
    const cpX1 = prev.x + (p.x - prev.x) / 2;
    const cpY1 = prev.y;
    const cpX2 = prev.x + (p.x - prev.x) / 2;
    const cpY2 = p.y;
    return `${acc} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p.x} ${p.y}`;
  }, '');

  // Path for gradient fill below line
  const fillPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`
    : '';

  // Y Axis Ticks
  const ticksCount = 4;
  const yTicks = Array.from({ length: ticksCount }).map((_, i) => {
    const val = minVal + (maxVal - minVal) * (i / (ticksCount - 1));
    const y = paddingTop + chartHeight - (i / (ticksCount - 1)) * chartHeight;
    return { y, val: Math.round(val) };
  });

  return (
    <div style={styles.chartWrapper} className="glass">
      <div style={styles.header}>
        <h4 style={styles.title}>Revenue Timeline</h4>
        <span style={styles.subtitle}>Weekly Performance (INR)</span>
      </div>

      <div style={styles.svgContainer}>
        <svg viewBox={`0 0 ${width} ${height}`} style={styles.svg}>
          <defs>
            <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--accent-primary)" />
              <stop offset="100%" stopColor="var(--accent-secondary)" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {yTicks.map((tick, i) => (
            <g key={i}>
              <line 
                x1={paddingLeft} 
                y1={tick.y} 
                x2={width - paddingRight} 
                y2={tick.y} 
                stroke="rgba(255,255,255,0.03)" 
                strokeWidth="1" 
              />
              <text 
                x={paddingLeft - 10} 
                y={tick.y + 4} 
                fill="var(--text-muted)" 
                fontSize="10" 
                textAnchor="end"
                fontFamily="var(--font-body)"
              >
                ₹{tick.val}
              </text>
            </g>
          ))}

          {/* Fill Path */}
          <path d={fillPath} fill="url(#chartGlow)" />

          {/* Line Path */}
          <path 
            d={linePath} 
            fill="none" 
            stroke="url(#lineGrad)" 
            strokeWidth="3.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            style={{
              strokeDasharray: 2000,
              strokeDashoffset: 0,
            }}
          />

          {/* Active Data Points Dots */}
          {points.map((p, i) => (
            <g key={i} className="chart-dot-group">
              <circle 
                cx={p.x} 
                cy={p.y} 
                r="6" 
                fill="var(--bg-primary)" 
                stroke="var(--accent-secondary)" 
                strokeWidth="3" 
                style={{ cursor: 'pointer' }}
              />
              <text
                x={p.x}
                y={p.y - 12}
                fill="var(--text-primary)"
                fontSize="10"
                fontWeight="600"
                textAnchor="middle"
                fontFamily="var(--font-body)"
                style={{ opacity: 0.9 }}
              >
                ₹{p.val}
              </text>
              <text
                x={p.x}
                y={paddingTop + chartHeight + 20}
                fill="var(--text-muted)"
                fontSize="11"
                textAnchor="middle"
                fontFamily="var(--font-body)"
              >
                {p.day}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  chartWrapper: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    flex: 2,
    minWidth: '320px',
  },
  header: {
    marginBottom: '1.5rem',
  },
  title: {
    fontSize: '1.1rem',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-display)',
    fontWeight: 600,
  },
  subtitle: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  svgContainer: {
    width: '100%',
    position: 'relative',
  },
  svg: {
    width: '100%',
    height: 'auto',
    overflow: 'visible',
  },
};
