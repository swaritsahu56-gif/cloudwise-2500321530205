import React, { useEffect, useState } from 'react';
import { ArrowRight, BookmarkPlus, CheckCircle2, CloudCog, Layers, Shield } from 'lucide-react';
import { api } from '../api/client';

const PRESETS = [
  {
    id: 'exam_portal',
    label: 'ABES Exam Portal (Variant #05)',
    values: {
      workloadType: 'custom_web_api',
      opsExpertise: 'medium',
      controlNeed: 'medium',
      complianceLevel: 'campus_internal',
      trafficPattern: 'bursty',
      existingInfra: 'none',
      collaborationScope: 'university_consortium',
      timeToMarket: 'fast',
    },
  },
  {
    id: 'dept_crm',
    label: 'Department SaaS Suite',
    values: {
      workloadType: 'productivity_suite',
      opsExpertise: 'low',
      controlNeed: 'low',
      complianceLevel: 'public_general',
      trafficPattern: 'steady',
      existingInfra: 'none',
      collaborationScope: 'single_org',
      timeToMarket: 'immediate',
    },
  },
  {
    id: 'gpu_legacy',
    label: 'AI/ML GPU Lab Migration',
    values: {
      workloadType: 'legacy_or_gpu',
      opsExpertise: 'high',
      controlNeed: 'high',
      complianceLevel: 'strict_regulated',
      trafficPattern: 'steady',
      existingInfra: 'partial_on_prem',
      collaborationScope: 'single_org',
      timeToMarket: 'planned',
    },
  },
];

export default function AdvisorTab({ onApplyToCost, onSaveScenario, isAuthenticated }) {
  const [form, setForm] = useState(PRESETS[0].values);
  const [activePreset, setActivePreset] = useState('exam_portal');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .recommend(form)
      .then((res) => {
        if (!cancelled) setResult(res);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [form]);

  function updateField(key, value) {
    setActivePreset('custom');
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function applyPreset(preset) {
    setActivePreset(preset.id);
    setForm(preset.values);
  }

  return (
    <div className="grid-sidebar">
      {/* Left: Workload Questionnaire */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <CloudCog size={18} color="#2563eb" /> Workload Profiler
            </h2>
            <p className="card-subtitle">Answer 8 workload signals to compute Service &amp; Deployment fit.</p>
          </div>
        </div>

        <div className="preset-row">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`preset-chip ${activePreset === p.id ? 'active' : ''}`}
              onClick={() => applyPreset(p)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="field-group">
          <label className="field-label">Workload Category</label>
          <select
            className="select"
            value={form.workloadType}
            onChange={(e) => updateField('workloadType', e.target.value)}
          >
            <option value="custom_web_api">Custom Web App / REST API</option>
            <option value="productivity_suite">Turnkey CRM / LMS / Email Suite</option>
            <option value="microservices">Containerized Microservices</option>
            <option value="legacy_or_gpu">Legacy Lift-and-Shift / Custom GPU Lab</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label">Team DevOps / SysAdmin Expertise</label>
          <select
            className="select"
            value={form.opsExpertise}
            onChange={(e) => updateField('opsExpertise', e.target.value)}
          >
            <option value="low">Low (No dedicated DevOps)</option>
            <option value="medium">Medium (App developers manage CI/CD)</option>
            <option value="high">High (Dedicated SRE / Linux SysAdmins)</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label">OS &amp; Infrastructure Control Need</label>
          <select
            className="select"
            value={form.controlNeed}
            onChange={(e) => updateField('controlNeed', e.target.value)}
          >
            <option value="low">Low (UI config &amp; RBAC only)</option>
            <option value="medium">Medium (Runtime, env vars, scaling rules)</option>
            <option value="high">High (Root OS, kernel, custom VPC/firewall)</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label">Compliance &amp; Data Sensitivity</label>
          <select
            className="select"
            value={form.complianceLevel}
            onChange={(e) => updateField('complianceLevel', e.target.value)}
          >
            <option value="public_general">Public / General Web Data</option>
            <option value="campus_internal">Campus Internal / Academic Records</option>
            <option value="strict_regulated">Strict Regulated / Data Residency</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label">Traffic Pattern</label>
          <select
            className="select"
            value={form.trafficPattern}
            onChange={(e) => updateField('trafficPattern', e.target.value)}
          >
            <option value="bursty">Bursty (Exam / Registration Spikes)</option>
            <option value="seasonal">Seasonal (Hackathons / Admissions)</option>
            <option value="steady">Steady Predictable Load</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label">Existing On-Prem Infrastructure</label>
          <select
            className="select"
            value={form.existingInfra}
            onChange={(e) => updateField('existingInfra', e.target.value)}
          >
            <option value="none">None (Greenfield Cloud-Native)</option>
            <option value="partial_on_prem">Partial On-Premises Servers</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label">Governance Scope</label>
          <select
            className="select"
            value={form.collaborationScope}
            onChange={(e) => updateField('collaborationScope', e.target.value)}
          >
            <option value="single_org">Single Department / App</option>
            <option value="university_consortium">Multi-College / ABES Consortium</option>
          </select>
        </div>

        <div className="field-group">
          <label className="field-label">Time-to-Market Priority</label>
          <select
            className="select"
            value={form.timeToMarket}
            onChange={(e) => updateField('timeToMarket', e.target.value)}
          >
            <option value="immediate">Immediate (Same-day rollout)</option>
            <option value="fast">Fast (48-hour hackathon / agile sprint)</option>
            <option value="planned">Planned (Long-term migration)</option>
          </select>
        </div>
      </div>

      {/* Right: Recommendation Results */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {result ? (
          <>
            <div className="rec-banner">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <span className="badge badge-blue">Recommended Cloud Architecture</span>
                  <h2 style={{ margin: '8px 0 4px', fontSize: '1.45rem', fontWeight: 800 }}>
                    {result.recommendedServiceModel} on {result.recommendedDeploymentModel} Cloud
                  </h2>
                  <p style={{ margin: 0, fontSize: '0.86rem', color: '#334155' }}>
                    Optimal balance of operational agility, compliance, and ABES Cloud unit economics
                    {loading ? ' (updating...)' : ''}.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      onSaveScenario({
                        title: `${result.recommendedServiceModel} + ${result.recommendedDeploymentModel} Recommendation`,
                        kind: 'advisor',
                        summary: `${result.recommendedServiceModel} on ${result.recommendedDeploymentModel} Cloud (${form.workloadType})`,
                        payload: { advisor: result },
                      })
                    }
                  >
                    <BookmarkPlus size={15} />
                    {isAuthenticated ? 'Save Assessment' : 'Login to Save'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onApplyToCost(result)}
                  >
                    Compare Monthly Cost <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid-2">
              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title"><Layers size={16} color="#2563eb" /> Service Model Fit</h3>
                    <p className="card-subtitle">IaaS vs PaaS vs SaaS compatibility</p>
                  </div>
                  <span className="badge badge-indigo">{result.recommendedServiceModel}</span>
                </div>
                {Object.entries(result.serviceScores).map(([name, score]) => (
                  <div className="score-row" key={name}>
                    <div className="score-row-head">
                      <span>{name}</span>
                      <span className="mono">{score}%</span>
                    </div>
                    <div className="score-track">
                      <div className="score-fill" style={{ width: `${score}%` }} />
                    </div>
                  </div>
                ))}
                <ul style={{ margin: '12px 0 0', paddingLeft: 18, fontSize: '0.82rem', color: '#334155' }}>
                  {result.serviceRationale.map((r, i) => (
                    <li key={i} style={{ marginBottom: 4 }}>{r}</li>
                  ))}
                </ul>
              </div>

              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title"><Shield size={16} color="#059669" /> Deployment Model Fit</h3>
                    <p className="card-subtitle">Public, Private, Hybrid &amp; Community Cloud</p>
                  </div>
                  <span className="badge badge-green">{result.recommendedDeploymentModel}</span>
                </div>
                {Object.entries(result.deploymentScores).map(([name, score]) => (
                  <div className="score-row" key={name}>
                    <div className="score-row-head">
                      <span>{name} Cloud</span>
                      <span className="mono">{score}%</span>
                    </div>
                    <div className="score-track">
                      <div className="score-fill green" style={{ width: `${score}%` }} />
                    </div>
                  </div>
                ))}
                <ul style={{ margin: '12px 0 0', paddingLeft: 18, fontSize: '0.82rem', color: '#334155' }}>
                  {result.deploymentRationale.map((r, i) => (
                    <li key={i} style={{ marginBottom: 4 }}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Shared Responsibility + NIST Characteristics */}
            <div className="grid-2">
              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Shared Responsibility ({result.recommendedServiceModel})</h3>
                    <p className="card-subtitle">Clear separation of duties with ABES Cloud</p>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2563eb', marginBottom: 5 }}>
                      YOU MANAGE (CUSTOMER)
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {result.sharedResponsibility.customerManages.map((item) => (
                        <span key={item} className="badge badge-blue">{item}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#059669', marginBottom: 5 }}>
                      ABES CLOUD MANAGES (PROVIDER)
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {result.sharedResponsibility.providerManages.map((item) => (
                        <span key={item} className="badge badge-green">{item}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">NIST 5 Essential Characteristics</h3>
                    <p className="card-subtitle">Unit 1 Cloud Characteristics Alignment</p>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {result.nistCharacteristics.map((c) => (
                    <div
                      key={c.name}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        padding: '6px 0',
                        borderBottom: '1px solid #f1f5f9',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5 }}>
                          <CheckCircle2 size={14} color="#059669" /> {c.name}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{c.relevance}</div>
                      </div>
                      <span className="badge badge-slate mono">{c.fitScore}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="card">Analyzing workload profile...</div>
        )}
      </div>
    </div>
  );
}
