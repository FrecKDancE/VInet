import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, Pressable, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useTheme } from '../../context/ThemeContext';
import ScreenBackground from '../../components/common/ScreenBackground';
import ChangelogModal from '../../components/settings/ChangelogModal';

export default function SettingsScreen() {
  const { colors, isDark, toggleTheme, isLyokhaTheme, toggleLyokhaTheme } = useTheme();
  const [changelogVisible, setChangelogVisible] = useState(false);

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: 'transparent' }]}
      edges={['left', 'right']}
    >
      <ScreenBackground>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Визуал */}
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
            Визуал
          </Text>

          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.tabBarBorder },
            ]}
          >
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconWrap, { backgroundColor: colors.tabActive + '22' }]}>
                  <Ionicons name="moon-outline" size={18} color={colors.tabActive} />
                </View>
                <View>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>Тёмная тема</Text>
                  <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                    Переключить светлую/тёмную
                  </Text>
                </View>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: '#b0b0b8', true: colors.tabActive }}
                thumbColor="#ffffff"
                ios_backgroundColor="#b0b0b8"
              />
            </View>

            <View style={[styles.divider, { backgroundColor: colors.tabBarBorder }]} />

            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconWrap, { backgroundColor: '#ff453a22' }]}>
                  <Ionicons name="happy-outline" size={18} color="#ff453a" />
                </View>
                <View>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>Тема для Лёхи</Text>
                  <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                    Фоновая картинка на главной
                  </Text>
                </View>
              </View>
              <Switch
                value={isLyokhaTheme}
                onValueChange={toggleLyokhaTheme}
                trackColor={{ false: '#b0b0b8', true: '#ff453a' }}
                thumbColor="#ffffff"
                ios_backgroundColor="#b0b0b8"
              />
            </View>
          </View>

          {/* О приложении */}
          <Text style={[styles.sectionTitle, { color: colors.textSecondary, marginTop: 24 }]}>
            О приложении
          </Text>

          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.tabBarBorder },
            ]}
          >
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <View style={[styles.iconWrap, { backgroundColor: colors.tabActive + '22' }]}>
                  <Ionicons name="information-circle-outline" size={18} color={colors.tabActive} />
                </View>
                <View>
                  <Text style={[styles.rowTitle, { color: colors.text }]}>Версия приложения</Text>
                  <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                    Яркий Интернет
                  </Text>
                </View>
              </View>
              <Text style={[styles.versionText, { color: colors.textSecondary }]}>
                {appVersion}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.tabBarBorder }]} />

            <Pressable
            onPress={() => setChangelogVisible(true)}
            style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
            >
                <View style={styles.rowLeft}>
                    <View style={[styles.iconWrap, { backgroundColor: colors.tabActive + '22' }]}>
                        <Ionicons name="time-outline" size={18} color={colors.tabActive} />
                    </View>
                    <View>
                        <Text style={[styles.rowTitle, { color: colors.text }]}>История обновлений</Text>
                        <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                            Что нового в приложении
                        </Text>
                    </View>
                </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
          
        </ScrollView>
        </ScreenBackground>
        <ChangelogModal
            visible={changelogVisible}
            onClose={() => setChangelogVisible(false)}
        />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { fontSize: 15, fontWeight: '600' },
  rowSub: { fontSize: 12, marginTop: 2 },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 62 },
  versionText: { fontSize: 14, fontWeight: '600' },
});