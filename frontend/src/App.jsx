import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Calculator,
  Cloud,
  Compass,
  Database,
  LogIn,
  LogOut,
  Server,
  UserCheck,
} from 'lucide-react';
import {
  api,
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  setAuthSession,
} from './api/client';
import AdvisorTab from './components/AdvisorTab';
import CostComparatorTab from './components/CostComparatorTab';
import AutoScalerTab from './components/AutoScalerTab';
import SavedAndRateCardTab from './components/SavedAndRateCardTab';
import AuthModal from './components/AuthModal';

const TABS = [
  { id: 'advisor', label: 'Service & Deployment Advisor', Icon: Compass },
  { id: 'costs', label: 'ABES Cloud Cost Comparator', Icon: Calculator },
  { id: 'autoscaler', label: '24h Auto-Scaling Simulator', Icon: Activity },
  { id: 'saved', label: 'Saved Scenarios & Rate Card', Icon: Database },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('advisor');
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState('');
  const [rateCardData, setRateCardData] = useState(null);
  const [user, setUser] = useState(() => getStoredUser());
  const [scenarios, setScenarios] = useState([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [recommendedModel, setRecommendedModel] = useState('PaaS');
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 3200);
  }, []);

  const refreshScenarios = useCallback(async () => {
    if (!getStoredToken()) {
      setScenarios([]);
      return;
    }
    try {
      const res = await api.listScenarios();
      setScenarios(res.scenarios || []);
    } catch {
      // Token may have expired
      clearAuthSession();
      setUser(null);
      setScenarios([]);
    }
  }, []);

  useEffect(() => {
    api
      .health()
      .then((h) => {
        setHealth(h);
        setHealthError('');
      })
      .catch((err) => setHealthError(err.message));

    api
      .rateCard()
      .then((rc) => setRateCardData(rc))
      .catch(() => {});

    refreshScenarios();
  }, [refreshScenarios]);

  function handleAuthenticated(token, loggedInUser) {
    setAuthSession(token, loggedInUser);
    setUser(loggedInUser);
    setShowAuthModal(false);
    showToast(`Signed in as ${loggedInUser.name} (${loggedInUser.role})`);
    refreshScenarios();
  }

  function handleLogout() {
    clearAuthSession();
    setUser(null);
    setScenarios([]);
    showToast('Signed out');
  }

  async function handleSaveScenario(scenarioInput) {
    if (!user) {
      setShowAuthModal(true);
      showToast('Please sign in to save assessments');
      return;
    }
    try {
      const res = await api.saveScenario(scenarioInput);
      setScenarios((prev) => [res.scenario, ...prev]);
      showToast('Scenario saved to your account!');
    } catch (err) {
      showToast(err.message);
    }
  }

  async function handleDeleteScenario(id) {
    try {
      await api.deleteScenario(id);
      setScenarios((prev) => prev.filter((s) => s.id !== id));
      showToast('Scenario deleted');
    } catch (err) {
      showToast(err.message);
    }
  }

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-icon">
              <Cloud size={22} />
            </div>
            <div>
              <div className="brand-title">
                CloudWise
                <span className="pill pill-dark" style={{ fontSize: '0.7rem' }}>Problem 2</span>
              </div>
              <div className="brand-sub">
                Service-Model, ABES Cloud Economics &amp; 24h Auto-Scaling Advisor
              </div>
            </div>
          </div>

          <div className="student-meta">
            <span className="pill pill-dark">
              Swarit Sahu · Roll: <code className="mono">2500321530205</code> · AIML-B (Variant #05)
            </span>

            {health ? (
              <span className="pill pill-ok" title={`DB: ${health.database_provider}`}>
                <Server size={13} />
                API OK · <code className="mono">{health.commit}</code>
              </span>
            ) : (
              <span className="pill pill-warn">
                <Server size={13} /> {healthError ? 'Connecting / Cold Start...' : 'Checking /health...'}
              </span>
            )}

            {user ? (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span className="pill pill-dark">
                  <UserCheck size={13} /> {user.name} ({user.role})
                </span>
                <button type="button" className="btn btn-ghost-light btn-sm" onClick={handleLogout}>
                  <LogOut size={14} /> Logout
                </button>
              </div>
            ) : (
              <button type="button" className="btn btn-ghost-light btn-sm" onClick={() => setShowAuthModal(true)}>
                <LogIn size={14} /> Evaluator / Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Tabs */}
      <nav className="nav-tabs-bar" aria-label="CloudWise Sections">
        <div className="nav-tabs-inner">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-tab ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={16} />
              {label}
              {id === 'saved' && scenarios.length > 0 && (
                <span className="badge badge-blue" style={{ padding: '1px 7px' }}>
                  {scenarios.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="main-container">
        {healthError && (
          <div
            className="card"
            style={{
              marginBottom: 16,
              background: '#fffbeb',
              borderColor: '#fde68a',
              color: '#92400e',
              fontSize: '0.85rem',
            }}
          >
            <strong>Backend connection notice:</strong> {healthError}
          </div>
        )}

        {activeTab === 'advisor' && (
          <AdvisorTab
            isAuthenticated={Boolean(user)}
            onSaveScenario={handleSaveScenario}
            onApplyToCost={(advice) => {
              setRecommendedModel(advice.recommendedServiceModel);
              setActiveTab('costs');
              showToast(`Applied ${advice.recommendedServiceModel} recommendation to Cost Comparator`);
            }}
          />
        )}

        {activeTab === 'costs' && (
          <CostComparatorTab
            recommendedModel={recommendedModel}
            isAuthenticated={Boolean(user)}
            onSaveScenario={handleSaveScenario}
          />
        )}

        {activeTab === 'autoscaler' && (
          <AutoScalerTab
            isAuthenticated={Boolean(user)}
            onSaveScenario={handleSaveScenario}
          />
        )}

        {activeTab === 'saved' && (
          <SavedAndRateCardTab
            rateCardData={rateCardData}
            scenarios={scenarios}
            user={user}
            onDeleteScenario={handleDeleteScenario}
            onOpenAuth={() => setShowAuthModal(true)}
          />
        )}
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span>
            CloudWise · 48-Hour Cloud Computing Hackathon (Units 1–3) · Swarit Sahu (2500321530205, AIML-B)
          </span>
          <span>
            Frontend: Vercel · Backend: Render · DB: {health?.database_provider || 'PostgreSQL / JSON Store'} · Zero-Cost Tier
          </span>
        </div>
      </footer>

      {showAuthModal && (
        <AuthModal onClose={() => setShowAuthModal(false)} onAuthenticated={handleAuthenticated} />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
