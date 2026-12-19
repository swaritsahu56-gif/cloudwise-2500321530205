import React, { useEffect, useState } from 'react';
import { Activity, AlertTriangle, BookmarkPlus, Cpu, RotateCcw, Zap } from 'lucide-react';
import { api } from '../api/client';
import { AutoScalingChart } from './Charts';

const DEFAULT_SIM = {
  profile: 'abes_exam_portal',
  baseRps: 50,
  peakMultiplier: 2.5,
  minInstances: 2,
  maxInstances: 8,
  scaleOutThresholdPct: 70,
  scaleInThresholdPct: 30,
};

export default function AutoScalerTab({ onSaveScenario, isAuthenticated }) {
  const [config, setConfig] = useState(DEFAULT_SIM);
  const [sim, setSim] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api.simulateScaling(config).then((res) => {
      if (!cancelled) setConfigAndResult(res);
    });
    function setConfigAndResult(res) {
      setSim(res);
    }
    return () => {
      cancelled = true;
    };
  }, [config]);

  function setNum(key, value) {
    setConfig((prev) => {
      const next = { ...prev, [key]: Number(value) };
      if (key === 'minInstances' && next.maxInstances < next.minInstances) {
        next.maxInstances = next.minInstances;
      }
      if (key === 'maxInstances' && next.minInstances > next.maxInstances) {
        next.minInstances = next.maxInstances;
      }
      if (key === 'scaleOutThresholdPct' && next.scaleInThresholdPct > next.scaleOutThresholdPct - 15) {
        next.scaleInThresholdPct = Math.max(10, next.scaleOutThresholdPct - 15);
      }
      return next;
    });
  }

  return (
    <div className="grid-sidebar">
      {/* Controls */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Activity size={18} color="#2563eb" /> Auto-Scaler Config
            </h2>
            <p className="card-subtitle">Simulate 24-hour elasticity on ABES Cloud (`abes.c2.medium`).</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setConfig(DEFAULT_SIM)}
          >
            <RotateCcw size={14} /> Reset #05
          </button>
        </div>

        <div className="field-group">
          <label className="field-label">24-Hour Traffic Profile</label>
          <select
            className="select"
            value={config.profile}
            onChange={(e) => setConfig((prev) => ({ ...prev, profile: e.target.value }))}
          >
            <option value="abes_exam_portal">ABES Exam Portal (Morning + Evening Peaks)</option>
            <option value="steady_business">Steady Campus Office Hours (9 AM–6 PM)</option>
            <option value="hackathon_burst">Hackathon / Registration Spike</option>
          </select>
        </div>

        <div className="field-group">
          <div className="field-label">
            <span>Baseline Traffic (RPS)</span>
            <span className="mono badge badge-blue">{config.baseRps} RPS</span>
          </div>
          <input
            type="range"
            min="20"
            max="250"
            step="10"
            value={config.baseRps}
            onChange={(e) => setNum('baseRps', e.target.value)}
          />
        </div>

        <div className="field-group">
          <div className="field-label">
            <span>Peak Burst Multiplier</span>
            <span className="mono badge badge-amber">{config.peakMultiplier}x</span>
          </div>
          <input
            type="range"
            min="1.4"
            max="5.0"
            step="0.1"
            value={config.peakMultiplier}
            onChange={(e) => setNum('peakMultiplier', e.target.value)}
          />
        </div>

        <div className="grid-2">
          <div className="field-group">
            <div className="field-label">
              <span>Min Nodes</span>
              <span className="mono">{config.minInstances}</span>
            </div>
            <input
              type="range"
              min="1"
              max="6"
              value={config.minInstances}
              onChange={(e) => setNum('minInstances', e.target.value)}
            />
          </div>
          <div className="field-group">
            <div className="field-label">
              <span>Max Nodes</span>
              <span className="mono">{config.maxInstances}</span>
            </div>
            <input
              type="range"
              min="2"
              max="20"
              value={config.maxInstances}
              onChange={(e) => setNum('maxInstances', e.target.value)}
            />
          </div>
        </div>

        <div className="field-group">
          <div className="field-label">
            <span>Scale-Out CPU Threshold</span>
            <span className="mono badge badge-rose">&gt; {config.scaleOutThresholdPct}%</span>
          </div>
          <input
            type="range"
            min="45"
            max="90"
            step="5"
            value={config.scaleOutThresholdPct}
            onChange={(e) => setNum('scaleOutThresholdPct', e.target.value)}
          />
        </div>

        <div className="field-group">
          <div className="field-label">
            <span>Scale-In CPU Threshold</span>
            <span className="mono badge badge-green">&lt; {config.scaleInThresholdPct}%</span>
          </div>
          <input
            type="range"
            min="15"
            max={Math.max(15, config.scaleOutThresholdPct - 15)}
            step="5"
            value={config.scaleInThresholdPct}
            onChange={(e) => setNum('scaleInThresholdPct', e.target.value)}
          />
          <div className="field-hint">
            Node spec: 2 vCPU, 4 GB RAM, 50 RPS max capacity @ $0.098/hr.
          </div>
        </div>
      </div>

      {/* Results */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {sim ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="badge badge-green">
                  <Zap size={13} /> Elasticity Saves {sim.summary.savingsPct}% (${sim.summary.savingsUsd}/mo)
                </span>
                <span className="badge badge-blue">
                  Static: {sim.summary.staticInstances} nodes constant
                </span>
                <span className="badge badge-indigo">
                  Elastic Range: {sim.summary.minElasticInstancesUsed}–{sim.summary.maxElasticInstancesUsed} nodes
                </span>
                {sim.summary.slaBreachHours > 0 && (
                  <span className="badge badge-rose">
                    <AlertTriangle size={13} /> {sim.summary.slaBreachHours}h Capacity Cap SLA Breach
                  </span>
                )}
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  onSaveScenario({
                    title: `24h Auto-Scale Sim (${config.profile})`,
                    kind: 'autoscaling_sim',
                    summary: `Saved ${sim.summary.savingsPct}% ($${sim.summary.savingsUsd}/mo) | Peak ${sim.summary.peakRps} RPS | ${sim.summary.scaleEventsCount} scaling events`,
                    payload: { simulation: sim },
                  })
                }
              >
                <BookmarkPlus size={15} />
                {isAuthenticated ? 'Save Simulation' : 'Login to Save'}
              </button>
            </div>

            <div className="grid-4">
              <div className="kpi-card">
                <div className="kpi-label">Static Fixed Monthly</div>
                <div className="kpi-value">${sim.summary.monthlyStaticCostUsd}</div>
                <div className="kpi-sub">${sim.summary.dailyStaticCostUsd}/day ({sim.summary.staticInstances} nodes 24h)</div>
              </div>
              <div className="kpi-card" style={{ borderColor: '#10b981', background: '#f0fdf4' }}>
                <div className="kpi-label">Elastic Auto-Scaled</div>
                <div className="kpi-value" style={{ color: '#059669' }}>${sim.summary.monthlyElasticCostUsd}</div>
                <div className="kpi-sub">${sim.summary.dailyElasticCostUsd}/day (pay only on demand)</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Monthly Savings</div>
                <div className="kpi-value" style={{ color: '#2563eb' }}>{sim.summary.savingsPct}%</div>
                <div className="kpi-sub">${sim.summary.savingsUsd}/mo saved via rapid elasticity</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Avg Cluster Utilization</div>
                <div className="kpi-value">{sim.summary.avgElasticCpuPct}%</div>
                <div className="kpi-sub">vs {sim.summary.avgStaticCpuPct}% static ({sim.summary.scaleEventsCount} scale events)</div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title"><Cpu size={16} color="#2563eb" /> 24-Hour Load vs Auto-Scaled Instance Pool</h3>
                  <p className="card-subtitle">Hover bars for hourly RPS, node count, and CPU utilization</p>
                </div>
              </div>
              <AutoScalingChart hourly={sim.hourly} staticInstances={sim.summary.staticInstances} />
            </div>

            <div className="grid-2">
              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Auto-Scaler Event Log</h3>
                    <p className="card-subtitle">Horizontal scale-out and scale-in triggers</p>
                  </div>
                  <span className="badge badge-slate">{sim.events.length} events</span>
                </div>
                {sim.events.length === 0 ? (
                  <p style={{ fontSize: '0.84rem', color: '#64748b', margin: 0 }}>
                    No scaling actions triggered within current thresholds.
                  </p>
                ) : (
                  <div style={{ maxHeight: 260, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {sim.events.map((ev, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '8px 10px',
                          borderRadius: 8,
                          border: '1px solid #e2e8f0',
                          background: '#f8fafc',
                          fontSize: '0.8rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                          <span className="mono" style={{ fontWeight: 700 }}>{ev.hourLabel}</span>
                          <span
                            className={`badge ${
                              ev.type === 'SCALE_OUT'
                                ? 'badge-blue'
                                : ev.type === 'SCALE_IN'
                                ? 'badge-green'
                                : 'badge-rose'
                            }`}
                          >
                            {ev.type} ({ev.from} → {ev.to})
                          </span>
                        </div>
                        <div style={{ color: '#475569' }}>{ev.reason}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Hourly Telemetry (00:00 – 23:00)</h3>
                    <p className="card-subtitle">Hourly cost &amp; CPU efficiency comparison</p>
                  </div>
                </div>
                <div className="table-wrap" style={{ maxHeight: 260, overflowY: 'auto' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Hour</th>
                        <th>Load</th>
                        <th>Elastic</th>
                        <th>CPU %</th>
                        <th>Cost/hr</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sim.hourly.map((h) => (
                        <tr key={h.hour}>
                          <td className="mono">{h.hourLabel}</td>
                          <td className="mono">{h.rps} rps</td>
                          <td className="mono">{h.elasticInstances} / {h.staticInstances}</td>
                          <td className="mono" style={{ color: h.slaBreached ? '#e11d48' : undefined }}>
                            {h.elasticCpuPct}%
                          </td>
                          <td className="mono">${h.elasticHourlyCostUsd.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="card">Running 24-hour auto-scaling simulation...</div>
        )}
      </div>
    </div>
  );
}
