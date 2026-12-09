export const colors = {
  light: {
    background: '#ffffff',
    text: '#000000',
    textSecondary: '#8E8E93',
    tabBar: '#ffffff',
    tabBarBorder: '#e5e5e5',
    tabActive: '#2f95dc',
    card: '#f2f2f7',
    cardElevated: '#e9e9ee',      // чуть темнее карточки — для капсулы
    borderStrong: '#c7c7cc',      // заметная рамка
  },
  dark: {
    background: '#000000',
    text: '#ffffff',
    textSecondary: '#8e8e93',
    tabBar: '#1c1c1e',
    tabBarBorder: '#38383a',
    tabActive: '#4da6ff',
    card: '#1c1c1e',
    cardElevated: '#2c2c2e',      // заметно светлее шапки
    borderStrong: '#48484a',      // заметная рамка
  },
};

export function getColors(scheme) {
  return scheme === 'dark' ? colors.dark : colors.light;
}