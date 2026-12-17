export const colors = {
  light: {
    background: '#ffffff',
    text: '#0B1220',
    textSecondary: '#1E3A5F',
    textOnAccent: '#FFFFFF',
    textMuted: 'rgba(11,18,32,0.65)',

    tabBar: '#ffffff',
    tabBarBorder: '#e5e5e5',
    tabActive: '#2f95dc',

    // Мягкие карточки: почти белые, с лёгкой прозрачностью
    card: '#F8FAFC',
    cardElevated: '#EEF2F7',
    borderStrong: '#c7c7cc',
  },
  dark: {
    background: '#000000',
    text: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textOnAccent: '#FFFFFF',
    textMuted: 'rgba(248,250,252,0.65)',

    tabBar: '#1c1c1e',
    tabBarBorder: '#38383a',
    tabActive: '#4da6ff',

    // Мягкие карточки: почти чёрные, но не «в ноль»
    card: '#161B22',
    cardElevated: '#1F2630',
    borderStrong: '#48484a',
  },
};

export function getColors(scheme) {
  return scheme === 'dark' ? colors.dark : colors.light;
}