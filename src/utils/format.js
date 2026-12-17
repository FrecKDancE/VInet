import { MONTHS_SHORT, WEEKDAYS } from '../constants/months';

export const formatMoney = (n) =>
  `${Math.round(n).toLocaleString('ru-RU')} ₽`;

export const formatDateLabel = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const weekday = WEEKDAYS[(date.getDay() + 6) % 7]; // Пн = 0
  return `${d} ${MONTHS_SHORT[m - 1]}, ${weekday}`;
};