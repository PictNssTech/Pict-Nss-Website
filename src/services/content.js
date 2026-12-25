/**
 * Website content for the public pages, read from the backend.
 * If the backend is unavailable, the content bundled with the site is used so
 * visitors never see an empty page.
 */
import { request } from './api';
import { activities, getActivitiesByYear, getActivityById, getActivityYears } from '../data/activities';
import { getCampsByYear, getCampById, getCampYears } from '../data/camps';
import { teachingSessions, getTeachingSessionsByYear, getTeachingSessionById, getTeachingYears } from '../data/schoolteaching';
import { galleryImages } from '../data/gallery';
import { blogs } from '../data/blogs';
import { teamMembers } from '../data/team';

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

const matches = (filters) => (item) =>
  Object.entries(filters).every(([key, value]) =>
    key === 'search'
      ? `${item.title} ${item.author} ${item.category} ${item.description}`.toLowerCase().includes(value.toLowerCase())
      : String(item[key]) === String(value)
  );

// One page of a list: { items, total }
const fetchPage = async (path, bundled, filters, page, limit) => {
  const { items, total } = await withFallback(
    () => request(`${path}?${new URLSearchParams({ ...filters, page, limit })}`),
    () => {
      const found = bundled().filter(matches(filters));
      return { items: found.slice((page - 1) * limit, page * limit), total: found.length };
    }
  );
  return { items, total };
};

const prepare = (item) => ({
  ...item,
  thumbnail: item.thumbnail || PLACEHOLDER_IMAGE,
  gallery: (item.gallery || []).filter(Boolean)
});

// Records that have a detail page, and mostly a page per year
const createReader = (path, bundled) => ({
  fetchYears: () => withFallback(() => request(`${path}/years`), bundled.years),

  fetchByYear: async (year) => {
    if (!/^\d{4}$/.test(year)) return [];
    const items = await withFallback(() => fetchAll(path, `&year=${year}`), () => bundled.byYear(year));
    return items.map(prepare);
  },

  // The newest records
  fetchNewest: async (limit) => (await fetchPage(path, () => bundled.all, {}, 1, limit)).items.map(prepare),

  // One short set of cards. filters: { year, search }
  fetchCards: async (filters, page, limit) => {
    if (filters.year && !/^\d{4}$/.test(filters.year)) return { items: [], total: 0 };
    const result = await fetchPage(path, () => bundled.all, filters, page, limit);
    return { ...result, items: result.items.map(prepare) };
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
});

export const activityReader = createReader('/public/activities', {
  all: activities,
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
  all: teachingSessions,
  years: getTeachingYears,
  byYear: getTeachingSessionsByYear,
  byId: getTeachingSessionById
});

export const blogReader = createReader('/public/blogs', {
  all: blogs,
  byId: (id) => blogs.find((blog) => blog.id === id)
});

export const fetchTeam = () => withFallback(() => fetchAll('/public/team'), () => teamMembers);

export const fetchGalleryPage = (filters, page, limit) =>
  fetchPage('/public/gallery', () => galleryImages, filters, page, limit);

// The categories and years that have photos, the number of photos, and how many are in each category
export const fetchGalleryFilters = () => {
  const valuesOf = (key) => [...new Set(galleryImages.map((photo) => photo[key]).filter(Boolean))].sort();
  return withFallback(
    () => request('/public/gallery/filters'),
    () => {
      const category = valuesOf('category');
      const countOf = (name) => galleryImages.filter((photo) => photo.category === name).length;
      return {
        category,
        year: valuesOf('year').reverse(),
        total: galleryImages.length,
        counts: { category: Object.fromEntries(category.map((name) => [name, countOf(name)])) }
      };
    }
  );
};

// There are no bundled magazines to fall back on
export const fetchMagazines = (filters, page, limit) => fetchPage('/public/magazines', () => [], filters, page, limit);
