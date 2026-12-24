/**
 * Loads and saves admin module content.
 * Activities use the backend. The other modules still use this browser's
 * localStorage until their endpoints are built.
 */
import {
  adminRequest,
  getModuleItems,
  createModuleItem,
  updateModuleItem,
  deleteModuleItemById,
  deleteModuleItemByTitleAndDate
} from './adminStore';

const UPLOAD_BATCH = 10;

export const isLiveModule = (moduleKey) => moduleKey === 'activities';

// --- Activities ---

// Form images are saved assets, or { file, url } for ones still to be uploaded
const uploadNewImages = async (images) => {
  const pending = images.filter((image) => image?.file);
  const uploaded = new Map();
  for (let i = 0; i < pending.length; i += UPLOAD_BATCH) {
    const batch = pending.slice(i, i + UPLOAD_BATCH);
    const body = new FormData();
    batch.forEach((image) => body.append('images', image.file));
    const assets = await adminRequest('/admin/uploads/activities', { method: 'POST', body });
    batch.forEach((image, n) => uploaded.set(image, assets[n]));
  }
  return images.map((image) => uploaded.get(image) || image);
};

const saveActivity = async (path, method, form, onUploaded) => {
  const [thumbnail, ...gallery] = await uploadNewImages([form.thumbnailAsset || null, ...(form.galleryAssets || [])]);
  // Lets the form remember finished uploads, so a retry does not repeat them
  onUploaded({ thumbnailAsset: thumbnail, galleryAssets: gallery });

  return adminRequest(path, {
    method,
    body: {
      title: form.title,
      year: form.year,
      eventDate: form.eventDate,
      dateText: form.dateText || '',
      location: form.location || '',
      volunteers: form.volunteers ?? null,
      shortDescription: form.shortDescription || '',
      description: form.description || '',
      objective: form.objective || '',
      outcome: form.outcome || '',
      thumbnail,
      gallery
    }
  });
};

const deleteActivitiesByTitleDate = async (title, date, force) => {
  try {
    const { deletedIds } = await adminRequest(`/admin/activities/by-title-date${force ? '?force=true' : ''}`, {
      method: 'DELETE',
      body: { title, date }
    });
    return { deletedCount: deletedIds.length };
  } catch (err) {
    if (err.status !== 409) throw err;
    return { conflict: true, count: err.details.length, message: `${err.message} IDs: ${err.details.join(', ')}` };
  }
};

// --- All modules ---

export const loadItems = async (moduleKey) =>
  isLiveModule(moduleKey) ? adminRequest('/admin/activities') : getModuleItems(moduleKey);

export const createItem = async (moduleKey, data, onUploaded) =>
  isLiveModule(moduleKey)
    ? saveActivity('/admin/activities', 'POST', data, onUploaded)
    : createModuleItem(moduleKey, data);

export const updateItem = async (moduleKey, id, data, onUploaded) =>
  isLiveModule(moduleKey)
    ? saveActivity(`/admin/activities/${encodeURIComponent(id)}`, 'PATCH', data, onUploaded)
    : updateModuleItem(moduleKey, id, data);

export const deleteItem = async (moduleKey, id) =>
  isLiveModule(moduleKey)
    ? adminRequest(`/admin/activities/${encodeURIComponent(id)}`, { method: 'DELETE' })
    : deleteModuleItemById(moduleKey, id);

export const deleteItemByTitleDate = async (moduleKey, title, date, force) =>
  isLiveModule(moduleKey)
    ? deleteActivitiesByTitleDate(title, date, force)
    : deleteModuleItemByTitleAndDate(moduleKey, title, date, force);
