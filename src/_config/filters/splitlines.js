/**
 * Wraps a string into lines of at most `maxCharLength` characters, breaking
 * only on spaces. Used by the OG image template to lay out long post titles.
 */
export const splitlines = (input, maxCharLength = 22) => {
  if (!input || typeof input !== 'string') return [];

  const max = Number(maxCharLength) > 0 ? Number(maxCharLength) : 22;
  const words = input.trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  words.forEach(word => {
    if (!current) {
      current = word;
      return;
    }

    if (current.length + 1 + word.length > max) {
      lines.push(current);
      current = word;
      return;
    }

    current = `${current} ${word}`;
  });

  if (current) lines.push(current);

  return lines;
};
