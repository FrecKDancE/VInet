import { Modal, View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { CHANGELOG } from '../../data/changelog';

export default function ChangelogModal({ visible, onClose }) {
  const { colors } = useTheme();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>История обновлений</Text>
          <Pressable onPress={onClose} hitSlop={10}>
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {CHANGELOG.map((item) => (
            <View
              key={item.version}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.tabBarBorder }]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.version, { color: colors.text }]}>
                  v{item.version}
                </Text>
                <Text style={[styles.date, { color: colors.textSecondary }]}>
                  {item.date}
                </Text>
              </View>
              {item.changes.map((c, idx) => (
                <View key={idx} style={styles.changeRow}>
                  <View style={[styles.bullet, { backgroundColor: colors.tabActive }]} />
                  <Text style={[styles.changeText, { color: colors.textSecondary }]}>
                    {c}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  title: { fontSize: 18, fontWeight: '700' },
  content: { padding: 16, paddingBottom: 40, gap: 12 },
  card: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  version: { fontSize: 16, fontWeight: '700' },
  date: { fontSize: 12, fontWeight: '500' },
  changeRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 6 },
  bullet: {
    width: 6, height: 6, borderRadius: 3, marginTop: 6, marginRight: 8,
  },
  changeText: { fontSize: 13, lineHeight: 18, flex: 1 },
});