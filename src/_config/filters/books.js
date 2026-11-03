import {countCategories, groupByYearField} from './aggregate.js';

export const currentlyReading = books => {
  if (!books || !Array.isArray(books)) {
    return [];
  }

  return books.filter(book => book.data?.status === 'lendo');
};

export const booksByYear = (books, status = 'lido') => {
  if (!books || !Array.isArray(books)) {
    return {byYear: {}, years: []};
  }

  const readBooks = books.filter(book => book.data?.status === status);
  return groupByYearField(readBooks, 'attendedYear');
};

export const bookCategories = books => countCategories(books);
