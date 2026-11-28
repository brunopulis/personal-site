import {describe, it, expect} from 'vitest';
import {markdownLib, escapeAttribute, isSafeAttributeName} from '../../../src/_config/plugins/markdown.js';

describe('escapeAttribute', () => {
  it('escapes characters that break out of an html attribute', () => {
    expect(escapeAttribute('a" onerror="alert(1)')).toBe('a&quot; onerror=&quot;alert(1)');
    expect(escapeAttribute('<script>')).toBe('&lt;script&gt;');
    expect(escapeAttribute('a & b')).toBe('a &amp; b');
  });

  it('handles empty and undefined values', () => {
    expect(escapeAttribute(undefined)).toBe('');
    expect(escapeAttribute(null)).toBe('');
  });
});

describe('isSafeAttributeName', () => {
  it('accepts known attributes, data-* and eleventy:widths', () => {
    expect(isSafeAttributeName('class')).toBe(true);
    expect(isSafeAttributeName('loading')).toBe(true);
    expect(isSafeAttributeName('data-anything')).toBe(true);
    expect(isSafeAttributeName('eleventy:widths')).toBe(true);
  });

  it('rejects event handlers, style and malformed names', () => {
    expect(isSafeAttributeName('onerror')).toBe(false);
    expect(isSafeAttributeName('onload')).toBe(false);
    expect(isSafeAttributeName('style')).toBe(false);
    expect(isSafeAttributeName('src')).toBe(false);
    expect(isSafeAttributeName('"onmouseover')).toBe(false);
  });
});

describe('image renderer', () => {
  it('renders a single src/alt pair plus the default widths', () => {
    const html = markdownLib.render('![alt texto](https://example.com/x.jpg)');

    expect(html).toContain('src="https://example.com/x.jpg"');
    expect(html).toContain('alt="alt texto"');
    expect(html).toContain('eleventy:widths="650,960,1400"');
    expect(html.match(/src=/g)).toHaveLength(1);
    expect(html.match(/alt=/g)).toHaveLength(1);
  });

  it('escapes the alt text so it cannot inject attributes', () => {
    const html = markdownLib.render('![x" onerror="alert(1)](https://example.com/x.jpg)');

    expect(html).not.toContain('onerror="');
    expect(html).toContain('alt="x&quot; onerror=&quot;alert(1)"');
  });

  it('drops attributes that are not whitelisted', () => {
    const html = markdownLib.render('![x](https://example.com/x.jpg){onerror=alert(1)}');

    expect(html).not.toContain('onerror');
    expect(html).not.toContain('alert(1)');
  });

  it('keeps whitelisted attributes', () => {
    const html = markdownLib.render('![x](https://example.com/x.jpg){.minha-classe}');

    expect(html).toContain('class="minha-classe"');
  });

  it('escapes the caption of a figure', () => {
    const html = markdownLib.render('![x](https://example.com/x.jpg "legenda & <b>")');

    expect(html).toContain('<figcaption>legenda &amp; &lt;b&gt;</figcaption>');
  });
});
