const SYSTEM_TAGS = new Set(['all', 'nav', 'post', 'posts', 'page', 'pages', 'note', 'notes']);

export const wordCount = content =>
  String(content ?? '')
    .replace(/<[^>]*>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;

export const totalWords = items =>
  (items ?? []).reduce((total, item) => total + wordCount(item.content ?? item.templateContent ?? ''), 0);

export const sortByOrder = items => [...(items ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

export const filterTagList = tags => (tags ?? []).filter(tag => !SYSTEM_TAGS.has(tag));

export const isoDate = date => {
  const value = date instanceof Date ? date : new Date(date);
  return Number.isNaN(value.getTime()) ? '' : value.toISOString();
};
