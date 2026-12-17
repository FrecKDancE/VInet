import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

const STATUS_META = {
  checking: { color: '#F59E0B', label: 'Обновление сервера', icon: 'sync-outline' },
  online:   { color: '#10B981', label: 'Сервер онлайн',     icon: 'cloud-done-outline' },
  offline:  { color: '#EF4444', label: 'Сервер офлайн',     icon: 'cloud-offline-outline' },
};

export default function ServerStatus({ status, latency, onRefresh, compact = false }) {
  const { colors } = useTheme();
  const meta = STATUS_META[status] ?? STATUS_META.checking;

  if (compact) {
    return (
      <Pressable
        onPress={onRefresh}
        style={({ pressed }) => [
          styles.compact,
          { opacity: pressed ? 0.7 : 1 },
        ]}
        accessibilityRole="button"
        accessibilityLabel={meta.label}
      >
        <View style={[styles.dot, { backgroundColor: meta.color }]} />
        <Text style={[styles.compactText, { color: colors.textSecondary }]}>
          {meta.label}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onRefresh}
      style={({ pressed }) => [
        styles.wrap,
        {
          backgroundColor: colors.card,
          borderColor: colors.tabBarBorder,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={meta.label}
    >
      <View style={[styles.dot, { backgroundColor: meta.color }]} />
      <Ionicons name={meta.icon} size={16} color={meta.color} style={{ marginLeft: 8 }} />
      <Text style={[styles.label, { color: colors.text }]}>{meta.label}</Text>
      {status === 'online' && latency != null && (
        <Text style={[styles.latency, { color: colors.textSecondary }]}>
          {latency} мс
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  compact: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 8,
  },
  compactText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontSize: 13, fontWeight: '600', marginLeft: 6 },
  latency: { fontSize: 12, marginLeft: 8, fontWeight: '500' },
});