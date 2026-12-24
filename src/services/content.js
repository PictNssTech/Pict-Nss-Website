/**
 * Website content for the public pages, read from the backend.
 * If the backend is unavailable, the content bundled with the site is used so
 * visitors never see an empty page.
 */
import { request } from './api';
import { activities, getActivitiesByYear, getActivityById, getActivityYears } from '../data/activities';
import { getCampsByYear, getCampById, getCampYears } from '../data/camps';
import { getTeachingSessionsByYear, getTeachingSessionById, getTeachingYears } from '../data/schoolteaching';
import { galleryImages } from '../data/gallery';

const PLACEHOLDER_IMAGE = '/nss.png';

const withFallback = async (load, fallback) => {
  try {
    return await load();
  } catch (err) {
    if (err.status && err.status < 500) throw err;
    console.warn('Showing bundled content:', err.message);
    return fallback();
  }
};

const fetchAll = async (path, params = '') => {
  const items = [];
  for (let page = 1; ; page += 1) {
    const result = await request(`${path}?limit=1000&page=${page}${params}`);
    items.push(...result.items);
    if (!result.items.length || items.length >= result.total) return items;
  }
};

// Records that have a year page and a detail page
const createReader = (path, bundled) => {
  const prepare = (item) => ({
    ...item,
    thumbnail: item.thumbnail || PLACEHOLDER_IMAGE,
    gallery: (item.gallery || []).filter(Boolean)
  });

  return {
    fetchYears: () => withFallback(() => request(`${path}/years`), bundled.years),

    fetchByYear: async (year) => {
      if (!/^\d{4}$/.test(year)) return [];
      const items = await withFallback(() => fetchAll(path, `&year=${year}`), () => bundled.byYear(year));
      return items.map(prepare);
    },

    // Resolves to null when the record does not exist
    fetchOne: async (id) => {
      try {
        const item = await withFallback(
          () => request(`${path}/${encodeURIComponent(id)}`),
          () => bundled.byId(id)
        );
        return item ? prepare(item) : null;
      } catch (err) {
        if (err.status === 404) return null;
        throw err;
      }
    }
  };
};

export const activityReader = createReader('/public/activities', {
  years: getActivityYears,
  byYear: getActivitiesByYear,
  byId: getActivityById
});

export const campReader = createReader('/public/camps', {
  years: getCampYears,
  byYear: getCampsByYear,
  byId: getCampById
});

export const teachingReader = createReader('/public/school-teaching', {
  years: getTeachingYears,
  byYear: getTeachingSessionsByYear,
  byId: getTeachingSessionById
});

export const fetchRecentActivities = async () => {
  const items = await withFallback(
    async () => (await request('/public/activities?limit=3')).items,
    () => activities.slice(0, 3)
  );
  return items.map((item) => ({ ...item, thumbnail: item.thumbnail || PLACEHOLDER_IMAGE }));
};

export const fetchGallery = () => withFallback(() => fetchAll('/public/gallery'), () => galleryImages);

// There are no bundled magazines to fall back on: the ones in src/data are samples
export const fetchMagazines = () => withFallback(() => fetchAll('/public/magazines'), () => []);
