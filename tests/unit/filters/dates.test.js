import {describe, it, expect} from 'vitest';
import {isoDate, toRfc822Date} from '../../../src/_config/filters/dates.js';

describe('isoDate', () => {
  it('formats a Date as ISO 8601 for JSON feeds', () => {
    expect(isoDate(new Date('2024-01-15T10:20:30Z'))).toBe('2024-01-15T10:20:30.000Z');
  });

  it('accepts string dates from frontmatter', () => {
    expect(isoDate('2024-09-22')).toBe('2024-09-22T00:00:00.000Z');
  });

  it('returns an empty string for invalid dates', () => {
    expect(isoDate('not-a-date')).toBe('');
  });
});

describe('toRfc822Date', () => {
  it('formats a Date as RFC 2822 for RSS pubDate', () => {
    expect(toRfc822Date(new Date('2024-01-15T10:20:30Z'))).toBe('Mon, 15 Jan 2024 10:20:30 +0000');
  });

  it('accepts string dates from frontmatter', () => {
    expect(toRfc822Date('2024-09-22')).toBe('Sun, 22 Sep 2024 00:00:00 +0000');
  });

  it('returns an empty string for invalid dates', () => {
    expect(toRfc822Date('not-a-date')).toBe('');
  });
});
