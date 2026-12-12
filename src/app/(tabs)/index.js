import { View, Text, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';

export default function HomeScreen() {
  const { colors, isLyokhaTheme } = useTheme();

  // Убедитесь, что файл lyokha-bg.jpg (или png) лежит в папке assets
  const backgroundImage = isLyokhaTheme 
    ? require('../../../assets/lyokha-bg.png') 
    : null;

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['left', 'right']}
    >
      {/* ФОНОВОЕ ИЗОБРАЖЕНИЕ */}
{isLyokhaTheme && backgroundImage && (
  <Image 
    source={backgroundImage} 
    style={{ width: '100%', height: '100%' }} // Занимает ровно 100% ширины и высоты
    resizeMode="cover" // Теперь cover не будет сильно обрезать, так как пропорции совпадают с экраном
  />
)}
      
      {/* КОНТЕНТ ПОВЕРХ КАРТИНКИ */}
      <View style={styles.content}>
        <Text style={[
          styles.title, 
          { 
            color: isLyokhaTheme ? '#ffffff' : colors.text,
            // Тень для читаемости текста на фоне
            textShadowColor: isLyokhaTheme ? 'rgba(0,0,0,0.75)' : 'transparent',
            textShadowOffset: { width: 1, height: 1 },
            textShadowRadius: 4,
          }
        ]}>
          Яркий Интернет
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});