import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { formatMoney, formatDateLabel } from '../../utils/format';
import WorkItem from './WorkItem';

export default function DateGroup({ dateStr, items, isOpen, onToggle, onRemove }) {
  const { colors } = useTheme();
  const dayTotal = items.reduce((sum, w) => sum + (w.total || 0), 0);

  return (
    <View style={styles.wrapper}>
      <View style={styles.timeline}>
        <View style={[styles.line, { backgroundColor: colors.tabBarBorder }]} />
        <View
          style={[
            styles.marker,
            { backgroundColor: isOpen ? colors.brand : colors.textSecondary },
          ]}
        />
      </View>

      <View style={styles.content}>
        <Pressable
          onPress={onToggle}
          style={({ pressed }) => [styles.header, { opacity: pressed ? 0.7 : 1 }]}
        >
          <View
            style={[
              styles.dateChip,
              { backgroundColor: colors.card, borderColor: colors.borderStrong },
            ]}
          >
            <Text style={[styles.dateText, { color: colors.text }]}>
              {formatDateLabel(dateStr)}
            </Text>
          </View>

          <View style={styles.headerRight}>
            <View style={[styles.daySumChip, { backgroundColor: colors.brand }]}>
              <Ionicons name="wallet-outline" size={13} color="#ffffff" />
              <Text style={styles.daySum} numberOfLines={1}>
                {formatMoney(dayTotal)}
              </Text>
            </View>

            <View
              style={[
                styles.countPill,
                { backgroundColor: colors.card, borderColor: colors.borderStrong },
              ]}
            >
              <Text style={[styles.countText, { color: colors.text }]}>
                {items.length}
              </Text>
            </View>

            <Ionicons
              name={isOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={isOpen ? colors.brand : colors.textSecondary}
            />
          </View>
        </Pressable>

        {isOpen &&
          items.map((item) => (
            <WorkItem key={item.id} item={item} onRemove={() => onRemove(item.id)} />
          ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flexDirection: 'row', marginBottom: 4 },
  timeline: { width: 20, alignItems: 'center', marginRight: 8 },
  line: { position: 'absolute', top: 0, bottom: -4, width: 2, borderRadius: 1 },
  marker: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 14,
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  content: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingRight: 2,
    marginBottom: 6,
  },
  dateChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  daySumChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    minWidth: 92,
  },
  daySum: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
  },
  countPill: {
    minWidth: 24,
    height: 24,
    paddingHorizontal: 7,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
  },
});