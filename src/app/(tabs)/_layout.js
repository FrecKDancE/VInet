import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, View, Switch, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

function ThemeSwitch() {
  const { 
    isDark, 
    colors, 
    toggleTheme, 
    isLyokhaTheme, 
    toggleLyokhaTheme 
  } = useTheme();

  return (
    <View
      style={[
        styles.toggleWrapper,
        {
          backgroundColor: colors.cardElevated,
          borderColor: colors.borderStrong,
        },
      ]}
    >
      {/* --- Стандартная тема --- */}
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

      {/* --- Разделитель --- */}
      <View style={[styles.divider, { backgroundColor: colors.borderStrong }]} />

      {/* --- Тема для Лёхи --- */}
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

export default function TabLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
        },
        headerStyle: { backgroundColor: colors.tabBar },
        headerTintColor: colors.text,
        tabBarButton: (props) => <Pressable {...props} android_ripple={null} />,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Главная',
          headerShown: true,
          headerRight: () => <ThemeSwitch />,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="works"
        options={{
          title: 'Работы',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="briefcase-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  toggleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    paddingLeft: 10,
    paddingRight: 6, // Чуть больше справа, так как добавили второй Switch
    borderRadius: 999,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  icon: {
    marginRight: 4,
  },
  switch: {
    ...(Platform.OS === 'ios'
      ? { transform: [{ scaleX: 0.75 }, { scaleY: 0.75 }] } // Уменьшили масштаб, чтобы два Switch поместились
      : {}),
  },
  divider: {
    width: 1,
    height: 20,
    marginHorizontal: 8,
  },
});