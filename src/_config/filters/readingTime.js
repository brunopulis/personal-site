export const readingTime = content => {
  if (!content || typeof content !== 'string') return '1 min de leitura';
  const words = content
    .replace(/<[^>]*>/g, '')
    .trim()
    .split(/\s+/).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min de leitura`;
};
