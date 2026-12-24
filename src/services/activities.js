/**
 * Activities for the public pages, read from the backend.
 * If the backend is unavailable, the activities bundled with the site are used
 * so visitors never see an empty page.
 */
import { request } from './api';
import {
  getActivitiesByYear as bundledByYear,
  getActivityById as bundledById,
  getActivityYears as bundledYears
} from '../data/activities';

const PLACEHOLDER_IMAGE = '/nss.png';

const withFallback = async (load, fallback) => {
  try {
    return await load();
  } catch (err) {
    if (err.status && err.status < 500) throw err;
    console.warn('Showing bundled activities:', err.message);
    return fallback();
  }
};

const prepare = (activity) => ({
  ...activity,
  thumbnail: activity.thumbnail || PLACEHOLDER_IMAGE,
  gallery: (activity.gallery || []).filter(Boolean)
});

export const fetchActivityYears = () =>
  withFallback(() => request('/public/activities/years'), bundledYears);

export const fetchActivitiesByYear = async (year) => {
  if (!/^\d{4}$/.test(year)) return [];
  const items = await withFallback(
    async () => (await request(`/public/activities?year=${year}&limit=100`)).items,
    () => bundledByYear(year)
  );
  return items.map(prepare);
};

// Resolves to null when the activity does not exist
export const fetchActivity = async (id) => {
  try {
    const activity = await withFallback(
      () => request(`/public/activities/${encodeURIComponent(id)}`),
      () => bundledById(id)
    );
    return activity ? prepare(activity) : null;
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
};
