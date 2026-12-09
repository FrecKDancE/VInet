import { useEffect, useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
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

const formatMoney = (n) =>
  `${Math.round(n).toLocaleString('ru-RU')} ₽`;

const formatDateLabel = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS_SHORT[m - 1]} ${y}`;
};

export default function WorksScreen() {
  const { colors } = useTheme();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const currentDay = new Date().getDate();

  const initialYear = Math.max(currentYear, MIN_YEAR);
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const storageKey = `works:${selectedYear}`;

  const [worksByMonth, setWorksByMonth] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [openMonths, setOpenMonths] = useState(() => ({ [currentMonth]: true }));

  // Модалка
  const [modalVisible, setModalVisible] = useState(false);

  // === Загрузка ===
  useEffect(() => {
    let cancelled = false;
    setLoaded(false);
    setWorksByMonth({});

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (!cancelled && raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') setWorksByMonth(parsed);
        }
      } catch (e) {
        console.warn('Не удалось загрузить работы:', e);
      } finally {
        if (!cancelled) {
          setLoaded(true);
          setOpenMonths(
            selectedYear === currentYear ? { [currentMonth]: true } : {}
          );
        }
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const persist = useCallback(
    async (next) => {
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      } catch (e) {
        console.warn('Не удалось сохранить работы:', e);
      }
    },
    [storageKey]
  );

  const updateWorks = useCallback(
    (updater) => {
      setWorksByMonth((prev) => {
        const next = updater(prev);
        persist(next);
        return next;
      });
    },
    [persist]
  );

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
// === Сохранение из модалки ===
// === Сохранение из модалки ===
const handleAddWork = ({ month, dateIso, items }) => {
  if (!items || items.length === 0) return;

  updateWorks((prev) => {
    const list = prev[month] ?? [];
    const stamp = Date.now();
    const created = new Date().toISOString();

    const newItems = items.map((it, i) => {
      const work = it.work;
      return {
        id: `${stamp}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        workId: work.id,
        title: work.title,
        unit: work.unit,
        price: work.price,
        qty: it.qty,
        total: it.total,
        date: dateIso,
        categoryId: work.categoryId,
        categoryTitle: work.categoryTitle,
        createdAt: created,
      };
    });

    return { ...prev, [month]: [...newItems, ...list] };
  });

  setOpenMonths((prev) => ({ ...prev, [month]: true }));
  setModalVisible(false);
};

  const removeWork = (monthIndex, id) => {
    updateWorks((prev) => {
      const list = prev[monthIndex] ?? [];
      const nextList = list.filter((w) => w.id !== id);
      const next = { ...prev };
      if (nextList.length === 0) delete next[monthIndex];
      else next[monthIndex] = nextList;
      return next;
    });
  };

  // === Списки ===
  const monthList = useMemo(() => {
    const indices = new Set(
      [
        selectedYear === currentYear ? currentMonth : -1,
        ...Object.keys(worksByMonth).map(Number),
      ].filter((n) => n >= 0)
    );
    return Array.from(indices).sort((a, b) => b - a);
  }, [worksByMonth, selectedYear, currentYear, currentMonth]);

  const yearTotal = useMemo(
    () =>
      Object.values(worksByMonth)
        .flat()
        .reduce((s, w) => s + (w.total ?? 0), 0),
    [worksByMonth]
  );

  const monthTotal = (monthIndex) =>
    (worksByMonth[monthIndex] ?? []).reduce((s, w) => s + (w.total ?? 0), 0);

  // === Рендер месяца ===
  const renderMonth = (monthIndex) => {
    const items = worksByMonth[monthIndex] ?? [];
    const isOpen = !!openMonths[monthIndex];

    return (
      <View key={monthIndex} style={styles.monthBlock}>
        <Pressable
          onPress={() => toggleMonth(monthIndex)}
          style={[
            styles.monthHeader,
            { backgroundColor: colors.card, borderColor: colors.tabBarBorder },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.monthTitle, { color: colors.text }]}>
              {MONTHS_RU[monthIndex]}
            </Text>
            {items.length > 0 && (
              <Text style={[styles.monthSum, { color: colors.textSecondary }]}>
                {formatMoney(monthTotal(monthIndex))}
              </Text>
            )}
          </View>
          <View style={styles.monthRight}>
            <Text style={[styles.monthCount, { color: colors.textSecondary }]}>
              {items.length}
            </Text>
            <Ionicons
              name={isOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={colors.textSecondary}
            />
          </View>
        </Pressable>

        {isOpen && (
          <View style={styles.monthBody}>
            {items.length === 0 ? (
              <Text style={[styles.emptyInMonth, { color: colors.textSecondary }]}>
                Нет работ за этот месяц
              </Text>
            ) : (
              items.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.item,
                    { backgroundColor: colors.card, borderColor: colors.tabBarBorder },
                  ]}
                >
                  <View style={styles.itemLeft}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemText, { color: colors.text }]}>
                        {item.title}
                      </Text>
                      <Text style={[styles.itemMeta, { color: colors.textSecondary }]}>
                        {item.categoryTitle ? `${item.categoryTitle} · ` : ''}
                        {formatDateLabel(item.date)} · {item.qty} {item.unit} ×{' '}
                        {formatMoney(item.price)} ={' '}
                        <Text style={{ color: colors.text, fontWeight: '600' }}>
                          {formatMoney(item.total)}
                        </Text>
                      </Text>
                    </View>
                  </View>
                  <Pressable onPress={() => removeWork(monthIndex, item.id)} hitSlop={8}>
                    <Ionicons name="trash-outline" size={18} color="#ff453a" />
                  </Pressable>
                </View>
              ))
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['left', 'right', 'bottom']}
    >
      {/* Год */}
      <View style={styles.yearBar}>
        <Pressable
          onPress={goPrevYear}
          hitSlop={10}
          disabled={!canGoPrev}
          style={({ pressed }) => [
            styles.yearArrow,
            { opacity: !canGoPrev ? 0.25 : pressed ? 0.5 : 1 },
          ]}
        >
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>

        <View style={styles.yearCenter}>
          <Text style={[styles.yearText, { color: colors.text }]}>
            {selectedYear}
          </Text>
          <Text style={[styles.yearSub, { color: colors.textSecondary }]}>
            Итого за год: {formatMoney(yearTotal)}
          </Text>
        </View>

        <Pressable
          onPress={goNextYear}
          hitSlop={10}
          disabled={!canGoNext}
          style={({ pressed }) => [
            styles.yearArrow,
            { opacity: !canGoNext ? 0.25 : pressed ? 0.5 : 1 },
          ]}
        >
          <Ionicons name="chevron-forward" size={22} color={colors.text} />
        </Pressable>
      </View>

      {!loaded ? (
        <View style={styles.loading}>
          <Text style={{ color: colors.textSecondary }}>Загрузка…</Text>
        </View>
      ) : (
        <FlatList
          data={monthList}
          keyExtractor={(m) => String(m)}
          renderItem={({ item }) => renderMonth(item)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={[styles.emptyYear, { color: colors.textSecondary }]}>
              За {selectedYear} год работ пока нет.
            </Text>
          }
        />
      )}

      {/* Нижняя кнопка */}
      <View
        style={[
          styles.bottomBar,
          { backgroundColor: colors.background, borderTopColor: colors.tabBarBorder },
        ]}
      >
        <Pressable
          onPress={() => setModalVisible(true)}
          style={({ pressed }) => [
            styles.addButton,
            { backgroundColor: colors.tabActive, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Ionicons name="add" size={20} color="#ffffff" />
          <Text style={styles.addButtonText}>Добавить работу</Text>
        </Pressable>
      </View>

      {/* Модалка */}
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

  yearBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 12,
  },
  yearArrow: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  yearCenter: { alignItems: 'center', flex: 1 },
  yearText: { fontSize: 32, fontWeight: 'bold' },
  yearSub: { fontSize: 13, marginTop: 2 },

  listContent: { paddingHorizontal: 16, paddingBottom: 100 },
  emptyYear: { textAlign: 'center', marginTop: 40, fontSize: 14 },

  monthBlock: { marginBottom: 10 },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  monthTitle: { fontSize: 16, fontWeight: '600' },
  monthSum: { fontSize: 12, marginTop: 2 },
  monthRight: { flexDirection: 'row', alignItems: 'center' },
  monthCount: { fontSize: 14, marginRight: 6 },

  monthBody: { marginTop: 8, paddingLeft: 4 },
  emptyInMonth: { fontSize: 13, paddingVertical: 8, paddingLeft: 10 },

  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 6,
  },
  itemLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  itemText: { fontSize: 15 },
  itemMeta: { fontSize: 12, marginTop: 2 },

  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: 14,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});