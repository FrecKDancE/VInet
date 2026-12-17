import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

export default function GlassCard({ children, style, strong = false }) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: strong ? colors.glassStrong : colors.card,
          borderColor: colors.tabBarBorder,
          shadowColor: '#000',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
});