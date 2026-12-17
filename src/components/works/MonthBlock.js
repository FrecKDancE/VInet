import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { MONTHS_RU } from '../../constants/months';
import { formatMoney } from '../../utils/format';
import { groupByDate } from '../../utils/works';
import DateGroup from './DateGroup';

export default function MonthBlock({
  monthIndex, items, isOpen, onToggle, isDateOpen, onToggleDate, onRemove,
}) {
  const { colors } = useTheme();
  const monthTotal = items.reduce((s, w) => s + (w.total ?? 0), 0);

  return (
    <View style={styles.monthBlock}>
      <Pressable
        onPress={onToggle}
        style={({ pressed }) => [
          styles.monthHeader,
          {
            backgroundColor: colors.card,
            borderColor: colors.tabBarBorder,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={[styles.stripe, { backgroundColor: colors.tabActive }]} />
        <View style={styles.headerBody}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.monthTitle, { color: colors.text }]}>
              {MONTHS_RU[monthIndex]}
            </Text>
            {items.length > 0 && (
              <Text style={[styles.monthSum, { color: colors.textSecondary }]}>
                {formatMoney(monthTotal)}
              </Text>
            )}
          </View>
          <View style={styles.right}>
            <View style={[styles.countPill, { backgroundColor: colors.tabActive + '22' }]}>
              <Text style={[styles.countText, { color: colors.tabActive }]}>
                {items.length}
              </Text>
            </View>
            <Ionicons
              name={isOpen ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={colors.textSecondary}
            />
          </View>
        </View>
      </Pressable>

      {isOpen && (
        <View style={styles.monthBody}>
          {items.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Ionicons name="document-text-outline" size={22} color={colors.textSecondary} />
              <Text style={[styles.emptyInMonth, { color: colors.textSecondary }]}>
                Нет работ за этот месяц
              </Text>
            </View>
          ) : (
            groupByDate(items).map(([dateStr, dayItems]) => (
              <DateGroup
                key={dateStr}
                dateStr={dateStr}
                items={dayItems}
                isOpen={isDateOpen(dateStr)}
                onToggle={() => onToggleDate(dateStr)}
                onRemove={(id) => onRemove(monthIndex, id)}
              />
            ))
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  monthBlock: { marginBottom: 12 },
  monthHeader: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  stripe: { width: 4 },
  headerBody: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 14,
  },
  monthTitle: { fontSize: 17, fontWeight: '700' },
  monthSum: { fontSize: 13, marginTop: 2, fontWeight: '500' },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  countPill: {
    minWidth: 26, height: 26, paddingHorizontal: 8,
    borderRadius: 13, alignItems: 'center', justifyContent: 'center',
  },
  countText: { fontSize: 13, fontWeight: '700' },
  monthBody: { marginTop: 10, paddingLeft: 6 },
  emptyWrap: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, paddingLeft: 8, gap: 8,
  },
  emptyInMonth: { fontSize: 13 },
});