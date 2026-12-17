import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { useServerStatus } from '../../hooks/useServerStatus';
import ServerStatus from '../../components/home/ServerStatus';
import ScreenBackground from '../../components/common/ScreenBackground';

export default function HomeScreen() {
  const { colors, isLyokhaTheme } = useTheme();
  const { status, latency, refresh } = useServerStatus();

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: 'transparent' }]}
      edges={['left', 'right']}
    >
      <ScreenBackground useLyokhaImage>
        <View style={styles.topBar}>
          <View style={styles.statusWrapper}>
            <ServerStatus status={status} latency={latency} onRefresh={refresh} />
          </View>
        </View>

        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              {
                color: isLyokhaTheme ? '#ffffff' : colors.text,
                textShadowColor: isLyokhaTheme ? 'rgba(0,0,0,0.75)' : 'transparent',
                textShadowOffset: { width: 1, height: 1 },
                textShadowRadius: 4,
              },
            ]}
          >
            Яркий Интернет
          </Text>
        </View>
      </ScreenBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  statusWrapper: { alignSelf: 'flex-end' },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: { fontSize: 24, fontWeight: 'bold' },
});