import {describe, it, expect} from 'vitest';
import {
  addDays,
  buildActivity,
  buildMilestones,
  buildRecords,
  buildYearRows,
  diffDays,
  diffYMD,
  extractDateKey,
  formatDateLong,
  formatDateRange,
  formatDateShort,
  formatMonthYear,
  weekStartKey
} from '../../src/_config/stats.js';

const makePost = (dateKey, overrides = {}) => ({
  dateKey,
  title: `Post ${dateKey}`,
  url: `/blog/post-${dateKey}/`,
  words: 100,
  category: 'Teologia',
  ...overrides
});

describe('date helpers', () => {
  it('extracts a valid date key from ISO strings and timestamps', () => {
    expect(extractDateKey('2026-12-28')).toBe('2026-12-28');
    expect(extractDateKey('2025-10-24 22:53:00')).toBe('2025-10-24');
    expect(extractDateKey('2016-09-23T20:43:05.296Z')).toBe('2016-09-23');
  });

  it('rejects invalid dates and empty values', () => {
    expect(extractDateKey('2026-02-30')).toBeNull();
    expect(extractDateKey('not a date')).toBeNull();
    expect(extractDateKey(null)).toBeNull();
  });

  it('adds days and calculates differences across months', () => {
    expect(addDays('2026-12-28', 4)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(diffDays('2026-12-20', '2026-12-28')).toBe(8);
  });

  it('finds the Monday that starts the week', () => {
    expect(weekStartKey('2026-12-28')).toBe('2026-12-28');
    expect(weekStartKey('2027-01-03')).toBe('2026-12-28');
    expect(weekStartKey('2026-12-02')).toBe('2026-11-30');
  });

  it('formats dates and ranges in pt-BR', () => {
    expect(formatDateLong('2026-12-28')).toBe('28 de dezembro de 2026');
    expect(formatDateShort('2014-02-03')).toBe('3 fev 2014');
    expect(formatMonthYear('2026-03')).toBe('março de 2026');
    expect(formatDateRange('2026-04-13', '2026-04-19')).toBe('13–19 abr 2026');
    expect(formatDateRange('2024-03-01', '2025-01-03')).toBe('1 mar 2024 – 3 jan 2025');
  });

  it('calculates years, months and days between dates', () => {
    expect(diffYMD('2014-02-03', '2026-12-28')).toEqual({
      days: 4711,
      years: 12,
      months: 10,
      daysRemainder: 25,
      label: '12 anos, 10 meses e 25 dias'
    });
    expect(diffYMD('2026-12-28', '2026-12-28').label).toBe('0 dias');
    expect(diffYMD('2026-01-31', '2026-03-01').label).toBe('1 mês e 1 dia');
  });
});

describe('buildActivity', () => {
  const entries = [
    {date: '2014-02-03', type: 'post'},
    {date: '2014-02-05', type: 'post'},
    {date: '2014-02-06', type: 'note'},
    {date: '2025-12-29', type: 'post'},
    {date: '2026-12-01', type: 'post'},
    {date: '2026-12-01', type: 'note'},
    {date: '2026-12-01', type: 'like'},
    {date: '2026-12-20', type: 'like'},
    {date: '2026-12-27', type: 'post'},
    {date: '2026-12-28', type: 'note'}
  ];

  const activity = buildActivity(entries, {today: '2026-12-28'});

  it('counts entries, active days and calendar period', () => {
    expect(activity.total).toBe(10);
    expect(activity.activeDays).toBe(8);
    expect(activity.period).toMatchObject({
      start: '2025-12-29',
      end: '2026-12-28',
      total: 7,
      activeDays: 5,
      startLabel: '29 dez 2025',
      endLabel: '28 dez 2026'
    });
    expect(activity.period.days.map(day => day.date)).toEqual([
      '2026-12-28',
      '2026-12-27',
      '2026-12-20',
      '2026-12-01',
      '2025-12-29'
    ]);
    expect(activity.period.days[3]).toMatchObject({label: '1 dez 2026', count: 3});
    expect(activity.averageGapLabel).toBe('673 dias');
  });

  it('builds a 53-week Monday-first calendar ending on the current week', () => {
    expect(activity.calendar.weeks).toHaveLength(53);
    expect(activity.calendar.weeks.every(week => week.length === 7)).toBe(true);
    expect(activity.calendar.weeks[0][0].date).toBe('2025-12-29');
    expect(activity.calendar.weeks[52][6].date).toBe('2027-01-03');
    expect(activity.calendar.weeks[52][6].future).toBe(true);
    expect(activity.calendar.monthLabels[0]).toEqual({key: '2025-12', label: 'dez', column: 1});
    expect(activity.calendar.monthLabels.at(-1)).toEqual({key: '2026-12', label: 'dez', column: 50});
    const busyDay = activity.calendar.weeks.flat().find(day => day.date === '2026-12-01');
    expect(busyDay.level).toBe(3);
    expect(busyDay.title).toContain('3 publicações');
  });

  it('calculates streaks and gaps', () => {
    expect(activity.currentStreak).toBe(2);
    expect(activity.longestStreak).toMatchObject({
      length: 2,
      start: '2014-02-05',
      end: '2014-02-06'
    });
    expect(activity.longestGap.days).toBe(diffDays('2014-02-06', '2025-12-29') - 1);
  });

  it('finds busiest day, week and month', () => {
    expect(activity.busiestDay).toMatchObject({date: '2026-12-01', count: 3});
    expect(activity.busiestWeek).toMatchObject({
      start: '2014-02-03',
      end: '2014-02-09',
      count: 3,
      label: '3–9 fev 2014'
    });
    expect(activity.busiestMonth).toMatchObject({key: '2026-12', count: 6, label: 'dezembro de 2026'});
  });

  it('aggregates weekdays and months of the year', () => {
    expect(activity.weekday.find(day => day.label === 'ter').count).toBe(3);
    expect(activity.months.find(month => month.label === 'dez').count).toBe(7);
  });

  it('builds the monthly timeline with stacked heights and year labels', () => {
    expect(activity.timeline.totalMonths).toBe(155);
    expect(activity.timeline.max).toBe(6);
    expect(activity.timeline.years[0]).toEqual({year: '2014', column: 1, span: 11});
    expect(activity.timeline.years.at(-1)).toEqual({year: '2026', column: 144, span: 12});

    const december = activity.timeline.months.at(-1);
    expect(december).toMatchObject({
      key: '2026-12',
      posts: 2,
      notes: 2,
      likes: 2,
      total: 6,
      postsPct: 33.3
    });
    expect(activity.timeline.activeMonths).toHaveLength(3);
  });
});

describe('buildYearRows', () => {
  const rows = buildYearRows({
    posts: [
      makePost('2026-01-02', {category: 'Acessibilidade'}),
      makePost('2026-02-02', {category: 'Pessoal'}),
      makePost('2026-03-02', {category: 'Pessoal'}),
      makePost('2024-05-05', {category: 'Teologia'})
    ],
    notes: [{dateKey: '2026-04-04'}],
    likes: [{dateKey: '2026-05-05'}],
    books: [{year: 2026}, {year: 2025}],
    movies: [{year: 2006}],
    shows: [{year: 2026}]
  });

  it('merges every content type and sorts years descending', () => {
    expect(rows.map(row => row.year)).toEqual(['2026', '2025', '2024', '2006']);
    expect(rows[0]).toMatchObject({
      posts: 3,
      notes: 1,
      likes: 1,
      books: 1,
      movies: 0,
      shows: 1,
      total: 7
    });
  });

  it('finds the most frequent post category per year', () => {
    expect(rows[0].topCategory).toEqual({
      name: 'Pessoal',
      slug: 'pessoal',
      count: 2
    });
    expect(rows.find(row => row.year === '2006').topCategory).toBeNull();
  });
});

describe('buildMilestones', () => {
  const posts = Array.from({length: 30}, (_, index) =>
    makePost(`2026-01-${String(index + 1).padStart(2, '0')}`, {title: `Post ${index + 1}`})
  );

  it('marks the first post and each 25-post step', () => {
    const result = buildMilestones(posts);
    expect(result.milestones.map(m => m.number)).toEqual([1, 25]);
    expect(result.milestones[1].title).toBe('Post 25');
    expect(result.next).toEqual({number: 50, remaining: 20});
  });

  it('handles an empty archive', () => {
    expect(buildMilestones([])).toEqual({milestones: [], next: {number: 25, remaining: 25}});
  });
});

describe('buildRecords', () => {
  const posts = [
    makePost('2024-01-01', {title: 'Primeiro', words: 300}),
    makePost('2024-06-01', {title: 'Longo', words: 900}),
    makePost('2026-12-20', {title: 'Recente', words: 400}),
    makePost('2014-02-03', {title: 'Muito antigo', words: 500})
  ];

  it('finds first and latest posts and longest reads', () => {
    const records = buildRecords({posts, today: '2026-12-28'});
    expect(records.firstPost.title).toBe('Muito antigo');
    expect(records.latestPost.title).toBe('Recente');
    expect(records.longestPosts.map(post => post.title)).toEqual([
      'Longo',
      'Muito antigo',
      'Recente',
      'Primeiro'
    ]);
    expect(records.medianWords).toBe(450);
    expect(records.blogAge.label).toBe('12 anos, 10 meses e 25 dias');
  });

  it('computes the median for an odd number of posts', () => {
    const records = buildRecords({posts: posts.slice(0, 3), today: '2026-12-28'});
    expect(records.medianWords).toBe(400);
  });
});
