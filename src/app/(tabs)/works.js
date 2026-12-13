import { useEffect, useMemo, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, Pressable, FlatList, LayoutAnimation,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { openSync } from '@op-engineering/op-sqlite'; // <-- Новый импорт
import { useTheme } from '../../context/ThemeContext';
import AddWorkModal from './AddWorkModal';

const MONTHS_RU = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];
const MONTHS_SHORT = [
  'янв', 'фев', 'мар', 'апр', 'май', 'июн',
  'июл', 'авг', 'сен', 'окт', 'ноя', 'дек',
];

const MIN_YEAR = 2026;

const formatMoney = (n) => `${Math.round(n).toLocaleString('ru-RU')} ₽`;
const formatDateLabel = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS_SHORT[m - 1]} ${y}`;
};

const groupByDate = (items) => {
  const groups = {};
  items.forEach((item) => {
    const date = item.date || 'Без даты';
    if (!groups[date]) groups[date] = [];
    groups[date].push(item);
  });
  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
};

// Открываем базу с синхронизацией Turso
// ВАЖНО: Токен и URL должны быть вашими
const db = openSync({
  name: 'vinet.db',
  url: 'libsql://vinet-works-freckdance.aws-us-east-1.turso.io',
  authToken: 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTcxMDM4NDAsImlkIjoiMDFhMjZiYmItNjkwMS03Y2QxLWI5NTItZjY4ZmFkOTAzYjQ4Iiwia2lkIjoiNEtadENGSXozVjFHbGdLdnhIcFA0Q25yOWhDbmZZck10YWZuN25kZ3NBRSIsInJpZCI6ImM2MjkwODUwLTFiOTktNDg5ZC1iNTk5LTQxODEwZjQxMWFmZiJ9.AhYvKXmN9FOwXZITmiwKU128FMPl3qdevLMnGYEvGo6ngWuiIbvqNJS-QoZ3a-lWg6ywXbSgLio0Xhhn4y7wDA',
  syncInterval: 1, // Синхронизация раз в секунду (опционально)
});

export default function WorksScreen() {
  const { colors } = useTheme();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const currentDay = new Date().getDate();

  const initialYear = Math.max(currentYear, MIN_YEAR);
  const [selectedYear, setSelectedYear] = useState(initialYear);
  
  const [worksByMonth, setWorksByMonth] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [openMonths, setOpenMonths] = useState(() => ({ [currentMonth]: true }));
  const [modalVisible, setModalVisible] = useState(false);

  // === Инициализация базы и загрузка данных ===
  useEffect(() => {
    async function setupAndLoad() {
      try {
        setLoaded(false);
        console.log('[DB] Инициализация... Создаю таблицу works');
        
        await db.execute(`
          CREATE TABLE IF NOT EXISTS works (
            id TEXT PRIMARY KEY,
            workId TEXT,
            title TEXT,
            unit TEXT,
            price REAL,
            qty REAL,
            total REAL,
            date TEXT,
            categoryId TEXT,
            categoryTitle TEXT,
            createdAt TEXT
          );
        `);
        console.log('[DB] Таблица works успешно создана/проверена');

        console.log(`[DB] Загружаю данные за ${selectedYear} год...`);
        const result = await db.execute(
          `SELECT * FROM works WHERE date LIKE '${selectedYear}-%' ORDER BY date DESC`
        );
        // op-sqlite возвращает результат в result.rows
        const allRows = result.rows || [];
        console.log(`[DB] Загружено строк: ${allRows.length}`, allRows);

        const grouped = {};
        allRows.forEach((row) => {
          const monthIndex = new Date(row.date).getMonth();
          if (!grouped[monthIndex]) grouped[monthIndex] = [];
          grouped[monthIndex].push(row);
        });

        setWorksByMonth(grouped);
        console.log('[DB] Данные сгруппированы по месяцам', grouped);
      } catch (e) {
        console.warn('[DB ERROR] Ошибка загрузки из БД:', e);
      } finally {
        setLoaded(true);
        setOpenMonths(selectedYear === currentYear ? { [currentMonth]: true } : {});
        console.log('[DB] Инициализация завершена, loaded=true');
      }
    }

    setupAndLoad();
  }, [selectedYear, currentYear, currentMonth]);

  // === Год ===
  const canGoPrev = selectedYear > MIN_YEAR;
  const canGoNext = selectedYear < initialYear;

  const goPrevYear = () => {
    if (!canGoPrev) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedYear((y) => y - 1);
  };

  const goNextYear = () => {
    if (!canGoNext) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSelectedYear((y) => y + 1);
  };

  // === Месяц в списке ===
  const toggleMonth = (monthIndex) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenMonths((prev) => ({ ...prev, [monthIndex]: !prev[monthIndex] }));
  };

  // === Сохранение из модалки ===
  const handleAddWork = async ({ month, dateIso, items }) => {
    console.log('[SAVE] handleAddWork вызван', { month, dateIso, itemsCount: items?.length });
    if (!items || items.length === 0) return;

    try {
      const stamp = Date.now();
      const created = new Date().toISOString();

      for (const [i, it] of items.entries()) {
        const work = it.work;
        console.log(`[SAVE] Вставляю работу ${i + 1}/${items.length}:`, work.title, it.qty, it.unit);
        
        await db.execute(
          `INSERT INTO works (id, workId, title, unit, price, qty, total, date, categoryId, categoryTitle, createdAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            `${stamp}-${i}-${Math.random().toString(36).slice(2, 7)}`,
            work.id, work.title, work.unit, work.price,
            it.qty, it.total, dateIso,
            work.categoryId, work.categoryTitle, created
          ]
        );
      }
      console.log('[SAVE] Все работы успешно вставлены');

      console.log('[SAVE] Перезагружаю данные после сохранения...');
      const result = await db.execute(
        `SELECT * FROM works WHERE date LIKE '${selectedYear}-%' ORDER BY date DESC`
      );
      const allRows = result.rows || [];
      console.log(`[SAVE] После сохранения в БД строк: ${allRows.length}`);

      const grouped = {};
      allRows.forEach((row) => {
        const monthIndex = new Date(row.date).getMonth();
        if (!grouped[monthIndex]) grouped[monthIndex] = [];
        grouped[monthIndex].push(row);
      });
      setWorksByMonth(grouped);
      setOpenMonths((prev) => ({ ...prev, [month]: true }));
      setModalVisible(false);
      console.log('[SAVE] Состояние обновлено, модалка закрыта');

    } catch (e) {
      console.error('[SAVE ERROR] Ошибка сохранения:', e);
    }
  };

  // === Удаление работы ===
  const removeWork = async (id) => {
    console.log('[DELETE] Попытка удалить работу с id:', id);
    try {
      await db.execute('DELETE FROM works WHERE id = ?', [id]);
      console.log('[DELETE] Работа удалена из БД');
      
      const result = await db.execute(
        `SELECT * FROM works WHERE date LIKE '${selectedYear}-%' ORDER BY date DESC`
      );
      const allRows = result.rows || [];
      console.log(`[DELETE] После удаления в БД осталось строк: ${allRows.length}`);
      
      const grouped = {};
      allRows.forEach((row) => {
        const monthIndex = new Date(row.date).getMonth();
        if (!grouped[monthIndex]) grouped[monthIndex] = [];
        grouped[monthIndex].push(row);
      });
      setWorksByMonth(grouped);
    } catch (e) {
      console.error('[DELETE ERROR] Ошибка удаления:', e);
    }
  };

  // === Вычисляемые списки ===
  const monthList = useMemo(() => {
    const indices = new Set([
      selectedYear === currentYear ? currentMonth : -1,
      ...Object.keys(worksByMonth).map(Number),
    ].filter((n) => n >= 0));
    return Array.from(indices).sort((a, b) => b - a);
  }, [worksByMonth, selectedYear, currentYear, currentMonth]);

  const yearTotal = useMemo(
    () => Object.values(worksByMonth).flat().reduce((s, w) => s + (w.total ?? 0), 0),
    [worksByMonth]
  );

  const monthTotal = (monthIndex) => (worksByMonth[monthIndex] ?? []).reduce((s, w) => s + (w.total ?? 0), 0);

  // === Рендер месяца ===
  const renderMonth = (monthIndex) => {
    const items = worksByMonth[monthIndex] ?? [];
    const isOpen = !!openMonths[monthIndex];

    return (
      <View key={monthIndex} style={styles.monthBlock}>
        <Pressable
          onPress={() => toggleMonth(monthIndex)}
          style={[styles.monthHeader, { backgroundColor: colors.card, borderColor: colors.tabBarBorder }]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.monthTitle, { color: colors.text }]}>{MONTHS_RU[monthIndex]}</Text>
            {items.length > 0 && (
              <Text style={[styles.monthSum, { color: colors.textSecondary }]}>
                {formatMoney(monthTotal(monthIndex))}
              </Text>
            )}
          </View>
          <View style={styles.monthRight}>
            <Text style={[styles.monthCount, { color: colors.textSecondary }]}>{items.length}</Text>
            <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textSecondary} />
          </View>
        </Pressable>

        {isOpen && (
          <View style={styles.monthBody}>
            {items.length === 0 ? (
              <Text style={[styles.emptyInMonth, { color: colors.textSecondary }]}>Нет работ за этот месяц</Text>
            ) : (
              groupByDate(items).map(([dateStr, dayItems]) => {
                const dayTotal = dayItems.reduce((sum, w) => sum + (w.total || 0), 0);
                return (
                  <View key={dateStr} style={styles.dateGroup}>
                    <View style={styles.dateHeader}>
                      <Text style={[styles.dateHeaderText, { color: colors.textSecondary }]}>
                        {formatDateLabel(dateStr)}
                      </Text>
                      <Text style={[styles.dateHeaderSum, { color: colors.textSecondary }]}>
                        {formatMoney(dayTotal)}
                      </Text>
                    </View>
                    {dayItems.map((item) => (
                      <View key={item.id} style={[styles.item, { backgroundColor: colors.card, borderColor: colors.tabBarBorder }]}>
                        <View style={styles.itemLeft}>
                          <View style={{ flex: 1 }}>
                            <Text style={[styles.itemText, { color: colors.text }]}>{item.title}</Text>
                            <Text style={[styles.itemMeta, { color: colors.textSecondary }]}>
                              {item.categoryTitle ? `${item.categoryTitle} · ` : ''}
                              {item.qty} {item.unit} × {formatMoney(item.price)} ={' '}
                              <Text style={{ color: colors.text, fontWeight: '600' }}>{formatMoney(item.total)}</Text>
                            </Text>
                          </View>
                        </View>
                        <Pressable onPress={() => removeWork(item.id)} hitSlop={8}>
                          <Ionicons name="trash-outline" size={18} color="#ff453a" />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                );
              })
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['left', 'right', 'bottom']}>
      {/* Год */}
      <View style={styles.yearBar}>
        <Pressable
          onPress={goPrevYear}
          hitSlop={10}
          disabled={!canGoPrev}
          style={({ pressed }) => [styles.yearArrow, { opacity: !canGoPrev ? 0.25 : pressed ? 0.5 : 1 }]}
        >
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <View style={styles.yearCenter}>
          <Text style={[styles.yearText, { color: colors.text }]}>{selectedYear}</Text>
          <Text style={[styles.yearSub, { color: colors.textSecondary }]}>Итого за год: {formatMoney(yearTotal)}</Text>
        </View>
        <Pressable
          onPress={goNextYear}
          hitSlop={10}
          disabled={!canGoNext}
          style={({ pressed }) => [styles.yearArrow, { opacity: !canGoNext ? 0.25 : pressed ? 0.5 : 1 }]}
        >
          <Ionicons name="chevron-forward" size={22} color={colors.text} />
        </Pressable>
      </View>

      {!loaded ? (
        <View style={styles.loading}><Text style={{ color: colors.textSecondary }}>Загрузка…</Text></View>
      ) : (
        <FlatList
          data={monthList}
          keyExtractor={(m) => String(m)}
          renderItem={({ item }) => renderMonth(item)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={[styles.emptyYear, { color: colors.textSecondary }]}>За {selectedYear} год работ пока нет.</Text>
          }
        />
      )}

      <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.tabBarBorder }]}>
        <Pressable
          onPress={() => setModalVisible(true)}
          style={({ pressed }) => [styles.addButton, { backgroundColor: colors.tabActive, opacity: pressed ? 0.85 : 1 }]}
        >
          <Ionicons name="add" size={20} color="#ffffff" />
          <Text style={styles.addButtonText}>Добавить работу</Text>
        </Pressable>
      </View>

      <AddWorkModal
        visible={modalVisible}
        year={selectedYear}
        currentMonth={currentMonth}
        currentDay={currentDay}
        onClose={() => setModalVisible(false)}
        onSave={handleAddWork}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  yearBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, paddingTop: 8, paddingBottom: 12 },
  yearArrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  yearCenter: { alignItems: 'center', flex: 1 },
  yearText: { fontSize: 32, fontWeight: 'bold' },
  yearSub: { fontSize: 13, marginTop: 2 },
  listContent: { paddingHorizontal: 16, paddingBottom: 100 },
  emptyYear: { textAlign: 'center', marginTop: 40, fontSize: 14 },
  monthBlock: { marginBottom: 10 },
  monthHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 14, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth },
  monthTitle: { fontSize: 16, fontWeight: '600' },
  monthSum: { fontSize: 12, marginTop: 2 },
  monthRight: { flexDirection: 'row', alignItems: 'center' },
  monthCount: { fontSize: 14, marginRight: 6 },
  monthBody: { marginTop: 8, paddingLeft: 4 },
  emptyInMonth: { fontSize: 13, paddingVertical: 8, paddingLeft: 10 },
  dateGroup: { marginBottom: 12 },
  dateHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 4, marginBottom: 4 },
  dateHeaderText: { fontSize: 13, fontWeight: '600', textTransform: 'uppercase' },
  dateHeaderSum: { fontSize: 13, fontWeight: '700' },
  item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth, marginBottom: 6 },
  itemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  itemText: { fontSize: 15 },
  itemMeta: { fontSize: 12, marginTop: 2 },
  bottomBar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14, borderTopWidth: StyleSheet.hairlineWidth },
  addButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 48, borderRadius: 14 },
  addButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600', marginLeft: 8 },
});