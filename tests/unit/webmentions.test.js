import {describe, it, expect} from 'vitest';
import {safeHttpUrl, sanitizeWebmention, sanitizeWebmentions} from '../../src/_config/webmentions.js';

describe('safeHttpUrl', () => {
  it('accept http and https urls', () => {
    expect(safeHttpUrl('https://example.com/a')).toBe('https://example.com/a');
    expect(safeHttpUrl('http://example.com/')).toBe('http://example.com/');
  });

  it('reject javascript, data and other protocols', () => {
    expect(safeHttpUrl('javascript:alert(1)')).toBe('');
    expect(safeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe('');
    expect(safeHttpUrl('ftp://example.com/file')).toBe('');
  });

  it('reject empty, invalid and non-string values', () => {
    expect(safeHttpUrl('')).toBe('');
    expect(safeHttpUrl('   ')).toBe('');
    expect(safeHttpUrl('not a url')).toBe('');
    expect(safeHttpUrl(null)).toBe('');
    expect(safeHttpUrl(undefined)).toBe('');
    expect(safeHttpUrl(42)).toBe('');
  });
});

describe('sanitizeWebmention', () => {
  it('keep safe author and mention urls', () => {
    const mention = {
      'wm-property': 'mention-of',
      'url': 'https://example.com/post',
      'author': {
        name: 'Ana',
        url: 'https://ana.example',
        photo: 'https://ana.example/avatar.png'
      }
    };

    expect(sanitizeWebmention(mention)).toEqual({
      ...mention,
      author: {
        name: 'Ana',
        url: 'https://ana.example/',
        photo: 'https://ana.example/avatar.png'
      }
    });
  });

  it('strip unsafe author and mention urls', () => {
    const result = sanitizeWebmention({
      url: 'javascript:alert(1)',
      author: {
        name: 'Mallory',
        url: 'javascript:alert(2)',
        photo: 'data:image/svg+xml,<svg onload=alert(1)>'
      }
    });

    expect(result.url).toBe('');
    expect(result.author.url).toBe('');
    expect(result.author.photo).toBe('');
    expect(result.author.name).toBe('Mallory');
  });

  it('handle missing author object', () => {
    const result = sanitizeWebmention({url: 'https://example.com'});
    expect(result.author).toEqual({url: '', photo: ''});
  });

  it('return null for non-object input', () => {
    expect(sanitizeWebmention(null)).toBeNull();
    expect(sanitizeWebmention('text')).toBeNull();
  });
});

describe('sanitizeWebmentions', () => {
  it('sanitize an array and filter invalid entries', () => {
    const result = sanitizeWebmentions([
      {url: 'https://example.com', author: {url: 'javascript:alert(1)'}},
      null
    ]);

    expect(result).toHaveLength(1);
    expect(result[0].author.url).toBe('');
  });

  it('return an empty array for non-array input', () => {
    expect(sanitizeWebmentions(null)).toEqual([]);
    expect(sanitizeWebmentions({})).toEqual([]);
  });
});
