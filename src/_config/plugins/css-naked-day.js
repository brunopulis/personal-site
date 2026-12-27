import site from '../../_data/site.js';

// Tokens that must not be touched: code samples, scripts, and the style
// blocks / stylesheet links that should be removed outright.
const TOKEN =
  /(<pre\b[\s\S]*?<\/pre>|<code\b[\s\S]*?<\/code>|<script\b[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<link\b[^>]*\brel=(?:"stylesheet"|'stylesheet'|stylesheet)[^>]*>)/gi;

const STYLE_ATTR = /\s+style=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
const STYLE_MATCH = /\s+style=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;
const CLASS_MATCH = /\bclass=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;
const HIDDEN_ATTR = /(?:^|\s)hidden(?:\s|=|$)/i;
const DISPLAY_NONE = /\bdisplay\s*:\s*none\b/i;
const TAG = /<([a-zA-Z][^\s/>]*)([^>]*)>/g;
const SVG = /<svg\b([^>]*)>[\s\S]*?<\/svg>/gi;

const isIconClass = value =>
  value.split(/\s+/).some(token => token.startsWith('fa-') || token === 'icon-svg');

const getAttr = (attrs, regex) => {
  const match = attrs.match(regex);
  return match ? (match[1] ?? match[2] ?? match[3] ?? '') : null;
};

// `hidden` is not a valid attribute for SVG elements in HTML documents (the UA
// rule only applies to HTML namespace elements), so decorative SVG icons and
// the Font Awesome sprite must be removed entirely instead of hidden.
const removeSvgIcons = html =>
  html.replace(SVG, (match, attrs) => {
    if (HIDDEN_ATTR.test(attrs)) return '';

    const style = getAttr(attrs, STYLE_MATCH);
    if (style && DISPLAY_NONE.test(style)) return '';

    const value = getAttr(attrs, CLASS_MATCH) ?? '';
    if (isIconClass(value)) return '';

    return match;
  });

// Font Awesome glyphs are empty <span>/<i> elements; hide them with `hidden`,
// which works for HTML elements even without CSS.
const hideHtmlIcons = html =>
  html.replace(TAG, (match, tag, attrs) => {
    const value = getAttr(attrs, CLASS_MATCH);
    if (value === null || !isIconClass(value) || HIDDEN_ATTR.test(attrs)) return match;

    return `<${tag}${attrs} hidden>`;
  });

export const cssNakedDay = eleventyConfig => {
  eleventyConfig.addTransform('css-naked-day', (content, path) => {
    if (!site.cssNakedDay.enabled || !path || !path.endsWith('.html')) {
      return content;
    }

    return content
      .split(TOKEN)
      .map(part => {
        if (!part) return part;

        if (/^<(style|link)\b/i.test(part)) return '';
        if (/^<(pre|code|script)\b/i.test(part)) return part;

        const withoutSvgIcons = removeSvgIcons(part);

        const withoutInlineStyles = withoutSvgIcons.replace(
          STYLE_ATTR,
          (match, doubleQuoted, singleQuoted, bare) => {
            const value = (doubleQuoted ?? singleQuoted ?? bare ?? '').toLowerCase();
            // Keep elements that relied on inline display:none hidden without CSS.
            if (DISPLAY_NONE.test(value)) return ' hidden';
            return '';
          }
        );

        return hideHtmlIcons(withoutInlineStyles);
      })
      .join('');
  });
};
