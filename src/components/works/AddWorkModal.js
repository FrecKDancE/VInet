import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, Modal,
  KeyboardAvoidingView, Platform, Alert, LayoutAnimation,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../hooks/useCart';
import CalendarStep from './CalendarStep';
import WorksStep from './WorksStep';
import CartStep from './CartStep';
import ScreenBackground from '../common/ScreenBackground';

export default function AddWorkModal({
  visible, year, currentMonth, currentDay, onClose, onSave,
}) {
  const { colors } = useTheme();
  const [step, setStep] = useState('date');
  const [draftMonth, setDraftMonth] = useState(currentMonth);
  const [draftDay, setDraftDay] = useState(currentDay);
  const [collapsed, setCollapsed] = useState({});
  const cart = useCart();

  useEffect(() => {
    if (!visible) return;
    setStep('date');
    setCollapsed({});
    cart.reset();
    setDraftMonth(currentMonth);
    setDraftDay(currentDay);
  }, [visible, currentMonth, currentDay]);

  const toggleCategory = (catId) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setCollapsed((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const goNext = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (step === 'date') {
      setStep('works');
    } else if (step === 'works') {
      if (cart.cartItems.length === 0) {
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
    if (cart.cartItems.length === 0) return;

    const invalid = cart.cartItems.find((it) => !it.qtyNum || it.qtyNum <= 0);
    if (invalid) {
      Alert.alert('Неверное количество', `Укажите количество для «${invalid.work.title}».`);
      return;
    }

    const dateIso = `${year}-${String(draftMonth + 1).padStart(2, '0')}-${String(
      draftDay
    ).padStart(2, '0')}`;

    onSave({
      month: draftMonth,
      day: draftDay,
      dateIso,
      items: cart.cartItems.map((it) => ({
        work: it.work,
        qty: it.qtyNum,
        total: it.work.price * it.qtyNum,
      })),
    });
  };

  const stepTitle =
    step === 'date'
      ? `Дата работы · ${year}`
      : step === 'works'
      ? `Работы${cart.cartItems.length ? ` · ${cart.cartItems.length}` : ''}`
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
        style={styles.modalScreen}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <ScreenBackground>
            <View style={styles.modalCard}>
              <View style={styles.modalHeaderRow}>
                <Pressable onPress={goBack} hitSlop={10} style={styles.backBtn}>
                  <Ionicons name="chevron-back" size={22} color={colors.text} />
                </Pressable>
                <Text style={[styles.modalTitle, { color: colors.text, flex: 1, textAlign: 'center' }]}>
                  {stepTitle}
                </Text>
                <View style={styles.backBtn} />
              </View>

              <View style={{ flex: 1 }}>
                {step === 'date' && (
                  <CalendarStep
                    year={year}
                    draftMonth={draftMonth}
                    draftDay={draftDay}
                    onChangeMonth={setDraftMonth}
                    onSelectDay={setDraftDay}
                  />
                )}

                {step === 'works' && (
                  <WorksStep
                    collapsed={collapsed}
                    toggleCategory={toggleCategory}
                    isInCart={cart.isInCart}
                    toggleWork={cart.toggleWork}
                  />
                )}

                {step === 'cart' && (
                  <CartStep
                    year={year}
                    draftMonth={draftMonth}
                    draftDay={draftDay}
                    cartItems={cart.cartItems}
                    cartTotal={cart.cartTotal}
                    setQty={cart.setQty}
                    changeQty={cart.changeQty}
                    addQty={cart.addQty}
                    removeFromCart={cart.removeFromCart}
                  />
                )}
              </View>

              <View style={styles.modalActions}>
                <Pressable
                  onPress={goBack}
                  style={({ pressed }) => [
                    styles.modalBtn,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.borderStrong,
                      borderWidth: 1,
                      opacity: pressed ? 0.8 : 1,
                    },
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
                    { backgroundColor: colors.brand, opacity: pressed ? 0.85 : 1 },
                  ]}
                >
                  <Text style={{ color: '#ffffff', fontWeight: '600' }}>{nextLabel}</Text>
                </Pressable>
              </View>
            </View>
          </ScreenBackground>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalScreen: { flex: 1 },
  modalSafe: { flex: 1 },
  modalCard: { flex: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },
  modalHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  backBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { fontSize: 18, fontWeight: 'bold' },
  modalActions: { flexDirection: 'row', marginTop: 12, gap: 8 },
  modalBtn: {
    flex: 1, height: 48, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
});