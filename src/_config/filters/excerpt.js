export const excerpt = (content, limit = 200) => {
  const text = (content || '').replace(/<[^>]*>/g, '');
  if (text.length <= limit) return text;
  return text.substring(0, limit).trim() + '…';
};
