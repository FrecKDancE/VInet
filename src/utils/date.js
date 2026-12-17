export const daysInMonth = (year, month) =>
  new Date(year, month + 1, 0).getDate();

export const firstWeekdayIndex = (year, month) => {
  const jsDay = new Date(year, month, 1).getDay();
  return (jsDay + 6) % 7;
};

export const buildMonthGrid = (year, month) => {
  const total = daysInMonth(year, month);
  const lead = firstWeekdayIndex(year, month);
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= total; d++) cells.push(d);
  while (cells.length < 42) cells.push(null);
  return cells;
};