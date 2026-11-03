export const groupByYearField = (items, yearKey) => {
  if (!items || !Array.isArray(items)) {
    return {byYear: {}, years: []};
  }

  const grouped = items.reduce((acc, item) => {
    const year = item.data?.[yearKey];
    if (!year) return acc;

    if (!acc[year]) {
      acc[year] = [];
    }
    acc[year].push(item);
    return acc;
  }, {});

  const years = Object.keys(grouped).sort((a, b) => b - a);
  return {byYear: grouped, years};
};

export const countCategories = (items, {split = false} = {}) => {
  if (!items || !Array.isArray(items)) {
    return [];
  }

  const counts = items.reduce((acc, item) => {
    const raw = item.data?.category;
    if (!raw) return acc;

    const parts = split ? (Array.isArray(raw) ? raw : String(raw).split(',')) : [raw];
    parts.forEach(part => {
      const category = String(part).trim();
      if (!category) return;
      acc[category] = (acc[category] || 0) + 1;
    });

    return acc;
  }, {});

  return Object.entries(counts)
    .map(([name, count]) => ({name, count}))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
};
