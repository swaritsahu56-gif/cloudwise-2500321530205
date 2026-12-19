const defaultApiBase =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000'
    : 'https://cloudwise-2500321530205.onrender.com';

const rawBase = import.meta.env.VITE_API_URL || defaultApiBase;
export const API_BASE_URL = rawBase.replace(/\/+$/, '');

const TOKEN_KEY = 'cloudwise_jwt_token';
const USER_KEY = 'cloudwise_user';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      `Cannot reach backend API at ${API_BASE_URL}. If deployed on Render free tier, wait 20–30s for cold start and retry.`
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  rateCard: () => request('/api/rate-card'),
  recommend: (payload) =>
    request('/api/advisor/recommend', { method: 'POST', body: JSON.stringify(payload) }),
  compareCosts: (payload) =>
    request('/api/advisor/compare-costs', { method: 'POST', body: JSON.stringify(payload) }),
  simulateScaling: (payload) =>
    request('/api/advisor/simulate-scaling', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  listScenarios: () => request('/api/scenarios'),
  saveScenario: (payload) =>
    request('/api/scenarios', { method: 'POST', body: JSON.stringify(payload) }),
  deleteScenario: (id) => request(`/api/scenarios/${id}`, { method: 'DELETE' }),
};
