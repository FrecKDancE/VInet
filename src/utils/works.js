export const groupByDate = (items) => {
  const groups = {};
  items.forEach((item) => {
    const date = item.date || 'Без даты';
    if (!groups[date]) groups[date] = [];
    groups[date].push(item);
  });
  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
};

export const normalizeQtyInput = (value) => {
  let normalized = value.replace(',', '.').replace(/[^0-9.]/g, '');
  const firstDot = normalized.indexOf('.');
  if (firstDot !== -1) {
    normalized =
      normalized.slice(0, firstDot + 1) +
      normalized.slice(firstDot + 1).replace(/\./g, '');
  }
  return normalized;
};