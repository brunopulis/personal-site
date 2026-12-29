import {slugifyString} from './filters/slugify.js';

const DAY_MS = 86400000;

export const MONTHS_SHORT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez'
];
export const MONTHS_LONG = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro'
];
export const WEEKDAYS_SHORT = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

const pad = value => String(value).padStart(2, '0');

export const dateKeyFromDate = date => {
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  return `${year}-${month}-${day}`;
};

export const extractDateKey = value => {
  if (!value) return null;

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return dateKeyFromDate(value);
  }

  const match = String(value).match(/(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    return null;
  }

  return `${year}-${month}-${day}`;
};

export const parseDateKey = key => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

export const addDays = (key, amount) => {
  const date = parseDateKey(key);
  date.setUTCDate(date.getUTCDate() + amount);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

const addMonthsClamped = (key, amount) => {
  const [year, month, day] = key.split('-').map(Number);
  const totalMonths = year * 12 + (month - 1) + amount;
  const nextYear = Math.floor(totalMonths / 12);
  const nextMonth = ((totalMonths % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(nextYear, nextMonth + 1, 0)).getUTCDate();
  return `${nextYear}-${pad(nextMonth + 1)}-${pad(Math.min(day, lastDay))}`;
};

const addYearsClamped = (key, amount) => addMonthsClamped(key, amount * 12);

export const diffDays = (startKey, endKey) =>
  Math.round((parseDateKey(endKey).getTime() - parseDateKey(startKey).getTime()) / DAY_MS);

export const weekStartKey = key => {
  const date = parseDateKey(key);
  const weekday = date.getUTCDay();
  const offset = weekday === 0 ? -6 : 1 - weekday;
  return addDays(key, offset);
};

export const weekEndKey = key => addDays(weekStartKey(key), 6);

export const monthKeyOf = key => key.slice(0, 7);

export const formatDateLong = key => {
  const [year, month, day] = key.split('-').map(Number);
  return `${day} de ${MONTHS_LONG[month - 1]} de ${year}`;
};

export const formatDateShort = key => {
  const [year, month, day] = key.split('-').map(Number);
  return `${day} ${MONTHS_SHORT[month - 1]} ${year}`;
};

export const formatMonthYear = monthKey => {
  const [year, month] = monthKey.split('-').map(Number);
  return `${MONTHS_LONG[month - 1]} de ${year}`;
};

export const formatMonthShort = monthKey => {
  const [year, month] = monthKey.split('-').map(Number);
  return `${MONTHS_SHORT[month - 1]} ${year}`;
};

export const formatDateRange = (startKey, endKey) => {
  const [startYear, startMonth, startDay] = startKey.split('-').map(Number);
  const [endYear, endMonth, endDay] = endKey.split('-').map(Number);

  if (startYear === endYear && startMonth === endMonth) {
    return `${startDay}–${endDay} ${MONTHS_SHORT[endMonth - 1]} ${endYear}`;
  }

  if (startYear === endYear) {
    return `${startDay} ${MONTHS_SHORT[startMonth - 1]} – ${endDay} ${MONTHS_SHORT[endMonth - 1]} ${endYear}`;
  }

  return `${formatDateShort(startKey)} – ${formatDateShort(endKey)}`;
};

export const diffYMD = (startKey, endKey) => {
  if (diffDays(startKey, endKey) < 0) {
    return {days: 0, years: 0, months: 0, daysRemainder: 0, label: '0 dias'};
  }

  let cursor = startKey;
  let years = 0;
  let months = 0;

  while (diffDays(addYearsClamped(cursor, 1), endKey) >= 0) {
    cursor = addYearsClamped(cursor, 1);
    years++;
  }
  while (diffDays(addMonthsClamped(cursor, 1), endKey) >= 0) {
    cursor = addMonthsClamped(cursor, 1);
    months++;
  }

  const daysRemainder = diffDays(cursor, endKey);
  const parts = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? 'ano' : 'anos'}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? 'mês' : 'meses'}`);
  if (daysRemainder > 0 || parts.length === 0) {
    parts.push(`${daysRemainder} ${daysRemainder === 1 ? 'dia' : 'dias'}`);
  }

  const label =
    parts.length > 2 ? `${parts.slice(0, -1).join(', ')} e ${parts[parts.length - 1]}` : parts.join(' e ');

  return {
    days: diffDays(startKey, endKey),
    years,
    months,
    daysRemainder,
    label
  };
};

const todayKeyFrom = today => {
  if (typeof today === 'string') {
    return extractDateKey(today) ?? dateKeyFromDate(new Date());
  }
  return dateKeyFromDate(today ?? new Date());
};

const plural = (count, singular, pluralLabel) => `${count} ${count === 1 ? singular : pluralLabel}`;

const percent = (value, max) => (max > 0 ? Math.round((value / max) * 100) : 0);

const percentDecimal = (value, max) => (max > 0 ? Math.round((value / max) * 1000) / 10 : 0);

const summarizeEntries = entries => {
  const counts = new Map();
  const normalized = [];

  entries.forEach(entry => {
    const dateKey = extractDateKey(entry.date);
    if (!dateKey) return;
    const type = entry.type || 'post';
    normalized.push({date: dateKey, type});
    counts.set(dateKey, (counts.get(dateKey) || 0) + 1);
  });

  return {counts, normalized};
};

export const buildActivity = (entries = [], {today} = {}) => {
  const todayKey = todayKeyFrom(today);
  const {counts, normalized} = summarizeEntries(entries);
  const activeKeys = Array.from(counts.keys()).sort();

  let longestStreak = {length: 0, start: null, end: null};
  let runStart = null;
  let previous = null;
  let runLength = 0;

  activeKeys.forEach(key => {
    if (previous && diffDays(previous, key) === 1) {
      runLength++;
    } else {
      runStart = key;
      runLength = 1;
    }

    if (runLength > longestStreak.length) {
      longestStreak = {length: runLength, start: runStart, end: key};
    }
    previous = key;
  });

  const streakCursor = counts.has(todayKey)
    ? todayKey
    : counts.has(addDays(todayKey, -1))
      ? addDays(todayKey, -1)
      : null;
  let currentStreak = 0;
  if (streakCursor) {
    let cursor = streakCursor;
    while (counts.has(cursor)) {
      currentStreak++;
      cursor = addDays(cursor, -1);
    }
  }

  let longestGap = {days: 0, start: null, end: null};
  for (let i = 1; i < activeKeys.length; i++) {
    const gap = diffDays(activeKeys[i - 1], activeKeys[i]) - 1;
    if (gap > longestGap.days) {
      longestGap = {days: gap, start: activeKeys[i - 1], end: activeKeys[i]};
    }
  }

  const averageGapDays =
    activeKeys.length > 1
      ? Math.round(
          (diffDays(activeKeys[0], activeKeys[activeKeys.length - 1]) / (activeKeys.length - 1)) * 10
        ) / 10
      : 0;

  let busiestDay = {date: null, count: 0};
  activeKeys.forEach(key => {
    const count = counts.get(key);
    if (count > busiestDay.count) {
      busiestDay = {date: key, count};
    }
  });

  const weekCounts = new Map();
  const monthCounts = new Map();
  let weekdayCounts = Array.from({length: 7}, () => 0);
  let monthOfYearCounts = Array.from({length: 12}, () => 0);

  normalized.forEach(entry => {
    const date = parseDateKey(entry.date);
    const weekday = (date.getUTCDay() + 6) % 7;
    const monthOfYear = date.getUTCMonth();
    weekdayCounts[weekday]++;
    monthOfYearCounts[monthOfYear]++;

    const weekKey = weekStartKey(entry.date);
    weekCounts.set(weekKey, (weekCounts.get(weekKey) || 0) + 1);

    const monthKey = monthKeyOf(entry.date);
    monthCounts.set(monthKey, (monthCounts.get(monthKey) || 0) + 1);
  });

  let busiestWeek = {start: null, end: null, count: 0};
  Array.from(weekCounts.keys())
    .sort()
    .forEach(weekStart => {
      const count = weekCounts.get(weekStart);
      if (count > busiestWeek.count) {
        busiestWeek = {start: weekStart, end: addDays(weekStart, 6), count};
      }
    });

  let busiestMonth = {key: null, count: 0};
  Array.from(monthCounts.keys())
    .sort()
    .forEach(monthKey => {
      const count = monthCounts.get(monthKey);
      if (count > busiestMonth.count) {
        busiestMonth = {key: monthKey, count};
      }
    });

  const maxWeekday = Math.max(...weekdayCounts, 0);
  const maxMonthOfYear = Math.max(...monthOfYearCounts, 0);

  const weekday = WEEKDAYS_SHORT.map((label, index) => ({
    key: label,
    label,
    count: weekdayCounts[index],
    barPct: percent(weekdayCounts[index], maxWeekday)
  }));

  const monthsOfYear = MONTHS_SHORT.map((label, index) => ({
    key: label,
    label,
    count: monthOfYearCounts[index],
    barPct: percent(monthOfYearCounts[index], maxMonthOfYear)
  }));

  // Rolling 53-week calendar ending on the current week.
  const currentWeekStart = weekStartKey(todayKey);
  const calendarStart = addDays(currentWeekStart, -52 * 7);
  const weeks = [];
  for (let weekIndex = 0; weekIndex < 53; weekIndex++) {
    const week = [];
    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      const dateKey = addDays(calendarStart, weekIndex * 7 + dayIndex);
      const future = diffDays(todayKey, dateKey) > 0;
      const count = counts.get(dateKey) || 0;
      week.push({
        date: dateKey,
        count,
        level: Math.min(4, count),
        future,
        title: future
          ? ''
          : `${formatDateLong(dateKey)} — ${
              count === 0 ? 'sem publicações' : plural(count, 'publicação', 'publicações')
            }`
      });
    }
    weeks.push(week);
  }

  const monthLabels = [];
  let previousMonth = null;
  weeks.forEach((week, index) => {
    const monthKey = monthKeyOf(week[0].date);
    if (monthKey !== previousMonth) {
      const monthIndex = Number(monthKey.slice(5, 7)) - 1;
      monthLabels.push({key: monthKey, label: MONTHS_SHORT[monthIndex], column: index + 1});
      previousMonth = monthKey;
    }
  });

  const periodKeys = activeKeys.filter(
    key => diffDays(calendarStart, key) >= 0 && diffDays(key, todayKey) >= 0
  );
  const periodTotal = periodKeys.reduce((sum, key) => sum + counts.get(key), 0);
  const periodDays = [...periodKeys]
    .sort((a, b) => b.localeCompare(a))
    .map(key => ({
      date: key,
      label: formatDateShort(key),
      longLabel: formatDateLong(key),
      count: counts.get(key)
    }));

  // Monthly timeline across the whole archive, up to the current month.
  const timelineEndMonth = monthKeyOf(todayKey);
  const timelineStartMonth = activeKeys.length > 0 ? monthKeyOf(activeKeys[0]) : timelineEndMonth;
  const timelineMonths = [];
  let timelineCursor = timelineStartMonth;
  const monthlyTypeCounts = new Map();

  normalized.forEach(entry => {
    const monthKey = monthKeyOf(entry.date);
    if (!monthlyTypeCounts.has(monthKey)) {
      monthlyTypeCounts.set(monthKey, {post: 0, note: 0, like: 0});
    }
    const bucket = monthlyTypeCounts.get(monthKey);
    if (entry.type in bucket) bucket[entry.type]++;
  });

  while (diffDays(`${timelineCursor}-01`, `${timelineEndMonth}-01`) >= 0) {
    const bucket = monthlyTypeCounts.get(timelineCursor) || {post: 0, note: 0, like: 0};
    timelineMonths.push({
      key: timelineCursor,
      label: formatMonthShort(timelineCursor),
      longLabel: formatMonthYear(timelineCursor),
      posts: bucket.post,
      notes: bucket.note,
      likes: bucket.like,
      total: bucket.post + bucket.note + bucket.like
    });
    const [year, month] = timelineCursor.split('-').map(Number);
    timelineCursor = month === 12 ? `${year + 1}-01` : `${year}-${pad(month + 1)}`;
  }

  const maxMonthly = Math.max(...timelineMonths.map(month => month.total), 0);
  timelineMonths.forEach(month => {
    month.postsPct = percentDecimal(month.posts, maxMonthly);
    month.notesPct = percentDecimal(month.notes, maxMonthly);
    month.likesPct = percentDecimal(month.like, maxMonthly);
    month.title =
      month.total === 0
        ? `${month.longLabel} — sem publicações`
        : `${month.longLabel} — ${plural(month.total, 'publicação', 'publicações')} (${month.posts} posts, ${month.notes} notas, ${month.likes} curtidas)`;
  });

  const yearGroups = [];
  timelineMonths.forEach((month, index) => {
    const year = month.key.slice(0, 4);
    const current = yearGroups[yearGroups.length - 1];
    if (current && current.year === year) {
      current.span++;
    } else {
      yearGroups.push({year, column: index + 1, span: 1});
    }
  });

  return {
    total: normalized.length,
    activeDays: activeKeys.length,
    firstEntry: activeKeys[0] ?? null,
    lastEntry: activeKeys[activeKeys.length - 1] ?? null,
    today: todayKey,
    period: {
      start: calendarStart,
      end: todayKey,
      total: periodTotal,
      activeDays: periodKeys.length,
      days: periodDays,
      startLabel: formatDateShort(calendarStart),
      endLabel: formatDateShort(todayKey)
    },
    currentStreak,
    longestStreak: {
      ...longestStreak,
      label: longestStreak.start ? formatDateRange(longestStreak.start, longestStreak.end) : '—'
    },
    longestGap: {
      ...longestGap,
      label: longestGap.start ? formatDateRange(longestGap.start, longestGap.end) : '—'
    },
    averageGapDays,
    averageGapLabel: `${String(averageGapDays).replace('.', ',')} ${averageGapDays === 1 ? 'dia' : 'dias'}`,
    busiestDay: {
      ...busiestDay,
      label: busiestDay.date ? formatDateLong(busiestDay.date) : '—'
    },
    busiestWeek: {
      ...busiestWeek,
      label: busiestWeek.start ? formatDateRange(busiestWeek.start, busiestWeek.end) : '—'
    },
    busiestMonth: {
      ...busiestMonth,
      label: busiestMonth.key ? formatMonthYear(busiestMonth.key) : '—'
    },
    weekday,
    months: monthsOfYear,
    calendar: {weeks, monthLabels},
    timeline: {
      months: timelineMonths,
      years: yearGroups,
      activeMonths: timelineMonths.filter(month => month.total > 0),
      max: maxMonthly,
      totalMonths: timelineMonths.length
    }
  };
};

export const buildYearRows = ({
  posts = [],
  notes = [],
  likes = [],
  books = [],
  movies = [],
  shows = []
} = {}) => {
  const rows = new Map();
  const categoriesByYear = new Map();

  const ensureRow = year => {
    const key = String(year);
    if (!rows.has(key)) {
      rows.set(key, {
        year: key,
        posts: 0,
        notes: 0,
        likes: 0,
        books: 0,
        movies: 0,
        shows: 0,
        total: 0
      });
    }
    return rows.get(key);
  };

  const addCount = (items, field, getYear) => {
    items.forEach(item => {
      const year = getYear(item);
      if (!year) return;
      const row = ensureRow(year);
      row[field]++;
      row.total++;
    });
  };

  addCount(posts, 'posts', item => item.dateKey?.slice(0, 4));
  addCount(notes, 'notes', item => item.dateKey?.slice(0, 4));
  addCount(likes, 'likes', item => item.dateKey?.slice(0, 4));
  addCount(books, 'books', item => item.year);
  addCount(movies, 'movies', item => item.year);
  addCount(shows, 'shows', item => item.year);

  posts.forEach(post => {
    const year = post.dateKey?.slice(0, 4);
    const category = post.category?.trim();
    if (!year || !category) return;
    if (!categoriesByYear.has(year)) categoriesByYear.set(year, new Map());
    const counts = categoriesByYear.get(year);
    counts.set(category, (counts.get(category) || 0) + 1);
  });

  return Array.from(rows.values())
    .map(row => {
      const categoryCounts = categoriesByYear.get(row.year);
      let topCategory = null;
      if (categoryCounts) {
        const [name, count] = Array.from(categoryCounts.entries()).sort(
          (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pt-BR')
        )[0];
        topCategory = {name, slug: slugifyString(name), count};
      }
      return {...row, topCategory};
    })
    .sort((a, b) => Number(b.year) - Number(a.year));
};

export const buildMilestones = (posts = [], {step = 25} = {}) => {
  const sorted = [...posts].sort(
    (a, b) => a.dateKey.localeCompare(b.dateKey) || a.title.localeCompare(b.title, 'pt-BR')
  );
  const total = sorted.length;
  if (total === 0) {
    return {milestones: [], next: {number: step, remaining: step}};
  }

  const numbers = [1];
  for (let number = step; number <= total; number += step) {
    numbers.push(number);
  }

  const milestones = numbers
    .filter(number => sorted[number - 1])
    .map(number => ({number, ...sorted[number - 1]}));

  const nextNumber = Math.floor(total / step) * step + step;
  return {
    milestones,
    next: {number: nextNumber, remaining: nextNumber - total}
  };
};

export const buildRecords = ({posts = [], today} = {}) => {
  const todayKey = todayKeyFrom(today);
  const sorted = [...posts].sort(
    (a, b) => a.dateKey.localeCompare(b.dateKey) || a.title.localeCompare(b.title, 'pt-BR')
  );
  const firstPost = sorted[0] ?? null;
  const latestPost = sorted[sorted.length - 1] ?? null;
  const words = sorted.map(post => post.words || 0);
  const sortedWords = [...words].sort((a, b) => a - b);
  const middle = Math.floor(sortedWords.length / 2);
  const medianWords =
    sortedWords.length === 0
      ? 0
      : sortedWords.length % 2 === 1
        ? sortedWords[middle]
        : Math.round((sortedWords[middle - 1] + sortedWords[middle]) / 2);

  const longestPosts = [...sorted]
    .sort((a, b) => (b.words || 0) - (a.words || 0) || a.dateKey.localeCompare(b.dateKey))
    .slice(0, 5);

  const {milestones, next} = buildMilestones(sorted);

  return {
    firstPost,
    latestPost,
    blogAge: firstPost ? diffYMD(firstPost.dateKey, todayKey) : {days: 0, label: '0 dias'},
    medianWords,
    longestPosts,
    milestones,
    nextMilestone: next
  };
};
