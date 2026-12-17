import { useMemo, useState, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, Pressable, FlatList,
  LayoutAnimation, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { MIN_YEAR } from '../../constants/config';
import { formatMoney } from '../../utils/format';
import { useWorksData } from '../../hooks/useWorksData';
import AddWorkModal from '../../components/works/AddWorkModal';
import MonthBlock from '../../components/works/MonthBlock';
import ScreenBackground from '../../components/common/ScreenBackground';

export default function WorksScreen() {
  const { colors } = useTheme();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const currentDay = new Date().getDate();

  const initialYear = Math.max(currentYear, MIN_YEAR);
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [openMonths, setOpenMonths] = useState({});
  const [openDates, setOpenDates] = useState({});
  const [modalVisible, setModalVisible] = useState(false);

  const { worksByMonth, loaded, updateWorks } = useWorksData(selectedYear);

  useEffect(() => {
    setOpenMonths({});
    setOpenDates({});
  }, [selectedYear, loaded]);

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

  const toggleMonth = (monthIndex) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenMonths((prev) => ({ ...prev, [monthIndex]: !prev[monthIndex] }));
  };

  const dateKey = (monthIndex, dateStr) => `${monthIndex}|${dateStr}`;
  const isDateOpen = (monthIndex, dateStr) => !!openDates[dateKey(monthIndex, dateStr)];

  const toggleDate = (monthIndex, dateStr) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const key = dateKey(monthIndex, dateStr);
    setOpenDates((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAddWork = ({ month, dateIso, items }) => {
    if (!items || items.length === 0) return;

    updateWorks((prev) => {
      const list = prev[month] ?? [];
      const stamp = Date.now();
      const created = new Date().toISOString();

      const newItems = items.map((it, i) => ({
        id: `${stamp}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        workId: it.work.id,
        title: it.work.title,
        unit: it.work.unit,
        price: it.work.price,
        qty: it.qty,
        total: it.total,
        date: dateIso,
        categoryId: it.work.categoryId,
        categoryTitle: it.work.categoryTitle,
        createdAt: created,
      }));

      return { ...prev, [month]: [...newItems, ...list] };
    });

    setOpenMonths((prev) => ({ ...prev, [month]: true }));
    setOpenDates((prev) => ({ ...prev, [dateKey(month, dateIso)]: true }));

    setModalVisible(false);
  };

  const removeWork = useCallback((monthIndex, id) => {
    updateWorks((prev) => {
      const list = prev[monthIndex] ?? [];
      const nextList = list.filter((w) => w.id !== id);
      const next = { ...prev };
      if (nextList.length === 0) delete next[monthIndex];
      else next[monthIndex] = nextList;
      return next;
    });
  }, [updateWorks]);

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

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: 'transparent' }]}
      edges={['left', 'right']}
    >
      <ScreenBackground>
        <View
          style={[
            styles.yearCard,
            { backgroundColor: colors.card, borderColor: colors.tabBarBorder },
          ]}
        >
          <Pressable
            onPress={goPrevYear}
            disabled={!canGoPrev}
            style={({ pressed }) => [
              styles.yearArrow,
              { opacity: !canGoPrev ? 0.25 : pressed ? 0.5 : 1 },
            ]}
          >
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>

          <View style={styles.yearCenter}>
            <Text style={[styles.yearText, { color: colors.text }]}>{selectedYear}</Text>
            <Text style={[styles.yearSub, { color: colors.textSecondary }]}>
              Итого за год
            </Text>
            <Text style={[styles.yearTotal, { color: colors.tabActive }]}>
              {formatMoney(yearTotal)}
            </Text>
          </View>

          <Pressable
            onPress={goNextYear}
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
            <ActivityIndicator size="large" color={colors.tabActive} />
            <Text style={{ color: colors.textSecondary, marginTop: 10 }}>
              Загрузка с сервера…
            </Text>
          </View>
        ) : (
          <FlatList
            data={monthList}
            keyExtractor={(m) => String(m)}
            renderItem={({ item }) => (
              <MonthBlock
                monthIndex={item}
                items={worksByMonth[item] ?? []}
                isOpen={!!openMonths[item]}
                onToggle={() => toggleMonth(item)}
                isDateOpen={(dateStr) => isDateOpen(item, dateStr)}
                onToggleDate={(dateStr) => toggleDate(item, dateStr)}
                onRemove={removeWork}
              />
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Ionicons name="briefcase-outline" size={48} color={colors.textSecondary} />
                <Text style={[styles.emptyTitle, { color: colors.text }]}>Пока пусто</Text>
                <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                  За {selectedYear} год работ нет.{'\n'}Нажмите «+», чтобы добавить.
                </Text>
              </View>
            }
          />
        )}

        <Pressable
          onPress={() => setModalVisible(true)}
          style={({ pressed }) => [
            styles.fab,
            {
              backgroundColor: colors.tabActive,
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
        >
          <Ionicons name="add" size={26} color="#ffffff" />
          <Text style={styles.fabText}>Добавить</Text>
        </Pressable>

        <AddWorkModal
          visible={modalVisible}
          year={selectedYear}
          currentMonth={currentMonth}
          currentDay={currentDay}
          onClose={() => setModalVisible(false)}
          onSave={handleAddWork}
        />
      </ScreenBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  yearCard: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginTop: 10, marginBottom: 12,
    paddingVertical: 12, paddingHorizontal: 6,
    borderRadius: 18, borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 6, elevation: 2,
  },
  yearArrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  yearCenter: { flex: 1, alignItems: 'center' },
  yearText: { fontSize: 30, fontWeight: '800', letterSpacing: 0.5 },
  yearSub: {
    fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 2,
  },
  yearTotal: { fontSize: 16, fontWeight: '700', marginTop: 2 },

  listContent: { paddingHorizontal: 16, paddingBottom: 120 },

  emptyState: {
    alignItems: 'center', justifyContent: 'center',
    paddingVertical: 60, paddingHorizontal: 24,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginTop: 14 },
  emptySub: {
    fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 18,
  },

  fab: {
    position: 'absolute', right: 20, bottom: 24,
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 18, height: 54, borderRadius: 27,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25, shadowRadius: 8, elevation: 6,
  },
  fabText: { color: '#ffffff', fontSize: 15, fontWeight: '700', marginLeft: 6 },
});