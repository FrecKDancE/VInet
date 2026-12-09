import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  LayoutAnimation,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { WORKS_CATEGORIES, getWorkById } from './worksCatalog';

const MONTHS_RU = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];
const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const formatMoney = (n) =>
  `${Math.round(n).toLocaleString('ru-RU')} ₽`;

const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();

const firstWeekdayIndex = (year, month) => {
  const jsDay = new Date(year, month, 1).getDay();
  return (jsDay + 6) % 7;
};

const buildMonthGrid = (year, month) => {
  const total = daysInMonth(year, month);
  const lead = firstWeekdayIndex(year, month);
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= total; d++) cells.push(d);
  while (cells.length < 42) cells.push(null);
  return cells;
};

/**
 * Пропсы:
 *  - visible, year, currentMonth, currentDay
 *  - onClose
 *  - onSave({ month, day, dateIso, items: [{ work, qty, total }] })
 */
export default function AddWorkModal({
  visible,
  year,
  currentMonth,
  currentDay,
  onClose,
  onSave,
}) {
  const { colors } = useTheme();

  const [step, setStep] = useState('date'); // 'date' | 'works' | 'cart'
  const [draftMonth, setDraftMonth] = useState(currentMonth);
  const [draftDay, setDraftDay] = useState(currentDay);

  const [collapsed, setCollapsed] = useState({});
  const [cart, setCart] = useState({});

  const grid = useMemo(() => buildMonthGrid(year, draftMonth), [year, draftMonth]);

  useEffect(() => {
    if (!visible) return;
    setStep('date');
    setCollapsed({});
    setCart({});
    setDraftMonth(currentMonth);
    setDraftDay(currentDay);
  }, [visible, currentMonth, currentDay]);

  const changeMonth = (delta) => {
    let m = draftMonth + delta;
    if (m < 0) m = 0;
    if (m > 11) m = 11;
    if (m === draftMonth) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setDraftMonth(m);
    const max = daysInMonth(year, m);
    if (draftDay > max) setDraftDay(max);
  };

  const toggleCategory = (catId) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setCollapsed((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const isInCart = (workId) => !!cart[workId];

    const toggleWork = (work) => {
    const full = getWorkById(work.id) ?? work; // с categoryId/categoryTitle
    setCart((prev) => {
        const next = { ...prev };
        if (next[work.id]) delete next[work.id];
        else next[work.id] = { work: full, qty: '1' };
        return next;
    });
    };

  // === Количество ===
  const setQty = (workId, value) => {
    let normalized = value.replace(',', '.').replace(/[^0-9.]/g, '');
    const firstDot = normalized.indexOf('.');
    if (firstDot !== -1) {
      normalized =
        normalized.slice(0, firstDot + 1) +
        normalized.slice(firstDot + 1).replace(/\./g, '');
    }
    setCart((prev) => {
      const item = prev[workId];
      if (!item) return prev;
      return { ...prev, [workId]: { ...item, qty: normalized } };
    });
  };

  const changeQty = (workId, delta) => {
    setCart((prev) => {
      const item = prev[workId];
      if (!item) return prev;
      const current = parseFloat(item.qty) || 0;
      const next = Math.max(1, current + delta);
      return { ...prev, [workId]: { ...item, qty: String(next) } };
    });
  };

  const addQty = (workId, delta) => {
    setCart((prev) => {
      const item = prev[workId];
      if (!item) return prev;
      const current = parseFloat(item.qty) || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [workId]: { ...item, qty: String(next) } };
    });
  };

  const removeFromCart = (workId) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[workId];
      return next;
    });
  };

  // === Корзина ===
  const cartItems = useMemo(
    () =>
      Object.values(cart).map((it) => ({
        work: it.work,
        qtyRaw: it.qty,
        qtyNum: parseFloat(it.qty) || 0,
      })),
    [cart]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((s, it) => s + it.work.price * it.qtyNum, 0),
    [cartItems]
  );

  // === Навигация ===
  const goNext = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (step === 'date') {
      setStep('works');
    } else if (step === 'works') {
      if (cartItems.length === 0) {
        Alert.alert('Корзина пуста', 'Выберите хотя бы одну работу.');
        return;
      }
      setStep('cart');
    }
  };

  const goBack = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (step === 'cart') setStep('works');
    else if (step === 'works') setStep('date');
    else onClose();
  };

  const handleSave = () => {
    if (cartItems.length === 0) return;

    const invalid = cartItems.find((it) => !it.qtyNum || it.qtyNum <= 0);
    if (invalid) {
      Alert.alert(
        'Неверное количество',
        `Укажите количество для «${invalid.work.title}».`
      );
      return;
    }

    const dateIso = `${year}-${String(draftMonth + 1).padStart(2, '0')}-${String(
      draftDay
    ).padStart(2, '0')}`;

    onSave({
      month: draftMonth,
      day: draftDay,
      dateIso,
      items: cartItems.map((it) => ({
        work: it.work,
        qty: it.qtyNum,
        total: it.work.price * it.qtyNum,
      })),
    });
  };

  const canPrevMonth = draftMonth > 0;
  const canNextMonth = draftMonth < 11;

  const stepTitle =
    step === 'date'
      ? `Дата работы · ${year}`
      : step === 'works'
      ? `Работы${cartItems.length ? ` · ${cartItems.length}` : ''}`
      : 'Корзина';

  const nextLabel = step === 'cart' ? 'Сохранить' : 'Далее';
  const nextOnPress = step === 'cart' ? handleSave : goNext;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      presentationStyle="fullScreen"
    >
      <KeyboardAvoidingView
        style={[styles.modalScreen, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <View style={styles.modalCard}>
            {/* Шапка */}
            <View style={styles.modalHeaderRow}>
              <Pressable onPress={goBack} hitSlop={10} style={styles.backBtn}>
                <Ionicons name="chevron-back" size={22} color={colors.text} />
              </Pressable>
              <Text
                style={[
                  styles.modalTitle,
                  { color: colors.text, flex: 1, textAlign: 'center' },
                ]}
              >
                {stepTitle}
              </Text>
              <View style={styles.backBtn} />
            </View>

            {/* Контент */}
            <View style={{ flex: 1 }}>
              {/* === ШАГ 1: календарь === */}
              {step === 'date' && (
                <ScrollView
                  contentContainerStyle={{ paddingBottom: 8 }}
                  showsVerticalScrollIndicator={false}
                >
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
                    <Text style={[styles.calMonthTitle, { color: colors.text }]}>
                      {MONTHS_RU[draftMonth]} {year}
                    </Text>
                    <Pressable
                      onPress={() => changeMonth(1)}
                      disabled={!canNextMonth}
                      hitSlop={10}
                      style={({ pressed }) => [
                        styles.calArrow,
                        { opacity: !canNextMonth ? 0.25 : pressed ? 0.5 : 1 },
                      ]}
                    >
                      <Ionicons
                        name="chevron-forward"
                        size={22}
                        color={colors.text}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.weekRow}>
                    {WEEKDAYS.map((w) => (
                      <View key={w} style={styles.weekCell}>
                        <Text
                          style={[styles.weekText, { color: colors.textSecondary }]}
                        >
                          {w}
                        </Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.grid}>
                    {grid.map((day, idx) => {
                      if (day === null) {
                        return <View key={`empty-${idx}`} style={styles.dayCell} />;
                      }
                      const active = draftDay === day;
                      return (
                        <Pressable
                          key={day}
                          onPress={() => setDraftDay(day)}
                          style={styles.dayCell}
                        >
                          <View
                            style={[
                              styles.dayInner,
                              active && { backgroundColor: colors.tabActive },
                            ]}
                          >
                            <Text
                              style={{
                                color: active ? '#ffffff' : colors.text,
                                fontSize: 15,
                                fontWeight: active ? '700' : '500',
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
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.tabBarBorder,
                      },
                    ]}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={18}
                      color={colors.textSecondary}
                    />
                    <Text style={[styles.selectedDateText, { color: colors.text }]}>
                      {draftDay} {MONTHS_RU[draftMonth].toLowerCase()} {year}
                    </Text>
                  </View>
                </ScrollView>
              )}

              {/* === ШАГ 2: работы по категориям === */}
              {step === 'works' && (
                <ScrollView
                  contentContainerStyle={{ paddingBottom: 8 }}
                  showsVerticalScrollIndicator={false}
                >
                  {WORKS_CATEGORIES.map((cat) => {
                    const isCollapsed = !!collapsed[cat.id];
                    return (
                      <View key={cat.id} style={{ marginTop: 12 }}>
                        <Pressable
                          onPress={() => toggleCategory(cat.id)}
                          style={[
                            styles.categoryHeader,
                            {
                              backgroundColor: colors.card,
                              borderColor: colors.tabBarBorder,
                            },
                          ]}
                        >
                          <Text style={[styles.categoryTitle, { color: colors.text }]}>
                            {cat.title}
                          </Text>
                          <Ionicons
                            name={isCollapsed ? 'chevron-down' : 'chevron-up'}
                            size={18}
                            color={colors.textSecondary}
                          />
                        </Pressable>

                        {!isCollapsed && (
                          <View style={{ gap: 6, marginTop: 6 }}>
                            {cat.works.map((w) => {
                              const active = isInCart(w.id);
                              return (
                                <Pressable
                                  key={w.id}
                                  onPress={() => toggleWork(w)}
                                  style={[
                                    styles.workRow,
                                    {
                                      backgroundColor: active
                                        ? colors.tabActive
                                        : colors.card,
                                      borderColor: active
                                        ? colors.tabActive
                                        : colors.tabBarBorder,
                                    },
                                  ]}
                                >
                                  <View style={{ flex: 1 }}>
                                    <Text
                                      style={{
                                        color: active ? '#ffffff' : colors.text,
                                        fontSize: 14,
                                        fontWeight: '600',
                                      }}
                                    >
                                      {w.title}
                                    </Text>
                                    <Text
                                      style={{
                                        color: active
                                          ? 'rgba(255,255,255,0.85)'
                                          : colors.textSecondary,
                                        fontSize: 12,
                                        marginTop: 2,
                                      }}
                                    >
                                      {formatMoney(w.price)} / {w.unit}
                                    </Text>
                                  </View>
                                  <Ionicons
                                    name={
                                      active ? 'checkmark-circle' : 'add-circle-outline'
                                    }
                                    size={22}
                                    color={active ? '#ffffff' : colors.tabActive}
                                  />
                                </Pressable>
                              );
                            })}
                          </View>
                        )}
                      </View>
                    );
                  })}
                </ScrollView>
              )}

              {/* === ШАГ 3: корзина === */}
              {step === 'cart' && (
                <ScrollView
                  contentContainerStyle={{ paddingBottom: 8 }}
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <View
                    style={[
                      styles.selectedDateBox,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.tabBarBorder,
                      },
                    ]}
                  >
                    <Ionicons
                      name="calendar-outline"
                      size={18}
                      color={colors.textSecondary}
                    />
                    <Text style={[styles.selectedDateText, { color: colors.text }]}>
                      {draftDay} {MONTHS_RU[draftMonth].toLowerCase()} {year}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.modalLabel,
                      { color: colors.textSecondary, marginTop: 16 },
                    ]}
                  >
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
                            {
                              backgroundColor: colors.card,
                              borderColor: colors.tabBarBorder,
                            },
                          ]}
                        >
                          <View style={styles.cartTop}>
                            <View style={{ flex: 1 }}>
                              <Text
                                style={{
                                  color: colors.text,
                                  fontSize: 14,
                                  fontWeight: '600',
                                }}
                              >
                                {work.title}
                              </Text>
                              <Text
                                style={{
                                  color: colors.textSecondary,
                                  fontSize: 12,
                                  marginTop: 2,
                                }}
                              >
                                {formatMoney(work.price)} / {work.unit}
                              </Text>
                            </View>
                            <Pressable
                              onPress={() => removeFromCart(work.id)}
                              hitSlop={6}
                            >
                              <Ionicons
                                name="trash-outline"
                                size={18}
                                color="#ff453a"
                              />
                            </Pressable>
                          </View>

                          <View style={styles.cartControls}>
                            <Pressable
                              onPress={() => changeQty(work.id, -1)}
                              style={[
                                styles.qtyBtn,
                                { borderColor: colors.tabBarBorder },
                              ]}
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
                              style={[
                                styles.qtyBtn,
                                { borderColor: colors.tabBarBorder },
                              ]}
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
                                <Text
                                  style={{
                                    color: colors.text,
                                    fontSize: 12,
                                    fontWeight: '600',
                                  }}
                                >
                                  +{v}
                                </Text>
                              </Pressable>
                            ))}
                          </View>

                          <Text
                            style={{
                              color: colors.textSecondary,
                              fontSize: 12,
                              marginTop: 6,
                            }}
                          >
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
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.tabBarBorder,
                      },
                    ]}
                  >
                    <Text style={{ color: colors.textSecondary }}>Итого</Text>
                    <Text
                      style={{
                        color: colors.text,
                        fontWeight: 'bold',
                        fontSize: 18,
                      }}
                    >
                      {formatMoney(cartTotal)}
                    </Text>
                  </View>
                </ScrollView>
              )}
            </View>

            {/* Кнопки */}
            <View style={styles.modalActions}>
              <Pressable
                onPress={goBack}
                style={({ pressed }) => [
                  styles.modalBtn,
                  { backgroundColor: colors.card, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <Text style={{ color: colors.text, fontWeight: '600' }}>
                  {step === 'date' ? 'Отмена' : 'Назад'}
                </Text>
              </Pressable>
              <Pressable
                onPress={nextOnPress}
                style={({ pressed }) => [
                  styles.modalBtn,
                  { backgroundColor: colors.tabActive, opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <Text style={{ color: '#ffffff', fontWeight: '600' }}>{nextLabel}</Text>
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalScreen: { flex: 1 },
  modalSafe: { flex: 1 },
  modalCard: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },

  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  modalLabel: { fontSize: 13, marginBottom: 6, marginTop: 12 },

  // Календарь
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 8,
  },
  calArrow: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calMonthTitle: { fontSize: 17, fontWeight: '700' },
  weekRow: { flexDirection: 'row', marginBottom: 4 },
  weekCell: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  weekText: { fontSize: 12, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  dayInner: {
    width: '100%',
    height: '100%',
    maxWidth: 40,
    maxHeight: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedDateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  selectedDateText: { marginLeft: 8, fontSize: 14, fontWeight: '600' },

  // Категории
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  categoryTitle: { fontSize: 15, fontWeight: '700' },

  // Работа
  workRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },

  // Корзина
  cartRow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  cartTop: { flexDirection: 'row', alignItems: 'center' },
  cartControls: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
    qtyInput: {
    minWidth: 84,
    height: 36,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginHorizontal: 6,
    textAlign: 'center',
    textAlignVertical: 'center',
    paddingVertical: 0,
    paddingHorizontal: 8,
    fontSize: 15,
    fontWeight: '600',
    includeFontPadding: false,
    },
  qtyUnit: { fontSize: 12, marginRight: 6 },

  presetRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },

  preview: {
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  modalActions: { flexDirection: 'row', marginTop: 12, gap: 8 },
  modalBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});