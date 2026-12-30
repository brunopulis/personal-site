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

// Unique people who interacted with a post, for the facepile. Only people
// with a valid photo get a face; `total` counts every unique person so the
// summary and the "+N" overflow stay accurate.
export const buildFacepile = (mentions, limit = 10) => {
  if (!Array.isArray(mentions)) return {people: [], total: 0, remaining: 0};

  const seen = new Set();
  const people = [];
  let total = 0;

  for (const mention of mentions) {
    if (!mention || typeof mention !== 'object' || mention['wm-private']) continue;

    const author = mention.author && typeof mention.author === 'object' ? mention.author : {};
    const url = safeHttpUrl(author.url) || safeHttpUrl(mention.url);
    const name = typeof author.name === 'string' && author.name.trim() ? author.name.trim() : '';
    const photo = safeHttpUrl(author.photo);
    const key = (url || name).toLowerCase();
    if (!key || seen.has(key)) continue;

    seen.add(key);
    total++;

    if (photo && people.length < limit) {
      people.push({name: name || 'Anônimo', url, photo});
    }
  }

  return {people, total, remaining: Math.max(0, total - people.length)};
};
