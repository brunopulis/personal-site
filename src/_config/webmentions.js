const SAFE_PROTOCOLS = new Set(['http:', 'https:']);

export const safeHttpUrl = value => {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value);
    return SAFE_PROTOCOLS.has(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
};

export const sanitizeWebmention = mention => {
  if (!mention || typeof mention !== 'object') return null;

  const author = mention.author && typeof mention.author === 'object' ? {...mention.author} : {};
  author.url = safeHttpUrl(author.url);
  author.photo = safeHttpUrl(author.photo);

  return {
    ...mention,
    author,
    url: safeHttpUrl(mention.url)
  };
};

export const sanitizeWebmentions = mentions => {
  if (!Array.isArray(mentions)) return [];
  return mentions.map(sanitizeWebmention).filter(Boolean);
};
