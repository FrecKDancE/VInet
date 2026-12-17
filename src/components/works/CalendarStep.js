import { useMemo } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView,
  LayoutAnimation, Platform, UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { MONTHS_RU, WEEKDAYS } from '../../constants/months';
import { daysInMonth, buildMonthGrid } from '../../utils/date';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function CalendarStep({
  year, draftMonth, draftDay, onChangeMonth, onSelectDay,
}) {
  const { colors } = useTheme();
  const grid = useMemo(() => buildMonthGrid(year, draftMonth), [year, draftMonth]);

  const today = useMemo(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
  }, []);

  const isCurrentMonth = today.year === year && today.month === draftMonth;
  const canPrevMonth = draftMonth > 0;
  const canNextMonth = draftMonth < 11;

  const changeMonth = (delta) => {
    let m = draftMonth + delta;
    if (m < 0) m = 0;
    if (m > 11) m = 11;
    if (m === draftMonth) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onChangeMonth(m);
    const max = daysInMonth(year, m);
    if (draftDay > max) onSelectDay(max);
  };

  const goToToday = () => {
    if (today.year !== year) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onChangeMonth(today.month);
    onSelectDay(today.day);
  };

  const goToCurrentMonth = () => {
    if (today.year !== year) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onChangeMonth(today.month);
    const max = daysInMonth(year, today.month);
    if (draftDay > max) onSelectDay(max);
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 8 }} showsVerticalScrollIndicator={false}>
      <View style={styles.calendarHeader}>
        <Pressable
          onPress={() => changeMonth(-1)}
          disabled={!canPrevMonth}
          hitSlop={10}
          style={({ pressed }) => [
            styles.calArrow,
            { opacity: !canPrevMonth ? 0.25 : pressed ? 0.5 : 1 },
          ]}
        >
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>

        <Pressable
          onPress={goToCurrentMonth}
          disabled={!isCurrentMonth && today.year !== year}
          style={styles.calMonthBtn}
        >
          <Text style={[styles.calMonthTitle, { color: colors.text }]}>
            {MONTHS_RU[draftMonth]} {year}
          </Text>
          {!isCurrentMonth && today.year === year && (
            <Text style={[styles.calMonthHint, { color: colors.brand }]}>
              к текущему
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => changeMonth(1)}
          disabled={!canNextMonth}
          hitSlop={10}
          style={({ pressed }) => [
            styles.calArrow,
            { opacity: !canNextMonth ? 0.25 : pressed ? 0.5 : 1 },
          ]}
        >
          <Ionicons name="chevron-forward" size={22} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.weekRow}>
        {WEEKDAYS.map((w, i) => (
          <View key={w} style={styles.weekCell}>
            <Text
              style={[
                styles.weekText,
                {
                  color: i >= 5 ? colors.brand : colors.textSecondary,
                  opacity: i >= 5 ? 0.8 : 1,
                },
              ]}
            >
              {w}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {grid.map((day, idx) => {
          if (day === null) return <View key={`empty-${idx}`} style={styles.dayCell} />;

          const active = draftDay === day;
          const isToday =
            today.year === year && today.month === draftMonth && today.day === day;
          const isWeekend = idx % 7 >= 5;

          return (
            <Pressable
              key={day}
              onPress={() => onSelectDay(day)}
              style={styles.dayCell}
            >
              <View
                style={[
                  styles.dayInner,
                  { borderWidth: 0, borderColor: 'transparent' },
                  !active && isToday && {
                    borderWidth: 1.5,
                    borderColor: colors.brand,
                  },
                  active && { backgroundColor: colors.brand },
                ]}
              >
                <Text
                  style={{
                    color: active
                      ? '#ffffff'
                      : isToday
                      ? colors.brand
                      : isWeekend
                      ? colors.textSecondary
                      : colors.text,
                    fontSize: 15,
                    fontWeight: active || isToday ? '700' : '500',
                  }}
                >
                  {day}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View
        style={[
          styles.selectedDateBox,
          { backgroundColor: colors.card, borderColor: colors.borderStrong },
        ]}
      >
        <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
        <View style={{ flex: 1, marginLeft: 8 }}>
          <Text style={[styles.selectedDateText, { color: colors.text }]}>
            {draftDay} {MONTHS_RU[draftMonth].toLowerCase()} {year}
          </Text>
          <Text style={[styles.selectedDateSub, { color: colors.textSecondary }]}>
            {getWeekdayLabel(year, draftMonth, draftDay)}
          </Text>
        </View>

        {today.year === year && (
          <Pressable
            onPress={goToToday}
            style={({ pressed }) => [
              styles.todayBtn,
              { backgroundColor: colors.brandSoft, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Text style={[styles.todayBtnText, { color: colors.brand }]}>Сегодня</Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

function getWeekdayLabel(year, month, day) {
  const d = new Date(year, month, day);
  return WEEKDAYS[(d.getDay() + 6) % 7];
}

const styles = StyleSheet.create({
  calendarHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 4, marginBottom: 8,
  },
  calArrow: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  calMonthBtn: { alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4 },
  calMonthTitle: { fontSize: 17, fontWeight: '700' },
  calMonthHint: { fontSize: 11, fontWeight: '600', marginTop: 1 },
  weekRow: { flexDirection: 'row', marginBottom: 4 },
  weekCell: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  weekText: { fontSize: 12, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: '14.28%', aspectRatio: 1,
    alignItems: 'center', justifyContent: 'center', padding: 2,
  },
  dayInner: {
    width: '100%', height: '100%', maxWidth: 40, maxHeight: 40,
    borderRadius: 20, alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  selectedDateBox: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 12, padding: 12,
    borderRadius: 12, borderWidth: 1,
  },
  selectedDateText: { fontSize: 14, fontWeight: '600' },
  selectedDateSub: { fontSize: 12, marginTop: 1 },
  todayBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  todayBtnText: { fontSize: 12, fontWeight: '700' },
});