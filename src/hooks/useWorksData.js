import { useEffect, useState, useCallback } from 'react';
import { fetchWorksYear, saveWorksYear } from '../api/worksApi';

export function useWorksData(selectedYear) {
  const [worksByMonth, setWorksByMonth] = useState({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoaded(false);

    (async () => {
      try {
        console.log(`[API] Загружаю данные за ${selectedYear} год...`);
        const data = await fetchWorksYear(selectedYear);
        if (!cancelled) setWorksByMonth(data);
      } catch (e) {
        console.warn('[API ERROR] Ошибка загрузки:', e);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();

    return () => { cancelled = true; };
  }, [selectedYear]);

  const updateWorks = useCallback((updater) => {
    setWorksByMonth((prev) => {
      const next = updater(prev);
      saveWorksYear(selectedYear, next).catch((e) =>
        console.warn('[API ERROR] Ошибка сохранения:', e)
      );
      return next;
    });
  }, [selectedYear]);

  return { worksByMonth, loaded, updateWorks };
}