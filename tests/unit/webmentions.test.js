import {describe, it, expect} from 'vitest';
import {
  buildFacepile,
  safeHttpUrl,
  sanitizeWebmention,
  sanitizeWebmentions
} from '../../src/_config/webmentions.js';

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

describe('buildFacepile', () => {
  it('deduplicates people by author url and keeps the first photo', () => {
    const result = buildFacepile([
      {
        author: {name: 'Ana', url: 'https://ana.example', photo: 'https://ana.example/avatar.png'},
        url: 'https://ana.example/post'
      },
      {
        author: {name: 'Ana', url: 'https://ana.example/', photo: 'https://ana.example/avatar-2.png'},
        url: 'https://ana.example/other'
      }
    ]);

    expect(result).toEqual({
      people: [{name: 'Ana', url: 'https://ana.example/', photo: 'https://ana.example/avatar.png'}],
      total: 1,
      remaining: 0
    });
  });

  it('skips private mentions and people without a valid photo', () => {
    const result = buildFacepile([
      {
        'wm-private': true,
        'author': {name: 'Private', url: 'https://private.example', photo: 'https://private.example/a.png'}
      },
      {author: {name: 'No Photo', url: 'https://nophoto.example'}},
      {
        author: {name: 'Bad Photo', url: 'https://bad.example', photo: 'javascript:alert(1)'}
      }
    ]);

    expect(result.people).toEqual([]);
    expect(result.total).toBe(2);
    expect(result.remaining).toBe(2);
  });

  it('limits rendered faces and reports the remainder', () => {
    const mentions = ['a', 'b', 'c'].map(function (slug) {
      return {
        author: {name: slug, url: 'https://' + slug + '.example', photo: 'https://' + slug + '.example/p.png'}
      };
    });

    const result = buildFacepile(mentions, 2);

    expect(
      result.people.map(function (person) {
        return person.name;
      })
    ).toEqual(['a', 'b']);
    expect(result.total).toBe(3);
    expect(result.remaining).toBe(1);
  });

  it('handles missing input and fallback author data', () => {
    expect(buildFacepile(null)).toEqual({people: [], total: 0, remaining: 0});

    const result = buildFacepile([
      {
        author: {photo: 'https://example.com/p.png'},
        url: 'https://example.com/post'
      }
    ]);

    expect(result.people).toEqual([
      {name: 'Anônimo', url: 'https://example.com/post', photo: 'https://example.com/p.png'}
    ]);
  });
});
