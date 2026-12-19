import React, { useEffect, useState } from 'react';
import { BookmarkPlus, Calculator, RotateCcw, TrendingDown } from 'lucide-react';
import { api } from '../api/client';
import { CostBreakdownChart, TcoTimelineChart, formatMoney } from './Charts';

const VARIANT_05_DEFAULTS = {
  vcpu: 4,
  ramGb: 16,
  storageGb: 100,
  bandwidthGb: 250,
  activeHoursPerDay: 16,
  seatCount: 60,
};

export default function CostComparatorTab({ recommendedModel, onSaveScenario, isAuthenticated }) {
  const [inputs, setInputs] = useState(VARIANT_05_DEFAULTS);
  const [currency, setCurrency] = useState('USD');
  const [result, setResult] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api.compareCosts(inputs).then((res) => {
      if (!cancelled) setResult(res);
    });
    return () => {
      cancelled = true;
    };
  }, [inputs]);

  function setNum(key, val) {
    setInputs((prev) => ({ ...prev, [key]: Number(val) }));
  }

  return (
    <div className="grid-sidebar">
      {/* Left Inputs */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Calculator size={18} color="#2563eb" /> Workload Sizing
            </h2>
            <p className="card-subtitle">Defaulted to Roll No. ...05 Variant parameters.</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setInputs(VARIANT_05_DEFAULTS)}
            title="Reset to Roll No 05 Defaults"
          >
            <RotateCcw size={14} /> Reset #05
          </button>
        </div>

        <div className="field-group">
          <div className="field-label">
            <span>Compute (vCPUs)</span>
            <span className="mono badge badge-blue">{inputs.vcpu} vCPU</span>
          </div>
          <input
            type="range"
            min="1"
            max="32"
            value={inputs.vcpu}
            onChange={(e) => setNum('vcpu', e.target.value)}
          />
        </div>

        <div className="field-group">
          <div className="field-label">
            <span>Memory (RAM)</span>
            <span className="mono badge badge-blue">{inputs.ramGb} GB</span>
          </div>
          <input
            type="range"
            min="2"
            max="128"
            step="2"
            value={inputs.ramGb}
            onChange={(e) => setNum('ramGb', e.target.value)}
          />
        </div>

        <div className="field-group">
          <div className="field-label">
            <span>Persistent Storage</span>
            <span className="mono badge badge-blue">{inputs.storageGb} GB</span>
          </div>
          <input
            type="range"
            min="20"
            max="2000"
            step="20"
            value={inputs.storageGb}
            onChange={(e) => setNum('storageGb', e.target.value)}
          />
        </div>

        <div className="field-group">
          <div className="field-label">
            <span>Monthly Egress Bandwidth</span>
            <span className="mono badge badge-blue">{inputs.bandwidthGb} GB</span>
          </div>
          <input
            type="range"
            min="20"
            max="2000"
            step="10"
            value={inputs.bandwidthGb}
            onChange={(e) => setNum('bandwidthGb', e.target.value)}
          />
        </div>

        <div className="field-group">
          <div className="field-label">
            <span>Active Hours / Day (On-Demand Elasticity)</span>
            <span className="mono badge badge-green">{inputs.activeHoursPerDay} hrs/day</span>
          </div>
          <input
            type="range"
            min="4"
            max="24"
            value={inputs.activeHoursPerDay}
            onChange={(e) => setNum('activeHoursPerDay', e.target.value)}
          />
          <div className="field-hint">Lowering active hours shows pay-as-you-go savings vs 24×7 servers.</div>
        </div>

        <div className="field-group">
          <div className="field-label">
            <span>SaaS User Seats</span>
            <span className="mono badge badge-indigo">{inputs.seatCount} seats</span>
          </div>
          <input
            type="range"
            min="5"
            max="500"
            step="5"
            value={inputs.seatCount}
            onChange={(e) => setNum('seatCount', e.target.value)}
          />
          <div className="field-hint">Notice how SaaS wins for small teams, while PaaS/IaaS wins at scale!</div>
        </div>
      </div>

      {/* Right Cost Comparison */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {result ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="badge badge-green">Best TCO: {result.bestTcoModel}</span>
                <span className="badge badge-blue">Lowest Infra Bill: {result.cheapestInfraModel}</span>
                {recommendedModel && (
                  <span className="badge badge-indigo">Advisor Pick: {recommendedModel}</span>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ display: 'inline-flex', border: '1px solid #cbd5e1', borderRadius: 8, overflow: 'hidden' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${currency === 'USD' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ border: 'none', borderRadius: 0 }}
                    onClick={() => setCurrency('USD')}
                  >
                    USD ($)
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${currency === 'INR' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ border: 'none', borderRadius: 0 }}
                    onClick={() => setCurrency('INR')}
                  >
                    INR (₹)
                  </button>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    onSaveScenario({
                      title: `Cost Comparison (${inputs.vcpu} vCPU, ${inputs.seatCount} seats)`,
                      kind: 'cost_comparison',
                      summary: `Best TCO: ${result.bestTcoModel} | ${inputs.vcpu} vCPU, ${inputs.ramGb}GB RAM, ${inputs.storageGb}GB storage`,
                      payload: { costs: result },
                    })
                  }
                >
                  <BookmarkPlus size={15} />
                  {isAuthenticated ? 'Save Comparison' : 'Login to Save'}
                </button>
              </div>
            </div>

            {/* 4 Model Cards */}
            <div className="grid-4">
              {result.models.map((m) => {
                const isBest = m.model === result.bestTcoModel;
                return (
                  <div
                    key={m.model}
                    className="kpi-card"
                    style={{
                      borderColor: isBest ? '#10b981' : undefined,
                      background: isBest ? '#f0fdf4' : undefined,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="kpi-label">{m.model}</span>
                      {isBest && <span className="badge badge-green">Best TCO</span>}
                    </div>
                    <div className="kpi-value">{formatMoney(m.tcoMonthlyUsd, currency, result.inrPerUsd)}</div>
                    <div className="kpi-sub">
                      Infra Bill: <strong>{formatMoney(m.infraMonthlyUsd, currency, result.inrPerUsd)}</strong>
                    </div>
                    <div className="kpi-sub">
                      Ops TCO: {formatMoney(m.opsMonthlyUsd, currency, result.inrPerUsd)} · {m.billingType}
                    </div>
                    {m.upfrontCapexUsd ? (
                      <div style={{ marginTop: 6, fontSize: '0.74rem', color: '#e11d48', fontWeight: 700 }}>
                        + {formatMoney(m.upfrontCapexUsd, currency, result.inrPerUsd)} Day-1 CapEx
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Elasticity Highlight */}
            <div
              className="card"
              style={{
                background: 'linear-gradient(90deg, #ecfdf5 0%, #eff6ff 100%)',
                borderColor: '#a7f3d0',
                padding: '13px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <TrendingDown size={20} color="#059669" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                    Measured Service Savings ({inputs.activeHoursPerDay} hrs/day vs 24×7 always-on)
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#334155' }}>
                    Scheduling compute shutdowns during idle campus hours saves{' '}
                    <strong>{formatMoney(result.elasticitySavingsMonthlyUsd, currency, result.inrPerUsd)}/mo</strong> on IaaS compute.
                  </div>
                </div>
              </div>
              <span className="badge badge-green">Unit 1 &amp; 2 Cloud Economics</span>
            </div>

            <div className="grid-2">
              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Monthly Cost Breakdown (Infra vs Ops Labor)</h3>
                    <p className="card-subtitle">Using ABES Cloud Rate Card (@ ₹{result.inrPerUsd}/USD)</p>
                  </div>
                </div>
                <CostBreakdownChart models={result.models} currency={currency} inrPerUsd={result.inrPerUsd} />
              </div>

              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">12-Month Cumulative TCO (CapEx vs OpEx)</h3>
                    <p className="card-subtitle">Day-1 hardware CapEx spike vs smooth monthly Cloud OpEx</p>
                  </div>
                </div>
                <TcoTimelineChart
                  timeline={result.cumulativeCashFlow12Months}
                  currency={currency}
                  inrPerUsd={result.inrPerUsd}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="card">Calculating ABES Cloud costs...</div>
        )}
      </div>
    </div>
  );
}
