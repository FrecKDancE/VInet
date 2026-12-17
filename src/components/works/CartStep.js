import { View, Text, StyleSheet, Pressable, ScrollView, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { MONTHS_RU } from '../../constants/months';
import { formatMoney } from '../../utils/format';

export default function CartStep({
  year, draftMonth, draftDay,
  cartItems, cartTotal, setQty, changeQty, addQty, removeFromCart,
}) {
  const { colors } = useTheme();

  return (
    <ScrollView
      contentContainerStyle={{ paddingBottom: 8 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View
        style={[
          styles.selectedDateBox,
          { backgroundColor: colors.card, borderColor: colors.tabBarBorder },
        ]}
      >
        <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
        <Text style={[styles.selectedDateText, { color: colors.text }]}>
          {draftDay} {MONTHS_RU[draftMonth].toLowerCase()} {year}
        </Text>
      </View>

      <Text style={[styles.modalLabel, { color: colors.textSecondary, marginTop: 16 }]}>
        Выбранные работы ({cartItems.length})
      </Text>

      {cartItems.length === 0 ? (
        <Text style={{ color: colors.textSecondary, marginTop: 8 }}>
          Пока ничего не выбрано.
        </Text>
      ) : (
        <View style={{ gap: 8 }}>
          {cartItems.map(({ work, qtyRaw, qtyNum }) => (
            <View
              key={work.id}
              style={[
                styles.cartRow,
                { backgroundColor: colors.card, borderColor: colors.tabBarBorder },
              ]}
            >
              <View style={styles.cartTop}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>
                    {work.title}
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 2 }}>
                    {formatMoney(work.price)} / {work.unit}
                  </Text>
                </View>
                <Pressable onPress={() => removeFromCart(work.id)} hitSlop={6}>
                  <Ionicons name="trash-outline" size={18} color="#ff453a" />
                </Pressable>
              </View>

              <View style={styles.cartControls}>
                <Pressable
                  onPress={() => changeQty(work.id, -1)}
                  style={[styles.qtyBtn, { borderColor: colors.tabBarBorder }]}
                  hitSlop={6}
                >
                  <Ionicons name="remove" size={16} color={colors.text} />
                </Pressable>

                <TextInput
                  value={qtyRaw}
                  onChangeText={(t) => setQty(work.id, t)}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={colors.textSecondary}
                  style={[
                    styles.qtyInput,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.tabBarBorder,
                      color: colors.text,
                    },
                  ]}
                />

                <Text style={[styles.qtyUnit, { color: colors.textSecondary }]}>
                  {work.unit}
                </Text>

                <Pressable
                  onPress={() => changeQty(work.id, 1)}
                  style={[styles.qtyBtn, { borderColor: colors.tabBarBorder }]}
                  hitSlop={6}
                >
                  <Ionicons name="add" size={16} color={colors.text} />
                </Pressable>
              </View>

              <View style={styles.presetRow}>
                {[10, 50, 100, 200].map((v) => (
                  <Pressable
                    key={v}
                    onPress={() => addQty(work.id, v)}
                    style={({ pressed }) => [
                      styles.presetChip,
                      {
                        borderColor: colors.tabBarBorder,
                        backgroundColor: colors.background,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <Text style={{ color: colors.text, fontSize: 12, fontWeight: '600' }}>
                      +{v}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={{ color: colors.textSecondary, fontSize: 12, marginTop: 6 }}>
                Итого:{' '}
                <Text style={{ color: colors.text, fontWeight: '700' }}>
                  {formatMoney(qtyNum * work.price)}
                </Text>
              </Text>
            </View>
          ))}
        </View>
      )}

      <View
        style={[
          styles.preview,
          { backgroundColor: colors.card, borderColor: colors.tabBarBorder },
        ]}
      >
        <Text style={{ color: colors.textSecondary }}>Итого</Text>
        <Text style={{ color: colors.text, fontWeight: 'bold', fontSize: 18 }}>
          {formatMoney(cartTotal)}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  selectedDateBox: {
    flexDirection: 'row', alignItems: 'center', marginTop: 12, padding: 12,
    borderRadius: 12, borderWidth: StyleSheet.hairlineWidth,
  },
  selectedDateText: { marginLeft: 8, fontSize: 14, fontWeight: '600' },
  modalLabel: { fontSize: 13, marginBottom: 6, marginTop: 12 },
  cartRow: {
    paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 10, borderWidth: StyleSheet.hairlineWidth,
  },
  cartTop: { flexDirection: 'row', alignItems: 'center' },
  cartControls: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  qtyBtn: {
    width: 32, height: 32, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  qtyInput: {
    minWidth: 84, height: 36, borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth, marginHorizontal: 6,
    textAlign: 'center', textAlignVertical: 'center',
    paddingVertical: 0, paddingHorizontal: 8,
    fontSize: 15, fontWeight: '600', includeFontPadding: false,
  },
  qtyUnit: { fontSize: 12, marginRight: 6 },
  presetRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  presetChip: {
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 8, borderWidth: StyleSheet.hairlineWidth,
  },
  preview: {
    marginTop: 16, padding: 12, borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
});