/**
 * Loads and saves admin content through the backend.
 * The Team module (switched off in the dashboard) still uses this browser's
 * localStorage.
 */
import {
  adminRequest,
  getModuleItems,
  createModuleItem,
  updateModuleItem,
  deleteModuleItemById,
  deleteModuleItemByTitleAndDate
} from './adminStore';

// Module key in the dashboard -> name in the API
const API_NAMES = {
  activities: 'activities',
  camps: 'camps',
  schoolteaching: 'school-teaching',
  gallery: 'gallery',
  magazine: 'magazines'
};

const MAX_BATCH_FILES = 10;
const MAX_BATCH_BYTES = 40 * 1024 * 1024;

export const isLiveModule = (moduleKey) => moduleKey in API_NAMES;

const recordPath = (moduleKey, id = '') => `/admin/${API_NAMES[moduleKey]}/${encodeURIComponent(id)}`;

const isNewFile = (value) => value?.file instanceof File;

const findNewFiles = (value) => {
  if (!value || typeof value !== 'object') return [];
  return isNewFile(value) ? [value] : Object.values(value).flatMap(findNewFiles);
};

const replaceNewFiles = (value, uploaded) => {
  if (!value || typeof value !== 'object') return value;
  if (isNewFile(value)) return uploaded.get(value) || value;
  if (Array.isArray(value)) return value.map((item) => replaceNewFiles(item, uploaded));
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replaceNewFiles(item, uploaded)]));
};

const inBatches = (files) => {
  const batches = [];
  let bytes = 0;
  files.forEach((item) => {
    const current = batches[batches.length - 1];
    if (!current || current.length === MAX_BATCH_FILES || bytes + item.file.size > MAX_BATCH_BYTES) {
      batches.push([item]);
      bytes = item.file.size;
    } else {
      current.push(item);
      bytes += item.file.size;
    }
  });
  return batches;
};

// Uploads the files chosen in the form and returns the form with their stored
// versions. onProgress keeps finished uploads, so a retry does not repeat them.
const uploadNewFiles = async (moduleKey, form, onProgress) => {
  let current = form;
  for (const batch of inBatches(findNewFiles(form))) {
    const body = new FormData();
    batch.forEach((item) => body.append('files', item.file));
    const assets = await adminRequest(`/admin/uploads/${API_NAMES[moduleKey]}`, { method: 'POST', body });
    current = replaceNewFiles(current, new Map(batch.map((item, i) => [item, assets[i]])));
    onProgress(current);
  }
  return current;
};

const removeEmptyLines = (form) =>
  Object.fromEntries(
    Object.entries(form).map(([key, value]) => [
      key,
      Array.isArray(value) ? value.filter((item) => typeof item !== 'string' || item.trim()) : value
    ])
  );

const save = async (moduleKey, path, method, form, onProgress) =>
  adminRequest(path, { method, body: removeEmptyLines(await uploadNewFiles(moduleKey, form, onProgress)) });

export const loadItems = async (moduleKey) =>
  isLiveModule(moduleKey) ? adminRequest(recordPath(moduleKey)) : getModuleItems(moduleKey);

export const createItem = async (moduleKey, form, onProgress) => {
  if (!isLiveModule(moduleKey)) return createModuleItem(moduleKey, form);
  if (moduleKey === 'gallery') {
    const added = await save(moduleKey, '/admin/gallery/bulk', 'POST', form, onProgress);
    return { title: added.length === 1 ? form.title : `${form.title} (${added.length} photos)` };
  }
  return save(moduleKey, recordPath(moduleKey), 'POST', form, onProgress);
};

export const updateItem = async (moduleKey, id, form, onProgress) =>
  isLiveModule(moduleKey)
    ? save(moduleKey, recordPath(moduleKey, id), 'PATCH', form, onProgress)
    : updateModuleItem(moduleKey, id, form);

export const deleteItem = async (moduleKey, id) =>
  isLiveModule(moduleKey)
    ? adminRequest(recordPath(moduleKey, id), { method: 'DELETE' })
    : deleteModuleItemById(moduleKey, id);

export const deleteItemByTitleDate = async (moduleKey, title, date, force) => {
  if (!isLiveModule(moduleKey)) return deleteModuleItemByTitleAndDate(moduleKey, title, date, force);
  try {
    const path = `/admin/${API_NAMES[moduleKey]}/by-title-date${force ? '?force=true' : ''}`;
    const { deletedIds } = await adminRequest(path, { method: 'DELETE', body: { title, date } });
    return { deletedCount: deletedIds.length };
  } catch (err) {
    if (err.status !== 409) throw err;
    return { conflict: true, count: err.details.length, message: `${err.message} IDs: ${err.details.join(', ')}` };
  }
};
