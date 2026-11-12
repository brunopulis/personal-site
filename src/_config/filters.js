import {archiveByYear} from './filters/archive-by-year.js';
import {bookCategories, booksByYear, currentlyReading} from './filters/books.js';
import {formatDate, toRfc822Date} from './filters/dates.js';
import {head} from './filters/head.js';
import {htmlDateString} from './filters/htmlDateString.js';
import {htmlToAbsoluteUrls} from './filters/htmlToAbsoluteUrls.js';
import {lastModified} from './filters/last-modified.js';
import {limit} from './filters/limit.js';
import {localPoster} from './filters/localPoster.js';
import {
  categoriesSlugs,
  filterByYear,
  filterFavorites,
  groupByYear,
  mediaCategories
} from './filters/media.js';
import {readableDate} from './filters/readableDate.js';
import {readingTime} from './filters/readingTime.js';
import {renderTransforms} from './filters/render-transforms.js';
import {slugifyString} from './filters/slugify.js';
import {sortByDate} from './filters/sort-by-date.js';
import {splitlines} from './filters/splitlines.js';
import {startsWith} from './filters/starts-with.js';
import {striptags} from './filters/striptags.js';
import {concat, where} from './filters/where.js';
import {xmlEscape} from './filters/xmlEscape.js';

export {formatNumber} from './filters/formatNumber.js';

export default {
  archiveByYear,
  bookCategories,
  booksByYear,
  categoriesSlugs,
  currentlyReading,
  formatDate,
  head,
  htmlDateString,
  htmlToAbsoluteUrls,
  lastModified,
  limit,
  localPoster,
  filterByYear,
  filterFavorites,
  groupByYear,
  mediaCategories,
  readableDate,
  readingTime,
  renderTransforms,
  slugifyString,
  sortByDate,
  striptags,
  splitlines,
  startsWith,
  toRfc822Date,
  concat,
  where,
  xmlEscape
};
