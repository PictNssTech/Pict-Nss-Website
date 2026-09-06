/**
 * adminStore.js - Frontend State & Data Service for PICT NSS Admin Portal
 * Handles simulated authentication, OTP sessions, and local CRUD state
 * before full backend endpoints are connected.
 */

import { activities as initialActivities } from '../../data/activities';
import { camps as initialCamps } from '../../data/camps';
import { teachingSessions as initialTeaching } from '../../data/schoolteaching';
import { galleryImages as initialGallery } from '../../data/gallery';
import { magazines as initialMagazines } from '../../data/magazine';
import { teamMembers as initialTeam } from '../../data/team';

const AUTH_STORAGE_KEY = 'pict_nss_admin_auth';
const OTP_STORAGE_KEY = 'pict_nss_admin_otp_pending';
const DATA_STORAGE_PREFIX = 'pict_nss_data_';

// Default allowed admin accounts
export const ALLOWED_ADMINS = [
  'admin@pictnss.com',
  'nss@pict.edu',
  'editor@pictnss.com'
];

// Maximum session lifetime: 4 hours
const MAX_SESSION_DURATION_MS = 4 * 60 * 60 * 1000;

// --- AUTHENTICATION HELPERS ---

export const getAdminAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;

    const auth = JSON.parse(raw);

    // Validate session timestamp against max lifetime
    if (!auth.loggedInAt || Date.now() - new Date(auth.loggedInAt).getTime() > MAX_SESSION_DURATION_MS) {
      console.warn('Admin session expired. Logging out.');
      adminLogout();
      return null;
    }

    return auth;
  } catch (err) {
    console.error('Failed to read admin auth:', err);
    adminLogout();
    return null;
  }
};

export const initiateAdminLogin = async (email, password) => {
  // Simulate server response delay
  await new Promise((resolve) => setTimeout(resolve, 400));

  const cleanEmail = (email || '').trim().toLowerCase();
  
  if (!cleanEmail) {
    throw new Error('Please enter an admin email address.');
  }

  // Security: Enforce authorized admin emails only
  const isAllowed = ALLOWED_ADMINS.some((admin) => admin.toLowerCase() === cleanEmail);
  if (!isAllowed) {
    throw new Error('Unauthorized account. Only designated PICT NSS administrative emails are permitted.');
  }

  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  // Generate a mock 6-digit OTP (and record demo OTP for easy developer testing)
  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const tempAuthId = 'temp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);

  const otpSession = {
    tempAuthId,
    email: cleanEmail,
    otp: otpCode, // in real backend this is hashed & sent via Nodemailer
    expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
    attempts: 0
  };

  sessionStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(otpSession));

  return {
    success: true,
    tempAuthId,
    email: cleanEmail,
    demoOtp: otpCode // For local preview convenience
  };
};

export const verifyAdminOtp = async (tempAuthId, enteredOtp) => {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const raw = sessionStorage.getItem(OTP_STORAGE_KEY);
  if (!raw) {
    throw new Error('No active OTP session found. Please sign in again.');
  }

  const session = JSON.parse(raw);

  if (Date.now() > session.expiresAt) {
    sessionStorage.removeItem(OTP_STORAGE_KEY);
    throw new Error('OTP has expired. Please request a new code.');
  }

  // Accept generated OTP or universal testing master code 123456
  const isValid = enteredOtp === session.otp || enteredOtp === '123456';

  if (!isValid) {
    session.attempts = (session.attempts || 0) + 1;
    if (session.attempts >= 5) {
      sessionStorage.removeItem(OTP_STORAGE_KEY);
      throw new Error('Maximum attempts exceeded. Please login again.');
    }
    sessionStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(session));
    throw new Error(`Invalid OTP. (${5 - session.attempts} attempts remaining)`);
  }

  // Success: persist authenticated token
  const authPayload = {
    email: session.email,
    name: session.email.split('@')[0].toUpperCase(),
    role: session.email.includes('editor') ? 'editor' : 'super_admin',
    token: 'jwt_mock_' + Date.now(),
    loggedInAt: new Date().toISOString()
  };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authPayload));
  sessionStorage.removeItem(OTP_STORAGE_KEY);

  return {
    success: true,
    admin: authPayload
  };
};

export const resendAdminOtp = async () => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  const raw = sessionStorage.getItem(OTP_STORAGE_KEY);
  if (!raw) throw new Error('Session expired. Please start login again.');

  const session = JSON.parse(raw);
  const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
  session.otp = newOtp;
  session.expiresAt = Date.now() + 5 * 60 * 1000;
  sessionStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(session));

  return {
    success: true,
    demoOtp: newOtp
  };
};

export const adminLogout = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  sessionStorage.removeItem(OTP_STORAGE_KEY);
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
