import React from 'react';

export function formatMoney(usd, currency, inrPerUsd = 84) {
  const val = currency === 'INR' ? usd * inrPerUsd : usd;
  if (currency === 'INR') {
    return `₹${Math.round(val).toLocaleString('en-IN')}`;
  }
  return `$${val.toFixed(2)}`;
}

/**
 * Stacked horizontal bar chart comparing Monthly Infrastructure Cost vs Ops Labor TCO.
 */
export function CostBreakdownChart({ models, currency, inrPerUsd }) {
  const maxTco = Math.max(...models.map((m) => m.tcoMonthlyUsd), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {models.map((m) => {
        const infraPct = (m.infraMonthlyUsd / maxTco) * 100;
        const opsPct = (m.opsMonthlyUsd / maxTco) * 100;
        return (
          <div key={m.model}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', marginBottom: 5 }}>
              <span style={{ fontWeight: 700 }}>
                {m.model}{' '}
                <span style={{ fontWeight: 500, color: '#64748b', fontSize: '0.76rem' }}>
                  ({m.serviceName})
                </span>
              </span>
              <span className="mono" style={{ fontWeight: 700 }}>
                {formatMoney(m.tcoMonthlyUsd, currency, inrPerUsd)}/mo
              </span>
            </div>
            <div
              style={{
                height: 22,
                background: '#f1f5f9',
                borderRadius: 6,
                overflow: 'hidden',
                display: 'flex',
              }}
              title={`Infra: ${formatMoney(m.infraMonthlyUsd, currency, inrPerUsd)} | Ops Labor: ${formatMoney(m.opsMonthlyUsd, currency, inrPerUsd)}`}
            >
              <div
                style={{
                  width: `${infraPct}%`,
                  background: m.model === 'On-Premises' ? '#64748b' : '#2563eb',
                  transition: 'width 0.3s ease',
                }}
              />
              <div
                style={{
                  width: `${opsPct}%`,
                  background: '#f59e0b',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 14, fontSize: '0.74rem', color: '#64748b', marginTop: 3 }}>
              <span>Cloud/Infra: {formatMoney(m.infraMonthlyUsd, currency, inrPerUsd)}</span>
              <span>Ops Overhead: {formatMoney(m.opsMonthlyUsd, currency, inrPerUsd)}</span>
            </div>
          </div>
        );
      })}
      <div style={{ display: 'flex', gap: 18, fontSize: '0.76rem', color: '#475569', paddingTop: 4 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: '#2563eb', display: 'inline-block' }} />
          Metered Cloud / Infra
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: '#f59e0b', display: 'inline-block' }} />
          Operations &amp; Maintenance TCO
        </span>
      </div>
    </div>
  );
}

/**
 * 12-Month Cumulative Cash Outflow Line Chart (proves CapEx Day-1 Spike vs Cloud OpEx).
 */
export function TcoTimelineChart({ timeline, currency, inrPerUsd }) {
  const width = 620;
  const height = 240;
  const pad = { top: 20, right: 20, bottom: 34, left: 66 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const mult = currency === 'INR' ? inrPerUsd : 1;
  const maxVal = Math.max(
    ...timeline.flatMap((d) => [d.iaasUsd, d.paasUsd, d.saasUsd, d.onPremUsd].map((v) => v * mult)),
    100
  );

  const xAt = (idx) => pad.left + (idx / (timeline.length - 1)) * plotW;
  const yAt = (val) => pad.top + plotH - ((val * mult) / maxVal) * plotH;

  const buildPath = (key) =>
    timeline.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yAt(d[key]).toFixed(1)}`).join(' ');

  const series = [
    { key: 'onPremUsd', label: 'On-Premises (Day-1 CapEx)', color: '#64748b', dash: '5 4' },
    { key: 'iaasUsd', label: 'IaaS (OpEx)', color: '#2563eb', dash: '' },
    { key: 'paasUsd', label: 'PaaS (OpEx)', color: '#059669', dash: '' },
    { key: 'saasUsd', label: 'SaaS (OpEx)', color: '#7c3aed', dash: '' },
  ];

  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        {yTicks.map((t) => {
          const y = pad.top + plotH * (1 - t);
          const v = (maxVal * t) / mult;
          return (
            <g key={t}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="#e2e8f0" strokeWidth="1" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                {currency === 'INR' ? `₹${Math.round((v * inrPerUsd) / 1000)}k` : `$${Math.round(v)}`}
              </text>
            </g>
          );
        })}

        {timeline.map((d, i) =>
          i % 2 === 0 ? (
            <text key={d.label} x={xAt(i)} y={height - 10} textAnchor="middle" fontSize="10" fill="#64748b">
              {d.label}
            </text>
          ) : null
        )}

        {series.map((s) => (
          <path
            key={s.key}
            d={buildPath(s.key)}
            fill="none"
            stroke={s.color}
            strokeWidth="2.5"
            strokeDasharray={s.dash || undefined}
          />
        ))}
      </svg>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: '0.76rem', color: '#475569', marginTop: 6 }}>
        {series.map((s) => (
          <span key={s.key} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 14, height: 3, background: s.color, display: 'inline-block' }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * 24-Hour Auto-Scaling Demand (RPS) vs Static & Elastic Instances Chart.
 */
export function AutoScalingChart({ hourly, staticInstances }) {
  const width = 760;
  const height = 270;
  const pad = { top: 22, right: 54, bottom: 34, left: 48 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxRps = Math.max(...hourly.map((h) => h.rps), 50);
  const maxInst = Math.max(staticInstances, ...hourly.map((h) => h.elasticInstances), 4);
  const barW = plotW / 24;

  const yInst = (n) => pad.top + plotH - (n / maxInst) * plotH;
  const yRps = (r) => pad.top + plotH - (r / (maxRps * 1.1)) * plotH;

  const rpsPoints = hourly
    .map((h, i) => `${(pad.left + i * barW + barW / 2).toFixed(1)},${yRps(h.rps).toFixed(1)}`)
    .join(' ');

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = pad.top + plotH * (1 - t);
          const instTick = Math.round(maxInst * t);
          const rpsTick = Math.round(maxRps * 1.1 * t);
          return (
            <g key={t}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} stroke="#e2e8f0" strokeWidth="1" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#2563eb">
                {instTick}x
              </text>
              <text x={width - pad.right + 8} y={y + 4} textAnchor="start" fontSize="10" fill="#059669">
                {rpsTick} rps
              </text>
            </g>
          );
        })}

        {/* Elastic instance bars */}
        {hourly.map((h, i) => {
          const x = pad.left + i * barW + 3;
          const y = yInst(h.elasticInstances);
          const barH = pad.top + plotH - y;
          const fill = h.slaBreached
            ? '#f43f5e'
            : h.action === 'SCALE_OUT'
            ? '#3b82f6'
            : h.action === 'SCALE_IN'
            ? '#60a5fa'
            : '#93c5fd';
          return (
            <g key={h.hour}>
              <rect
                x={x}
                y={y}
                width={Math.max(6, barW - 6)}
                height={Math.max(2, barH)}
                rx="3"
                fill={fill}
                opacity="0.88"
              >
                <title>{`${h.hourLabel} | ${h.rps} RPS | Elastic: ${h.elasticInstances} nodes (${h.elasticCpuPct}% CPU) | Static: ${staticInstances} nodes`}</title>
              </rect>
              {i % 3 === 0 && (
                <text x={x + (barW - 6) / 2} y={height - 10} textAnchor="middle" fontSize="10" fill="#64748b">
                  {h.hourLabel}
                </text>
              )}
            </g>
          );
        })}

        {/* Static fixed provisioning baseline */}
        <line
          x1={pad.left}
          y1={yInst(staticInstances)}
          x2={width - pad.right}
          y2={yInst(staticInstances)}
          stroke="#e11d48"
          strokeWidth="2"
          strokeDasharray="6 4"
        />

        {/* Traffic RPS curve */}
        <polyline fill="none" stroke="#059669" strokeWidth="2.5" points={rpsPoints} />
        {hourly.map((h, i) => (
          <circle
            key={`pt-${h.hour}`}
            cx={pad.left + i * barW + barW / 2}
            cy={yRps(h.rps)}
            r="3"
            fill="#059669"
          />
        ))}
      </svg>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, fontSize: '0.76rem', color: '#475569', marginTop: 6 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 12, height: 12, borderRadius: 2, background: '#60a5fa', display: 'inline-block' }} />
          Elastic Auto-Scaled Instances (Left Axis)
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 16, height: 2, borderTop: '2px dashed #e11d48', display: 'inline-block' }} />
          Static Fixed Provisioning ({staticInstances} nodes constant)
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 14, height: 3, background: '#059669', display: 'inline-block' }} />
          Traffic Load in RPS (Right Axis)
        </span>
      </div>
    </div>
  );
}
