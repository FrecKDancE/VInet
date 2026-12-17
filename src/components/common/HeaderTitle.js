import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

export default function HeaderTitle({ title }) {
  const { colors, isLyokhaTheme } = useTheme();

  return (
    <View style={styles.wrap}>
      <Text
        style={[
          styles.title,
          { color: isLyokhaTheme ? '#ffffff' : colors.text },
        ]}
        numberOfLines={1}
      >
        {title}
      </Text>
      <LinearGradient
        colors={['#F97316', '#EF4444']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.stripe}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  stripe: {
    marginTop: 3,
    width: '100%',
    height: 3,
    borderRadius: 2,
  },
});