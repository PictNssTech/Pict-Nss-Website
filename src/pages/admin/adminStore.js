// Admin sign-in: login, OTP, session renewal and logout

import { request } from '../../services/api';

const AUTH_STORAGE_KEY = 'pict_nss_admin_auth';
const OTP_STORAGE_KEY = 'pict_nss_admin_otp_pending';

// Maximum session lifetime: 4 hours
const MAX_SESSION_DURATION_MS = 4 * 60 * 60 * 1000;

const clearAuth = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(OTP_STORAGE_KEY);
};

export const getAdminAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;

    const auth = JSON.parse(raw);
    const age = Date.now() - new Date(auth.loggedInAt).getTime();

    if (!auth.accessToken || !(age <= MAX_SESSION_DURATION_MS)) {
      clearAuth();
      return null;
    }
    return auth;
  } catch (err) {
    clearAuth();
    return null;
  }
};

// Refresh tokens work only once, so simultaneous callers share one refresh
let refreshInFlight = null;
const refreshSession = () => {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const auth = getAdminAuth();
      if (!auth) throw new Error('Session expired. Please sign in again.');
      const tokens = await request('/admin/auth/refresh', {
        method: 'POST',
        body: { refreshToken: auth.refreshToken }
      });
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ ...auth, ...tokens }));
      return tokens.accessToken;
    })().finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
};

// Calls a protected endpoint, renewing the access token once if it has expired
export const adminRequest = async (path, options = {}) => {
  try {
    return await request(path, { ...options, token: getAdminAuth()?.accessToken });
  } catch (err) {
    if (err.status !== 401) throw err;
    const token = await refreshSession();
    return request(path, { ...options, token });
  }
};

// Confirms with the server that the stored session is genuine
export const fetchAdminProfile = () => adminRequest('/admin/auth/me');

const savePendingOtp = ({ tempAuthId, email, demoOtp, expiresInMinutes }) => {
  const now = Date.now();
  const pending = { tempAuthId, email, demoOtp, expiresAt: now + expiresInMinutes * 60000, resendAt: now + 60000 };
  sessionStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(pending));
  return pending;
};

export const getPendingOtp = () => {
  try {
    return JSON.parse(sessionStorage.getItem(OTP_STORAGE_KEY));
  } catch (err) {
    return null;
  }
};

export const initiateAdminLogin = async (email, password) =>
  savePendingOtp(await request('/admin/auth/login', { method: 'POST', body: { email, password } }));

export const verifyAdminOtp = async (otp) => {
  const pending = getPendingOtp();
  if (!pending) throw new Error('No active login found. Please sign in again.');

  const { admin, accessToken, refreshToken } = await request('/admin/auth/verify-otp', {
    method: 'POST',
    body: { tempAuthId: pending.tempAuthId, otp }
  });

  localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({ ...admin, accessToken, refreshToken, loggedInAt: new Date().toISOString() })
  );
  sessionStorage.removeItem(OTP_STORAGE_KEY);
};

export const resendAdminOtp = async () => {
  const pending = getPendingOtp();
  if (!pending) throw new Error('No active login found. Please sign in again.');
  return savePendingOtp(
    await request('/admin/auth/resend-otp', { method: 'POST', body: { tempAuthId: pending.tempAuthId } })
  );
};

export const adminLogout = () => {
  const refreshToken = getAdminAuth()?.refreshToken;
  clearAuth();
  if (refreshToken) {
    // The browser is signed out either way; this also revokes the session on the server
    request('/admin/auth/logout', { method: 'POST', body: { refreshToken } }).catch(() => {});
  }
};
