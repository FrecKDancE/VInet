import { View, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { getGradient } from '../../theme/gradients';

export default function ScreenBackground({ children, style, useLyokhaImage = false }) {
  const { colorScheme, isLyokhaTheme, colors } = useTheme();
  const gradient = getGradient(colorScheme);

  const backgroundImage =
    useLyokhaImage && isLyokhaTheme
      ? require('../../../assets/lyokha-bg.png')
      : null;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }, style]}>
      {backgroundImage ? (
        <Image source={backgroundImage} style={styles.bg} resizeMode="cover" />
      ) : (
        <LinearGradient
          colors={gradient}
          style={styles.bg}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      )}
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  content: { flex: 1 },
});