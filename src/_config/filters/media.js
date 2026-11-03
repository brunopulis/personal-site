import {countCategories, groupByYearField} from './aggregate.js';
import {slugifyString} from './slugify.js';

export const groupByYear = items => groupByYearField(items, 'watchedYear');

export const filterByYear = (items, year) => {
  if (!items || !Array.isArray(items)) return [];
  return items.filter(i => String(i.data?.watchedYear) === String(year));
};

export const filterFavorites = items => {
  if (!items || !Array.isArray(items)) return [];
  return items.filter(i => i.data?.favorite === true);
};

export const mediaCategories = items => countCategories(items, {split: true});

export const categoriesSlugs = str => {
  if (!str) return '';

  const parts = Array.isArray(str) ? str : String(str).split(',');
  return parts
    .map(part => slugifyString(String(part).trim()))
    .filter(Boolean)
    .join(' ');
};
