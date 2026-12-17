import { View, Switch, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeSwitch() {
  const { isDark, colors, toggleTheme, isLyokhaTheme, toggleLyokhaTheme } = useTheme();

  return (
    <View
      style={[
        styles.toggleWrapper,
        { backgroundColor: colors.cardElevated, borderColor: colors.borderStrong },
      ]}
    >
      <Ionicons
        name={isDark ? 'moon' : 'sunny'}
        size={16}
        color={colors.tabActive}
        style={styles.icon}
      />
      <Switch
        value={isDark}
        onValueChange={toggleTheme}
        trackColor={{ false: '#b0b0b8', true: colors.tabActive }}
        thumbColor="#ffffff"
        ios_backgroundColor="#b0b0b8"
        style={styles.switch}
      />

      <View style={[styles.divider, { backgroundColor: colors.borderStrong }]} />

      <Ionicons
        name="happy-outline"
        size={16}
        color={isLyokhaTheme ? '#ff453a' : colors.textSecondary}
        style={styles.icon}
      />
      <Switch
        value={isLyokhaTheme}
        onValueChange={toggleLyokhaTheme}
        trackColor={{ false: '#b0b0b8', true: '#ff453a' }}
        thumbColor="#ffffff"
        ios_backgroundColor="#b0b0b8"
        style={styles.switch}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  toggleWrapper: {
    flexDirection: 'row', alignItems: 'center',
    marginRight: 16, paddingLeft: 10, paddingRight: 6,
    borderRadius: 999, borderWidth: 1,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12, shadowRadius: 3, elevation: 2,
  },
  icon: { marginRight: 4 },
  switch: {
    ...(Platform.OS === 'ios'
      ? { transform: [{ scaleX: 0.75 }, { scaleY: 0.75 }] }
      : {}),
  },
  divider: { width: 1, height: 20, marginHorizontal: 8 },
});