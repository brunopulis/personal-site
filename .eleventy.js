/**
 * Most adjustments must be made in `./src/_config/*`
 *
 * Hint VS Code for eleventyConfig autocompletion.
 * © Henry Desroches - https://gist.github.com/xdesro/69583b25d281d055cd12b144381123bf
 * @param {import("@11ty/eleventy/src/UserConfig")} eleventyConfig -
 * @returns {Object} -
 */

// Load env vars before any local module reads process.env at import time.
import './src/_config/env.js';

// add yaml support
import {load as yamlLoad} from 'js-yaml';

import {
  getAllPosts,
  getAllBooks,
  getAllFeed,
  blogrollCategories,
  getAllLikes,
  getAllMovies,
  getAllShows,
  getAllNotes,
  getAllPoetry,
  getWatchingYears,
  getTagsPages,
  getPostCategories
} from './src/_config/collections.js';

import filters, {formatNumber} from './src/_config/filters.js';
import {svgToJpeg} from './src/_config/events/svg-to-jpeg.js';
import plugins from './src/_config/plugins.js';
import shortcodes from './src/_config/shortcodes.js';

import {wordCount, sortByOrder, filterTagList} from './src/_config/filters/starter.js';
import {syncPosters} from './scripts/sync-posters.js';

export default async function (eleventyConfig) {
  eleventyConfig.on('eleventy.before', async () => {
    await syncPosters();
  });

  // Convert post OG SVG previews to JPEG during dev serve only; the generated
  // JPEGs are committed to src/assets/og-images and copied in production.
  if (process.env.ELEVENTY_RUN_MODE === 'serve') {
    eleventyConfig.on('eleventy.after', async () => {
      await svgToJpeg();
    });
  }

  // Drafts in `src/drafts/` must never publish: ignore them outside serve/watch
  // (unless explicitly enabled via BUILD_DRAFTS). Eleventy v3 ignores the
  // `eleventyComputed.permalink: false` for layout-less markdown, leaking the
  // rendered draft (and sitemap/feed entries) into production builds.
  if (
    process.env.ELEVENTY_RUN_MODE !== 'serve' &&
    process.env.ELEVENTY_RUN_MODE !== 'watch' &&
    !process.env.BUILD_DRAFTS
  ) {
    eleventyConfig.ignores.add('src/drafts/**');
  }

  eleventyConfig.addWatchTarget('./src/assets/**/*.{css,njk,js,svg,png,jpeg}');

  // Layout alias
  eleventyConfig.addLayoutAlias('base', 'base.njk');
  eleventyConfig.addLayoutAlias('book', 'book.njk');
  eleventyConfig.addLayoutAlias('like', 'like.njk');
  eleventyConfig.addLayoutAlias('note', 'note.njk');
  eleventyConfig.addLayoutAlias('page', 'page.njk');
  eleventyConfig.addLayoutAlias('poetry', 'poetry.njk');
  eleventyConfig.addLayoutAlias('watching', 'watching.njk');

  // Collections
  eleventyConfig.addCollection('posts', getAllPosts);
  eleventyConfig.addCollection('postCategories', getPostCategories);
  eleventyConfig.addCollection('tagsPages', getTagsPages);
  eleventyConfig.addCollection('books', getAllBooks);
  eleventyConfig.addCollection('likes', getAllLikes);
  eleventyConfig.addCollection('movies', getAllMovies);
  eleventyConfig.addCollection('shows', getAllShows);
  eleventyConfig.addCollection('notes', getAllNotes);
  eleventyConfig.addCollection('poetry', getAllPoetry);
  eleventyConfig.addCollection('watchingYears', getWatchingYears);
  eleventyConfig.addCollection('allFeed', getAllFeed);
  eleventyConfig.addCollection('blogrollCategories', blogrollCategories);

  // Plugins
  eleventyConfig.addPlugin(plugins.drafts);
  eleventyConfig.addPlugin(plugins.fontAwesome);
  eleventyConfig.addPlugin(plugins.cssNakedDay);
  eleventyConfig.addPlugin(plugins.cssBundle);

  eleventyConfig.addPlugin(plugins.EleventyRenderPlugin);
  eleventyConfig.addPlugin(plugins.rss);
  eleventyConfig.addPlugin(plugins.syntaxHighlight);
  eleventyConfig.addPlugin(plugins.eleventyImageTransformPlugin, {
    formats: ['avif', 'webp', 'jpeg'],
    widths: ['auto'],
    failOnError: false,
    htmlOptions: {
      imgAttributes: {
        loading: 'lazy',
        decoding: 'async'
      },
      pictureAttributes: {}
    },
    cacheOptions: {
      duration: '30d'
    },
    fetchOptions: {
      timeout: 60000
    }
  });

  // Library and data
  eleventyConfig.setLibrary('md', plugins.markdownLib);
  eleventyConfig.addDataExtension('yaml', contents => yamlLoad(contents));

  // Filters
  eleventyConfig.addFilter('localPoster', filters.localPoster);
  eleventyConfig.addFilter('isoDate', filters.isoDate);
  eleventyConfig.addFilter('readableDate', filters.readableDate);
  eleventyConfig.addFilter('toRfc822Date', filters.toRfc822Date);
  eleventyConfig.addFilter('htmlDateString', filters.htmlDateString);
  eleventyConfig.addFilter('striptags', filters.striptags);
  eleventyConfig.addFilter('slugify', filters.slugifyString);
  eleventyConfig.addFilter('splitlines', filters.splitlines);
  eleventyConfig.addFilter('excerpt', filters.excerpt);
  eleventyConfig.addFilter('facepile', filters.facepile);
  eleventyConfig.addFilter('where', filters.where);
  eleventyConfig.addFilter('concat', filters.concat);
  eleventyConfig.addFilter('groupPostsByMonth', filters.groupPostsByMonth);
  eleventyConfig.addFilter('groupTagsByLetter', filters.groupTagsByLetter);
  eleventyConfig.addFilter('booksByYear', filters.booksByYear);
  eleventyConfig.addFilter('bookCategories', filters.bookCategories);
  eleventyConfig.addFilter('filterFavorites', items => filters.filterFavorites(items));
  eleventyConfig.addFilter('groupByYear', items => filters.groupByYear(items));
  eleventyConfig.addFilter('filterByYear', (items, year) => filters.filterByYear(items, year));
  eleventyConfig.addFilter('formatNumber', formatNumber);
  eleventyConfig.addFilter('sortByDate', filters.sortByDate);
  eleventyConfig.addFilter('limit', filters.limit);
  eleventyConfig.addFilter('readingTime', filters.readingTime);
  eleventyConfig.addFilter('xmlEscape', filters.xmlEscape);
  eleventyConfig.addFilter('head', filters.head);
  eleventyConfig.addFilter('assetHash', filters.assetHash);
  eleventyConfig.addFilter('wordCount', wordCount);
  eleventyConfig.addFilter('sortByOrder', sortByOrder);
  eleventyConfig.addFilter('filterTagList', filterTagList);
  eleventyConfig.addFilter('markdown', content => plugins.markdownLib.render(content));

  // Shortcodes
  eleventyConfig.addShortcode('svg', shortcodes.svgShortcode);

  // addPassthroughCopy — selective, not the entire src/assets/
  eleventyConfig.addPassthroughCopy({'src/assets/js': 'assets/js'});
  eleventyConfig.addPassthroughCopy({'src/assets/images': 'assets/images'});
  eleventyConfig.addPassthroughCopy({'src/assets/favicon*': 'assets/'});
  eleventyConfig.addPassthroughCopy({'src/assets/favicon.ico': 'favicon.ico'});
  eleventyConfig.addPassthroughCopy({'src/assets/og-default.png': 'assets/og-default.png'});
  eleventyConfig.addPassthroughCopy({'src/assets/og-images': 'assets/og-images'});
  eleventyConfig.addPassthroughCopy({'src/assets/files': 'assets/files'});
  eleventyConfig.addPassthroughCopy({'src/feeds/pretty-feed-v3.xsl': 'feeds/pretty-feed-v3.xsl'});

  eleventyConfig.addPassthroughCopy({'src/.well-known': '.well-known'});

  eleventyConfig.addPassthroughCopy({
    // -- node_modules
    'node_modules/@11ty/is-land/is-land.js': 'assets/components/is-land.js',
    'node_modules/@zachleat/snow-fall/snow-fall.js': 'assets/components/snow-fall.js',
    'node_modules/lite-youtube-embed/src/lite-yt-embed.{css,js}': `assets/components/`,
    'node_modules/speedlify2-score/speedlify2-score.js': 'static/speedlify2-score.js'
  });

  // General Settings
  return {
    markdownTemplateEngine: 'njk',

    dir: {
      output: '_site',
      input: 'src',
      data: '_data',
      includes: '_includes',
      layouts: '_layouts'
    },

    useGitIgnore: false
  };
}
