import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {slugifyString} from '../_config/filters/slugify.js';
import {buildTagGroups} from '../_config/taxonomy/tags-core.js';
import {
  buildActivity,
  buildRecords,
  buildYearRows,
  dateKeyFromDate,
  extractDateKey,
  formatDateLong,
  formatDateShort
} from '../_config/stats.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..');

function getAllFiles(dir) {
  const files = [];
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, {withFileTypes: true});
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        files.push(fullPath);
      }
    }
  }
  walk(dir);
  return files;
}

function countWords(content) {
  const text = content
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.split(' ').filter(w => w.length > 0).length;
}

function extractFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};

  const frontmatter = {};
  const lines = match[1].split(/\r?\n/);
  let currentKey = null;
  let currentArray = [];

  const flush = () => {
    if (!currentKey) return;
    if (currentArray.length > 0) {
      frontmatter[currentKey] = currentArray;
    } else if (frontmatter[currentKey] === undefined) {
      frontmatter[currentKey] = null;
    }
    currentKey = null;
    currentArray = [];
  };

  for (const line of lines) {
    const keyMatch = line.match(/^(\w+):\s*(.*)$/);
    if (keyMatch) {
      flush();
      const key = keyMatch[1];
      const value = keyMatch[2].trim();

      if (value === '') {
        currentKey = key;
        currentArray = [];
      } else if (value.startsWith('[')) {
        const arrayContent = value.slice(1, -1);
        frontmatter[key] = arrayContent
          .split(',')
          .map(s => s.trim().replace(/^['"]|['"]$/g, ''))
          .filter(Boolean);
      } else {
        frontmatter[key] = value.replace(/^['"]|['"]$/g, '');
      }
    } else if (currentKey && line.match(/^\s+-\s+(.+)$/)) {
      currentArray.push(
        line
          .match(/^\s+-\s+(.+)$/)[1]
          .trim()
          .replace(/^['"]|['"]$/g, '')
      );
    }
  }
  flush();

  return frontmatter;
}

function processContent(baseDir, subDir, type) {
  const files = getAllFiles(path.join(baseDir, subDir));

  return files.map(file => {
    const content = fs.readFileSync(file, 'utf-8');
    const frontmatter = extractFrontmatter(content);
    const dateKey = extractDateKey(frontmatter.pubDate ?? frontmatter.date);
    const textContent = content.replace(/^---\r?\n[\s\S]*?\r?\n---/, '').trim();
    const markdownContent = textContent
      .replace(/!\[.*?\]\(.*?\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/[*_`~]/g, '')
      .replace(/^\s*[-*+]\s+/gm, '')
      .replace(/^\s*\d+\.\s+/gm, '');
    const title = frontmatter.title || path.basename(file, '.md');
    const tags = Array.isArray(frontmatter.tags) ? frontmatter.tags : [];

    return {
      file,
      type,
      title,
      category: frontmatter.category || null,
      dateKey,
      words: countWords(markdownContent),
      tags,
      url: type === 'post' ? `/blog/${slugifyString(title)}/` : null
    };
  });
}

function readCollection(baseDir, subDir, fields) {
  const files = getAllFiles(path.join(baseDir, subDir));
  return files.map(file => {
    const content = fs.readFileSync(file, 'utf-8');
    const frontmatter = extractFrontmatter(content);
    const dateKey = extractDateKey(frontmatter.watchedDate ?? frontmatter.pubDate ?? frontmatter.date);
    return {
      file,
      ...fields(frontmatter, file, dateKey)
    };
  });
}

function buildTagLevel(count, maxCount) {
  if (count <= 0) return 0;
  if (count >= Math.max(2, maxCount * 0.4)) return 4;
  if (count >= Math.max(2, maxCount * 0.2)) return 3;
  if (count >= 2) return 2;
  return 1;
}

export default function () {
  const srcDir = path.join(rootDir, 'src', 'content');
  const todayDate = new Date();
  const today = dateKeyFromDate(todayDate);

  const posts = processContent(srcDir, 'posts', 'post');
  const notes = processContent(srcDir, 'notes', 'note');
  const likes = processContent(srcDir, 'likes', 'like');
  const poetry = processContent(srcDir, 'poetry', 'poetry');

  const books = readCollection(srcDir, 'books', (fm, file, dateKey) => ({
    title: fm.title || path.basename(file, '.md'),
    status: fm.status,
    category: fm.category?.trim() || null,
    rating: Number(fm.rating) || 0,
    year: Number(fm.attendedYear) || Number(dateKey?.slice(0, 4)) || null,
    tags: Array.isArray(fm.tags) ? fm.tags : [],
    dateKey
  }));
  const readBooks = books.filter(book => book.status === 'lido');

  const movies = readCollection(srcDir, 'watching/movies', (fm, file, dateKey) => ({
    title: fm.title || path.basename(file, '.md'),
    category: fm.category?.trim() || null,
    rating: Number(fm.rating) || 0,
    favorite: fm.favorite === true || fm.favorite === 'true',
    year: Number(fm.watchedYear) || Number(dateKey?.slice(0, 4)) || null,
    tags: Array.isArray(fm.tags) ? fm.tags : [],
    dateKey
  }));

  const shows = readCollection(srcDir, 'watching/shows', (fm, file, dateKey) => ({
    title: fm.title || path.basename(file, '.md'),
    category: fm.category?.trim() || null,
    rating: Number(fm.rating) || 0,
    favorite: fm.favorite === true || fm.favorite === 'true',
    year: Number(fm.watchedYear) || Number(dateKey?.slice(0, 4)) || null,
    tags: Array.isArray(fm.tags) ? fm.tags : [],
    dateKey
  }));

  // Tags use the same normalization as /tags/ so counts line up.
  const allItems = [...posts, ...notes, ...likes, ...poetry, ...books, ...movies, ...shows];
  const tagRows = [];
  allItems.forEach(item => {
    const uniqueTags = new Set(item.tags.map(tag => String(tag).trim()).filter(Boolean));
    uniqueTags.forEach(tag => tagRows.push({tag, item: item.file}));
  });
  const tagGroups = buildTagGroups(tagRows);
  const tagsWithCount = tagGroups.map(tag => ({
    name: tag.name,
    slug: tag.slug,
    count: tag.items.length
  }));
  const maxTagCount = Math.max(...tagsWithCount.map(tag => tag.count), 0);
  const tags = tagsWithCount
    .map(tag => ({...tag, level: buildTagLevel(tag.count, maxTagCount)}))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'pt-BR'));

  // Post categories.
  const categoryCounts = new Map();
  posts.forEach(post => {
    if (!post.category) return;
    categoryCounts.set(post.category, (categoryCounts.get(post.category) || 0) + 1);
  });
  const maxCategoryCount = Math.max(...categoryCounts.values(), 0);
  const categories = Array.from(categoryCounts.entries())
    .map(([name, count]) => ({
      name,
      slug: slugifyString(name),
      count,
      barPct: maxCategoryCount > 0 ? Math.round((count / maxCategoryCount) * 100) : 0
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'pt-BR'));

  const postsByYear = {};
  posts.forEach(post => {
    const year = post.dateKey?.slice(0, 4);
    if (!year) return;
    postsByYear[year] = (postsByYear[year] || 0) + 1;
  });
  const yearsSorted = Object.keys(postsByYear).sort((a, b) => b - a);

  const activity = buildActivity(
    [
      ...posts.map(post => ({date: post.dateKey, type: 'post'})),
      ...notes.map(note => ({date: note.dateKey, type: 'note'})),
      ...likes.map(like => ({date: like.dateKey, type: 'like'}))
    ],
    {today}
  );

  // Books.
  const booksByYearMap = new Map();
  const bookCategoryMap = new Map();
  let ratingSum = 0;
  let ratedCount = 0;
  readBooks.forEach(book => {
    if (book.year) booksByYearMap.set(book.year, (booksByYearMap.get(book.year) || 0) + 1);
    if (book.category) bookCategoryMap.set(book.category, (bookCategoryMap.get(book.category) || 0) + 1);
    if (book.rating > 0) {
      ratingSum += book.rating;
      ratedCount++;
    }
  });
  const maxBooksYear = Math.max(...booksByYearMap.values(), 0);
  const booksByYear = Array.from(booksByYearMap.entries())
    .map(([year, count]) => ({
      year: String(year),
      count,
      barPct: maxBooksYear > 0 ? Math.round((count / maxBooksYear) * 100) : 0
    }))
    .sort((a, b) => Number(b.year) - Number(a.year));
  const allBookCategoryRows = Array.from(bookCategoryMap.entries())
    .map(([name, count]) => ({name, slug: slugifyString(name), count}))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'pt-BR'));
  const maxBookCategory = allBookCategoryRows[0]?.count ?? 0;
  const bookCategories = allBookCategoryRows.slice(0, 6).map(category => ({
    ...category,
    barPct: maxBookCategory > 0 ? Math.round((category.count / maxBookCategory) * 100) : 0
  }));

  // Movies and shows.
  const watchingByYearMap = new Map();
  const watchingCategoryMap = new Map();
  let favorites = 0;
  movies.forEach(movie => {
    if (movie.favorite) favorites++;
    if (movie.category) {
      watchingCategoryMap.set(movie.category, (watchingCategoryMap.get(movie.category) || 0) + 1);
    }
    if (movie.year) {
      const current = watchingByYearMap.get(movie.year) || {movies: 0, shows: 0, total: 0};
      current.movies++;
      current.total++;
      watchingByYearMap.set(movie.year, current);
    }
  });
  shows.forEach(show => {
    if (show.favorite) favorites++;
    if (show.category) {
      watchingCategoryMap.set(show.category, (watchingCategoryMap.get(show.category) || 0) + 1);
    }
    if (show.year) {
      const current = watchingByYearMap.get(show.year) || {movies: 0, shows: 0, total: 0};
      current.shows++;
      current.total++;
      watchingByYearMap.set(show.year, current);
    }
  });
  const maxWatchingYear = Math.max(...Array.from(watchingByYearMap.values()).map(item => item.total), 0);
  const watchingByYear = Array.from(watchingByYearMap.entries())
    .map(([year, data]) => ({
      year: String(year),
      ...data,
      barPct: maxWatchingYear > 0 ? Math.round((data.total / maxWatchingYear) * 100) : 0
    }))
    .sort((a, b) => Number(b.year) - Number(a.year));
  const allWatchingCategoryRows = Array.from(watchingCategoryMap.entries())
    .map(([name, count]) => ({name, count}))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'pt-BR'));
  const maxWatchingCategory = allWatchingCategoryRows[0]?.count ?? 0;
  const watchingCategories = allWatchingCategoryRows.slice(0, 6).map(category => ({
    ...category,
    barPct: maxWatchingCategory > 0 ? Math.round((category.count / maxWatchingCategory) * 100) : 0
  }));

  // Year-by-year table.
  const yearRows = buildYearRows({
    posts,
    notes,
    likes,
    books: readBooks,
    movies,
    shows
  });

  // Records and milestones.
  const records = buildRecords({posts, today});
  const withDateLabel = post => (post ? {...post, dateLabel: formatDateShort(post.dateKey)} : null);
  records.firstPost = withDateLabel(records.firstPost);
  records.latestPost = withDateLabel(records.latestPost);
  records.longestPosts = records.longestPosts.map(withDateLabel);
  records.milestones = records.milestones.map(milestone => ({
    ...milestone,
    dateLabel: formatDateShort(milestone.dateKey)
  }));

  const totalPosts = posts.length;
  const totalNotes = notes.length;
  const totalLikes = likes.length;
  const totalPoems = poetry.length;
  const totalMovies = movies.length;
  const totalShows = shows.length;
  const totalBooks = readBooks.length;

  let totalWords = 0;
  posts.forEach(post => {
    totalWords += post.words;
  });
  const averageWordsPerPost = totalPosts > 0 ? Math.round(totalWords / totalPosts) : 0;

  const readingMinutes = Math.round(totalWords / 200);
  const readingHours = Math.floor(readingMinutes / 60);
  const readingRest = readingMinutes % 60;
  const readingTimeLabel =
    readingHours > 0 ? `${readingHours}h ${String(readingRest).padStart(2, '0')}min` : `${readingRest}min`;

  const totalRecords =
    totalPosts + totalNotes + totalLikes + totalBooks + totalMovies + totalShows + totalPoems;

  return {
    today,
    currentYear: today.slice(0, 4),
    generatedAt: formatDateLong(today),
    totalPosts,
    totalContent: totalPosts,
    totalWords,
    averageWordsPerPost,
    readingTime: {minutes: readingMinutes, label: readingTimeLabel},
    totalTags: tags.length,
    totalBooks,
    totalNotes,
    totalLikes,
    totalMovies,
    totalShows,
    totalPoems,
    totalRecords,
    allTags: tags.map(tag => tag.name),
    tags,
    categories,
    postsByYear,
    yearsSorted,
    yearRows,
    contentTypes: [
      {key: 'posts', label: 'Posts', count: totalPosts, href: '/blog/'},
      {key: 'notes', label: 'Notas', count: totalNotes, href: '/notes/'},
      {key: 'likes', label: 'Curtidas', count: totalLikes, href: '/likes/'},
      {key: 'books', label: 'Livros lidos', count: totalBooks, href: '/bookshelf/'},
      {key: 'movies', label: 'Filmes', count: totalMovies, href: '/watching/movies/'},
      {key: 'shows', label: 'Séries', count: totalShows, href: '/watching/shows/'},
      {key: 'poetry', label: 'Poemas', count: totalPoems, href: '/poetry/'},
      {key: 'tags', label: 'Tags', count: tags.length, href: '/tags/'}
    ],
    activity,
    books: {
      total: totalBooks,
      byYear: booksByYear,
      topCategories: bookCategories,
      averageRating: ratedCount > 0 ? ratingSum / ratedCount : 0,
      averageRatingLabel: ratedCount > 0 ? (ratingSum / ratedCount).toFixed(1).replace('.', ',') : '—',
      ratedCount
    },
    watching: {
      totalMovies,
      totalShows,
      total: totalMovies + totalShows,
      favorites,
      byYear: watchingByYear,
      topCategories: watchingCategories
    },
    records
  };
}
