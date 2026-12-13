const API_OVERRIDE_KEY = 'gm_api_base_override';

export const API_BASE = import.meta.env.VITE_API_BASE || '';

export function getApiBase() {
  try {
    const override = localStorage.getItem(API_OVERRIDE_KEY);
    if (override && override.trim()) {
      return override.trim().replace(/\/+$/, '');
    }
  } catch {
    // ignore storage errors
  }
  return API_BASE;
}

export function setApiBaseOverride(url) {
  const clean = (url || '').trim().replace(/\/+$/, '');
  if (!clean) {
    localStorage.removeItem(API_OVERRIDE_KEY);
  } else {
    localStorage.setItem(API_OVERRIDE_KEY, clean);
  }
}

export async function safeJson(res) {
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('application/json')) {
    return null;
  }
  try {
    return await res.json();
  } catch {
    return null;
  }
}
