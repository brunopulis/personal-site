// src/_data/webmentions.js
//
// Build-time fetch of *received* webmentions (likes, reposts, replies,
// mentions) from webmention.io (or a self-hosted mirror with the same
// API). Cached for 12 hours via @11ty/eleventy-fetch so repeated
// local builds don't spam the endpoint.
//
// All mentions for the domain are fetched once and grouped by target
// pathname, keyed by the Eleventy `page.url` (e.g. `/blog/post/`).
//
// Sending webmentions is passive. See the <link rel="webmention"> tag in
// partials/head.njk.

import EleventyFetch from '@11ty/eleventy-fetch';
import {sanitizeWebmentions} from '../_config/webmentions.js';
import site from './site.js';

const PER_PAGE = 200;
const MAX_PAGES = 10;

const normalizePath = pathname => {
  let path = pathname || '/';
  if (!path.startsWith('/')) path = `/${path}`;
  if (!path.endsWith('/')) path = `${path}/`;
  return path.replace(/\/{2,}/g, '/');
};

const targetPath = target => {
  if (typeof target !== 'string' || !target) return '';
  try {
    return normalizePath(new URL(target).pathname);
  } catch {
    return '';
  }
};

const hostnameOf = url => {
  if (typeof url !== 'string' || !url) return '';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

const sortKey = mention => {
  const raw = mention.published || mention['wm-received'];
  const time = raw ? Date.parse(raw) : NaN;
  return Number.isNaN(time) ? 0 : time;
};

async function fetchAllMentions() {
  const base = new URL(site.webmention.fetchApiBase);
  base.searchParams.set('domain', new URL(site.url).hostname);
  base.searchParams.set('token', site.webmention.token);
  base.searchParams.set('per-page', String(PER_PAGE));

  const children = [];
  let totalPages = 1;

  for (let page = 0; page < Math.min(totalPages, MAX_PAGES); page++) {
    const url = new URL(base);
    url.searchParams.set('page', String(page));

    const data = await EleventyFetch(url.href, {
      duration: '12h',
      type: 'json'
    });

    if (Array.isArray(data.children)) children.push(...data.children);

    const pages = Number(data.paging?.['total-pages']);
    if (Number.isFinite(pages) && pages > 0) totalPages = pages;
  }

  return children;
}

export default async function () {
  if (!site.webmention.enabled || !site.webmention.token) return {};

  try {
    const raw = await fetchAllMentions();

    const mentions = sanitizeWebmentions(raw)
      .filter(mention => mention['wm-target'] && !mention['wm-private'])
      .map(mention => {
        const author = mention.author || {};
        const name = author.name && author.name.trim() ? author.name.trim() : hostnameOf(mention.url);

        return {
          ...mention,
          author: {
            ...author,
            name: name || 'Anônimo',
            url: author.url || mention.url
          },
          published: mention.published || mention['wm-received'] || null
        };
      });

    const byPage = {};
    for (const mention of mentions) {
      const key = targetPath(mention['wm-target']);
      if (!key) continue;
      (byPage[key] ||= []).push(mention);
    }

    for (const list of Object.values(byPage)) {
      list.sort((a, b) => sortKey(b) - sortKey(a));
    }

    return byPage;
  } catch (error) {
    console.warn('Could not fetch webmentions:', error.message);
    return {};
  }
}
