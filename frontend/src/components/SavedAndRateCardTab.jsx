import React from 'react';
import { BookOpen, Database, Lock, Trash2 } from 'lucide-react';

export default function SavedAndRateCardTab({
  rateCardData,
  scenarios,
  user,
  onDeleteScenario,
  onOpenAuth,
}) {
  const rateCard = rateCardData?.rateCard;
  const variant = rateCardData?.variant;
  const student = rateCardData?.student;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Saved Scenarios */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Database size={18} color="#2563eb" /> Saved Assessments &amp; Simulations
            </h2>
            <p className="card-subtitle">
              Multi-tenant scenario persistence scoped to the signed-in account.
            </p>
          </div>
          {!user && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenAuth}>
              <Lock size={14} /> Sign In / Evaluator Login
            </button>
          )}
        </div>

        {!user ? (
          <div
            style={{
              background: '#f8fafc',
              border: '1px dashed #cbd5e1',
              borderRadius: 10,
              padding: 18,
              fontSize: '0.86rem',
              color: '#475569',
            }}
          >
            Sign in with the 1-click Evaluator account (<code className="mono">evaluator@abescloud.edu</code> /{' '}
            <code className="mono">Eval@Cloud2026!</code>) or create a student account to view and persist saved evaluations.
          </div>
        ) : scenarios.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: '0.86rem', margin: 0 }}>
            No scenarios saved yet for {user.email}. Save one from any tab!
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Type</th>
                  <th>Summary</th>
                  <th>Saved At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {scenarios.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 700 }}>{s.title}</td>
                    <td><span className="badge badge-blue">{s.kind}</span></td>
                    <td>{s.summary}</td>
                    <td className="mono" style={{ fontSize: '0.76rem' }}>
                      {new Date(s.createdAt).toLocaleString()}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-sm"
                        onClick={() => onDeleteScenario(s.id)}
                        title="Delete scenario"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Rate Card & Personal Variant */}
      {rateCard && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Fictional &ldquo;ABES Cloud&rdquo; Rate Card</h3>
                <p className="card-subtitle">
                  Region: <code className="mono">{rateCard.region}</code> · Exchange: ₹{rateCard.inrPerUsd}/USD
                </p>
              </div>
              <span className="badge badge-indigo">Transparent Billing</span>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Service Tier</th>
                    <th>Metered Unit</th>
                    <th>Rate (USD)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>IaaS</strong> Compute</td>
                    <td>vCPU / hour</td>
                    <td className="mono">${rateCard.iaas.vcpuPerHourUsd}</td>
                  </tr>
                  <tr>
                    <td><strong>IaaS</strong> Memory</td>
                    <td>RAM GB / hour</td>
                    <td className="mono">${rateCard.iaas.ramGbPerHourUsd}</td>
                  </tr>
                  <tr>
                    <td><strong>IaaS</strong> Block Storage + LB</td>
                    <td>GB/mo + Load Balancer</td>
                    <td className="mono">${rateCard.iaas.blockStorageGbMonthUsd}/GB + ${rateCard.iaas.loadBalancerMonthUsd}/mo</td>
                  </tr>
                  <tr>
                    <td><strong>PaaS</strong> App Engine</td>
                    <td>vCPU / hr · RAM GB / hr</td>
                    <td className="mono">${rateCard.paas.vcpuPerHourUsd} · ${rateCard.paas.ramGbPerHourUsd}</td>
                  </tr>
                  <tr>
                    <td><strong>PaaS</strong> Managed DB + Storage</td>
                    <td>Base/mo + GB/mo</td>
                    <td className="mono">${rateCard.paas.managedDbBaseMonthUsd} + ${rateCard.paas.storageGbMonthUsd}/GB</td>
                  </tr>
                  <tr>
                    <td><strong>SaaS</strong> Campus Suite</td>
                    <td>Per seat / month (2GB incl.)</td>
                    <td className="mono">${rateCard.saas.perSeatMonthUsd}/seat</td>
                  </tr>
                  <tr>
                    <td><strong>Auto-Scaler</strong> Node</td>
                    <td>2 vCPU, 4GB (50 RPS max)</td>
                    <td className="mono">${rateCard.autoScalerNode.hourlyCostUsd}/hr</td>
                  </tr>
                  <tr>
                    <td><strong>On-Prem</strong> CapEx Baseline</td>
                    <td>Hardware (36m) + Facility + Ops</td>
                    <td className="mono">${rateCard.onPremises.hardwareCapexPer2VcpuUsd}/2vCPU upfront</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">
                  <BookOpen size={17} color="#059669" /> Personal Variant (#{student?.variantSuffix}) &amp; Deployment Matrix
                </h3>
                <p className="card-subtitle">
                  Derived from Roll No <code className="mono">{student?.rollNo}</code> (last two digits: <strong>{variant?.suffix}</strong>)
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 14 }}>
              {Object.entries(variant?.formulaNotes || {}).map(([key, formula]) => (
                <div
                  key={key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '6px 10px',
                    background: '#f8fafc',
                    borderRadius: 6,
                    fontSize: '0.8rem',
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{key}</span>
                  <code className="mono" style={{ color: '#2563eb' }}>{formula}</code>
                </div>
              ))}
            </div>

            <h4 style={{ margin: '10px 0 8px', fontSize: '0.86rem' }}>Units 1–3 Deployment Model Quick Reference</h4>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Model</th>
                    <th>Tenancy &amp; Control</th>
                    <th>Best ABES Use Case</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Public</strong></td>
                    <td>Shared multi-tenant pool, pay-as-you-go</td>
                    <td>Hackathon apps, public portals</td>
                  </tr>
                  <tr>
                    <td><strong>Private</strong></td>
                    <td>Single-tenant dedicated, max isolation</td>
                    <td>Sensitive financial / grading core</td>
                  </tr>
                  <tr>
                    <td><strong>Hybrid</strong></td>
                    <td>On-prem core + public cloud burst</td>
                    <td>Exam result day traffic bursting</td>
                  </tr>
                  <tr>
                    <td><strong>Community</strong></td>
                    <td>Shared across affiliated universities</td>
                    <td>AKTU / ABES inter-campus portal</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
