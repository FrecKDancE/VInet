import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useServerStatus } from '../../hooks/useServerStatus';
import ServerStatus from '../../components/common/ServerStatus';
import HeaderTitle from '../../components/common/HeaderTitle';

export default function TabLayout() {
  const { colors } = useTheme();
  const { status, latency, refresh } = useServerStatus();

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
        headerTitleAlign: 'left',
        headerRight: () => (
          <ServerStatus status={status} latency={latency} onRefresh={refresh} compact />
        ),
        tabBarButton: (props) => <Pressable {...props} android_ripple={null} />,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Главная',
          headerTitle: () => <HeaderTitle title="Главная" />,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="works"
        options={{
          title: 'Работы',
          headerTitle: () => <HeaderTitle title="Работы" />,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="briefcase-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Настройки',
          headerTitle: () => <HeaderTitle title="Настройки" />,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}