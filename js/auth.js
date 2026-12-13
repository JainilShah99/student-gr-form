(() => {
  'use strict';

  const API_BASE = 'https://student-gr-api.jainilshah2101.workers.dev';
  const SESSION_KEY = 'gr_staff_session';

  function getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.token || !parsed?.csrfToken) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function setSession(data) {
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        token: data.token,
        csrfToken: data.csrfToken,
        expiresAt: data.expiresAt || null
      })
    );
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  async function authFetch(path, options = {}) {
    const sess = getSession();
    const headers = new Headers(options.headers || {});
    if (sess?.token) {
      headers.set('Authorization', `Bearer ${sess.token}`);
    }
    const method = (options.method || 'GET').toUpperCase();
    if (['POST', 'PUT', 'DELETE'].includes(method) && sess?.csrfToken) {
      headers.set('X-CSRF-Token', sess.csrfToken);
    }
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      method,
      headers
    });
    if (res.status === 401) {
      clearSession();
    }
    return res;
  }

  async function verifySession() {
    if (!getSession()) return false;
    try {
      const res = await authFetch('/api/auth/me');
      return res.ok;
    } catch {
      return false;
    }
  }

  async function login(passcode) {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.token) {
      return { ok: false, status: res.status, error: data.error || 'Authentication failed.' };
    }
    setSession(data);
    return { ok: true };
  }

  async function logout() {
    try {
      if (getSession()) {
        await authFetch('/api/auth/logout', { method: 'POST' });
      }
    } catch {
      // Ignore network errors on logout; always clear client session
    } finally {
      clearSession();
    }
  }

  window.GRAuth = {
    API_BASE,
    getSession,
    setSession,
    clearSession,
    authFetch,
    verifySession,
    login,
    logout
  };
})();
