import markdownIt from 'markdown-it';
import markdownItAttrs from 'markdown-it-attrs';
import markdownItPrism from 'markdown-it-prism';
import markdownItAnchor from 'markdown-it-anchor';
import markdownItClass from '@toycode/markdown-it-class';
import markdownItLinkAttributes from 'markdown-it-link-attributes';
import {full as markdownItEmoji} from 'markdown-it-emoji';
import markdownItFootnote from 'markdown-it-footnote';
import markdownitMark from 'markdown-it-mark';
import markdownitAbbr from 'markdown-it-abbr';
import {slugifyString} from '../filters/slugify.js';

const SAFE_ATTRIBUTE_NAMES = new Set(['class', 'loading', 'eleventy:widths']);

export const escapeAttribute = value => {
  if (value === undefined || value === null) return '';

  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

export const isSafeAttributeName = name => {
  if (typeof name !== 'string') return false;
  return SAFE_ATTRIBUTE_NAMES.has(name) || /^data-[A-Za-z][\w-]*$/.test(name);
};

export const markdownLib = markdownIt({
  html: true,
  breaks: true,
  linkify: true,
  typographer: true
})
  .disable('code')
  .use(markdownItAttrs)
  .use(markdownItPrism, {
    defaultLanguage: 'plaintext'
  })
  .use(markdownItAnchor, {
    slugify: slugifyString,
    tabIndex: false,
    permalink: markdownItAnchor.permalink.headerLink({
      class: 'heading-anchor'
    })
  })
  .use(markdownItClass, {})
  .use(markdownItLinkAttributes, [
    {
      matcher(href) {
        return href.match(/^https?:\/\//);
      },
      attrs: {
        rel: 'noopener'
      }
    }
  ])
  .use(markdownItEmoji)
  .use(markdownItFootnote)
  .use(markdownitMark)
  .use(markdownitAbbr)
  .use(md => {
    md.renderer.rules.image = (tokens, idx) => {
      const token = tokens[idx];
      const attributes = [
        ['src', token.attrGet('src') || ''],
        ['alt', token.content || '']
      ];

      const extraAttributes = (token.attrs || []).filter(
        ([key]) => key !== 'src' && key !== 'alt' && isSafeAttributeName(key)
      );
      const hasEleventyWidths = extraAttributes.some(([key]) => key === 'eleventy:widths');
      if (!hasEleventyWidths) {
        extraAttributes.push(['eleventy:widths', '650,960,1400']);
      }

      const attributesString = [...attributes, ...extraAttributes]
        .map(([key, value]) => `${key}="${escapeAttribute(value)}"`)
        .join(' ');
      const imgTag = `<img ${attributesString}>`;
      const caption = token.attrGet('title');

      return caption
        ? `<figure>${imgTag}<figcaption>${escapeAttribute(caption)}</figcaption></figure>`
        : imgTag;
    };
  });
