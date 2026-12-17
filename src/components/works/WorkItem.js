import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { formatMoney } from '../../utils/format';
import { getCategoryColor } from '../../constants/categoryColors';

export default function WorkItem({ item, onRemove }) {
  const { colors } = useTheme();
  const catColor = getCategoryColor(item.categoryId);

  const handleDelete = () => {
    Alert.alert(
      'Удалить работу?',
      `«${item.title}» будет удалена без возможности восстановления.`,
      [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Удалить', style: 'destructive', onPress: onRemove },
      ],
      { cancelable: true }
    );
  };

  return (
    <View
      style={[
        styles.item,
        {
          backgroundColor: colors.card,
          borderColor: colors.tabBarBorder,
          shadowColor: '#000',
        },
      ]}
    >
      <View style={[styles.accent, { backgroundColor: catColor }]} />

      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
              {item.title}
            </Text>

            {item.categoryTitle ? (
              <View style={[styles.badge, { backgroundColor: catColor + '22' }]}>
                <View style={[styles.badgeDot, { backgroundColor: catColor }]} />
                <Text style={[styles.badgeText, { color: catColor }]}>
                  {item.categoryTitle}
                </Text>
              </View>
            ) : null}
          </View>

          <Pressable
            onPress={handleDelete}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Удалить ${item.title}`}
            style={({ pressed }) => [
              styles.deleteBtn,
              { backgroundColor: pressed ? '#ff453a22' : 'transparent' },
            ]}
          >
            <Ionicons name="trash-outline" size={18} color="#ff453a" />
          </Pressable>
        </View>

        <View style={styles.bottomRow}>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {item.qty} {item.unit} × {formatMoney(item.price)}
          </Text>
          <Text style={[styles.total, { color: colors.text }]}>
            {formatMoney(item.total)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 8,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  accent: { width: 4 },
  body: { flex: 1, paddingHorizontal: 12, paddingVertical: 10 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start' },
  title: { fontSize: 15, fontWeight: '600', lineHeight: 20 },
  badge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    marginTop: 6, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.2 },
  deleteBtn: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', marginLeft: 6,
  },
  bottomRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginTop: 10,
  },
  meta: { fontSize: 12 },
  total: { fontSize: 15, fontWeight: '700' },
});