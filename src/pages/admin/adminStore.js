/**
 * adminStore.js - Frontend State & Data Service for PICT NSS Admin Portal
 * Login and OTP use the backend API. Activities are saved through
 * moduleApi.js; the other modules are still kept in this browser's localStorage.
 */

import { request } from '../../services/api';
import { activities as initialActivities } from '../../data/activities';
import { camps as initialCamps } from '../../data/camps';
import { teachingSessions as initialTeaching } from '../../data/schoolteaching';
import { galleryImages as initialGallery } from '../../data/gallery';
import { magazines as initialMagazines } from '../../data/magazine';
import { teamMembers as initialTeam } from '../../data/team';

const AUTH_STORAGE_KEY = 'pict_nss_admin_auth';
const OTP_STORAGE_KEY = 'pict_nss_admin_otp_pending';
const DATA_STORAGE_PREFIX = 'pict_nss_data_';

// Maximum session lifetime: 4 hours
const MAX_SESSION_DURATION_MS = 4 * 60 * 60 * 1000;

// --- AUTHENTICATION HELPERS ---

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

const savePendingOtp = ({ tempAuthId, email, demoOtp }) => {
  const pending = { tempAuthId, email, demoOtp };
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

// --- DATA CRUD STORE (6 MODULES) ---

const getInitialTeamData = () => {
  const officers = (initialTeam.programOfficers || []).map((m, idx) => ({
    ...m,
    id: m.id || idx + 1,
    section: 'officers',
    academicYear: 'Current',
    line: 1,
    orderInLine: idx + 1,
  }));
  const tech = (initialTeam.technicalTeam || []).map((m, idx) => ({
    ...m,
    id: m.id || 20 + idx + 1,
    section: 'technical',
    academicYear: '2026–27',
    line: m.role === 'Technical Head' ? 1 : 2,
    orderInLine: m.role === 'Technical Head' ? 1 : idx,
    variant: m.role === 'Technical Head' ? 'large' : 'default',
  }));
  const core = (initialTeam.coreTeam || []).map((m, idx) => ({
    ...m,
    id: m.id || 100 + idx + 1,
    section: 'core',
    academicYear: m.academicYear || '2026–27',
    line: m.line || 1,
    orderInLine: idx + 1,
  }));
  const alumni = (initialTeam.alumni || []).map((m, idx) => ({
    ...m,
    id: m.id || 200 + idx + 1,
    section: 'alumni',
    academicYear: '2025–26',
    line: 1,
    orderInLine: idx + 1,
  }));
  const volunteers = (initialTeam.volunteers || []).map((m, idx) => ({
    ...m,
    id: m.id || 300 + idx + 1,
    section: 'volunteers',
    academicYear: '2026–27',
    line: 1,
    orderInLine: idx + 1,
  }));
  return [...officers, ...tech, ...core, ...alumni, ...volunteers];
};

const getInitialDataForModule = (moduleKey) => {
  switch (moduleKey) {
    case 'activities':
      return initialActivities;
    case 'camps':
      return initialCamps;
    case 'schoolteaching':
      return initialTeaching;
    case 'gallery':
      return initialGallery;
    case 'magazine':
      return initialMagazines;
    case 'team':
      return getInitialTeamData();
    default:
      return [];
  }
};

export const archiveBatchToAlumni = (academicYear = '2026–27') => {
  const members = getModuleItems('team');
  const updated = members.map((m) => {
    if (m.section === 'core' && (!academicYear || m.academicYear === academicYear)) {
      return {
        ...m,
        section: 'alumni',
        academicYear: m.academicYear || academicYear,
        role: `Former ${m.role} (${m.academicYear || academicYear})`,
        updatedAt: new Date().toISOString()
      };
    }
    return m;
  });
  saveModuleItems('team', updated);
  return updated;
};

export const getModuleItems = (moduleKey) => {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_PREFIX + moduleKey);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error(`Error loading data for ${moduleKey}:`, e);
  }
  const defaultData = getInitialDataForModule(moduleKey);
  saveModuleItems(moduleKey, defaultData);
  return defaultData;
};

export const saveModuleItems = (moduleKey, items) => {
  try {
    localStorage.setItem(DATA_STORAGE_PREFIX + moduleKey, JSON.stringify(items));
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new CustomEvent('pict_nss_data_updated', { detail: { moduleKey, items } }));
  } catch (e) {
    console.error(`Failed to save items for ${moduleKey}:`, e);
  }
};

export const resetModuleToDefault = (moduleKey) => {
  const defaultData = getInitialDataForModule(moduleKey);
  saveModuleItems(moduleKey, defaultData);
  return defaultData;
};

export const createModuleItem = (moduleKey, itemData) => {
  const items = getModuleItems(moduleKey);
  const year = Number(itemData.year) || new Date().getFullYear();

  // Simple sequential ID: find highest number and increment (e.g. 115, 116...)
  const maxNumericId = items.reduce((max, it) => {
    const num = Number(it.id);
    return !isNaN(num) ? Math.max(max, num) : max;
  }, 100);
  const id = itemData.id ? (Number(itemData.id) || itemData.id) : maxNumericId + 1;

  const newItem = {
    ...itemData,
    id,
    year,
    createdAt: new Date().toISOString()
  };

  const updated = [newItem, ...items];
  saveModuleItems(moduleKey, updated);
  return newItem;
};

export const updateModuleItem = (moduleKey, id, patchData) => {
  const items = getModuleItems(moduleKey);
  const index = items.findIndex((it) => String(it.id) === String(id));
  if (index === -1) {
    throw new Error(`Item with ID ${id} not found.`);
  }

  const updatedItem = {
    ...items[index],
    ...patchData,
    updatedAt: new Date().toISOString()
  };

  items[index] = updatedItem;
  saveModuleItems(moduleKey, items);
  return updatedItem;
};

export const deleteModuleItemById = (moduleKey, id) => {
  const items = getModuleItems(moduleKey);
  const filtered = items.filter((it) => String(it.id) !== String(id));
  if (filtered.length === items.length) {
    throw new Error(`Item with ID "${id}" was not found.`);
  }
  saveModuleItems(moduleKey, filtered);
  return { success: true, deletedId: id };
};

export const deleteModuleItemsByIds = (moduleKey, ids) => {
  const items = getModuleItems(moduleKey);
  const idSet = new Set(ids.map(String));
  const filtered = items.filter((it) => !idSet.has(String(it.id)));
  const deletedCount = items.length - filtered.length;
  saveModuleItems(moduleKey, filtered);
  return { success: true, deletedCount };
};

export const deleteModuleItemsBySection = (moduleKey, section) => {
  const items = getModuleItems(moduleKey);
  const filtered = items.filter((it) => it.section !== section);
  const deletedCount = items.length - filtered.length;
  saveModuleItems(moduleKey, filtered);
  return { success: true, deletedCount };
};


// ─── AUTHENTICATED LAYOUT MUTATION HELPERS ──────────────────────────────────
// All functions below verify the admin session before mutating data.

/**
 * Swap a member left or right within their row (by orderInLine).
 */
export const reorderMemberInRow = (moduleKey, memberId, direction) => {
  const auth = getAdminAuth();
  if (!auth) throw new Error('Admin session expired. Please log in again.');

  const items = getModuleItems(moduleKey);
  const member = items.find((it) => String(it.id) === String(memberId));
  if (!member) throw new Error(`Member ${memberId} not found.`);

  const rowMembers = items
    .filter((it) => it.section === member.section && (it.line || 1) === (member.line || 1))
    .sort((a, b) => (a.orderInLine || 1) - (b.orderInLine || 1));

  const idx = rowMembers.findIndex((it) => String(it.id) === String(memberId));
  const swapIdx = direction === 'left' ? idx - 1 : idx + 1;

  if (swapIdx < 0 || swapIdx >= rowMembers.length) {
    return { success: false, reason: 'Already at edge' };
  }

  const swapMember = rowMembers[swapIdx];
  const aCurrent = member.orderInLine || 1;
  const bCurrent = swapMember.orderInLine || 1;

  const updatedItems = items.map((it) => {
    if (String(it.id) === String(memberId)) return { ...it, orderInLine: bCurrent };
    if (String(it.id) === String(swapMember.id)) return { ...it, orderInLine: aCurrent };
    return it;
  });

  saveModuleItems(moduleKey, updatedItems);
  return { success: true };
};

/**
 * Move an entire row up or down within a section by swapping line numbers with the adjacent row.
 */
export const moveRowInSection = (moduleKey, section, lineNum, direction) => {
  const auth = getAdminAuth();
  if (!auth) throw new Error('Admin session expired. Please log in again.');

  const items = getModuleItems(moduleKey);
  const targetLine = direction === 'up' ? lineNum - 1 : lineNum + 1;

  const targetExists = items.some((it) => it.section === section && (it.line || 1) === targetLine);
  if (!targetExists) return { success: false, reason: 'No adjacent row to swap with' };

  const updatedItems = items.map((it) => {
    if (it.section === section && (it.line || 1) === lineNum) return { ...it, line: targetLine };
    if (it.section === section && (it.line || 1) === targetLine) return { ...it, line: lineNum };
    return it;
  });

  saveModuleItems(moduleKey, updatedItems);
  return { success: true };
};

/**
 * Delete all members in a specific row within a section, then re-number remaining rows
 * so there are no gaps (e.g. Rows 1, 3, 4 → Rows 1, 2, 3).
 */
export const deleteRowInSection = (moduleKey, section, lineNum) => {
  const auth = getAdminAuth();
  if (!auth) throw new Error('Admin session expired. Please log in again.');

  const items = getModuleItems(moduleKey);
  const remaining = items.filter((it) => !(it.section === section && (it.line || 1) === lineNum));

  // Re-number remaining lines in this section to close the gap
  const sectionLines = [
    ...new Set(remaining.filter((it) => it.section === section).map((it) => it.line || 1)),
  ].sort((a, b) => a - b);

  const lineMap = {};
  sectionLines.forEach((ln, i) => { lineMap[ln] = i + 1; });

  const renumbered = remaining.map((it) => {
    if (it.section === section) return { ...it, line: lineMap[it.line || 1] ?? it.line };
    return it;
  });

  saveModuleItems(moduleKey, renumbered);
  return { success: true };
};

/**
 * Inline field update for a team member — authenticated.
 */
export const updateMemberInlineFields = (moduleKey, memberId, fields) => {
  const auth = getAdminAuth();
  if (!auth) throw new Error('Admin session expired. Please log in again.');
  return updateModuleItem(moduleKey, memberId, {
    ...fields,
    title: fields.name || fields.title,
  });
};

// ────────────────────────────────────────────────────────────────────────────

export const deleteModuleItemByTitleAndDate = (moduleKey, title, date, force = false) => {
  const items = getModuleItems(moduleKey);
  const cleanTitle = (title || '').trim().toLowerCase();
  const cleanDate = (date || '').trim().toLowerCase();

  if (!cleanTitle || !cleanDate) {
    throw new Error('Both Title and Date are required for Title+Date deletion.');
  }

  // Matches either exact string or normalized comparison (supports title/name and date/academicYear/role)
  const matches = items.filter((item) => {
    const itemTitle = (item.title || item.name || '').trim().toLowerCase();
    const itemDate = (item.date || item.dates || item.publishDate || item.eventDate || item.academicYear || item.role || '').trim().toLowerCase();
    return itemTitle === cleanTitle && itemDate === cleanDate;
  });

  if (matches.length === 0) {
    throw new Error(`No matching record found with title "${title}" on date "${date}".`);
  }

  if (matches.length > 1 && !force) {
    return {
      conflict: true,
      count: matches.length,
      matchingIds: matches.map((m) => m.id),
      message: `Found ${matches.length} records matching "${title}" on "${date}". Please confirm forced deletion or delete by specific ID.`
    };
  }

  const deleteIds = new Set(matches.map((m) => String(m.id)));
  const remaining = items.filter((item) => !deleteIds.has(String(item.id)));
  saveModuleItems(moduleKey, remaining);

  return {
    success: true,
    deletedCount: matches.length,
    deletedIds: Array.from(deleteIds)
  };
};

export const resetModuleData = (moduleKey) => {
  const defaults = getInitialDataForModule(moduleKey);
  saveModuleItems(moduleKey, defaults);
  return defaults;
};
