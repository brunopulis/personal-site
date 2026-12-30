import {groupByYearField} from './aggregate.js';

export const groupByYear = items => groupByYearField(items, 'watchedYear');

export const filterByYear = (items, year, status = 'assistido') => {
  if (!items || !Array.isArray(items)) return [];
  return items.filter(
    i => String(i.data?.watchedYear) === String(year) && (!status || i.data?.status === status)
  );
};

export const filterFavorites = items => {
  if (!items || !Array.isArray(items)) return [];
  return items.filter(i => i.data?.favorite === true);
};
