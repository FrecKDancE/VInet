export const colors = {
  light: {
    background: '#ffffff',
    text: '#0B1220',
    textSecondary: '#1E3A5F',
    textOnAccent: '#FFFFFF',
    textMuted: 'rgba(11,18,32,0.65)',

    tabBar: '#ffffff',
    tabBarBorder: '#d1d5db',
    tabActive: '#2f95dc',

    brand: '#E11D48',
    brandSoft: 'rgba(225,29,72,0.12)',
    brandBorder: 'rgba(225,29,72,0.35)',

    card: 'rgba(255,255,255,0.90)',
    cardElevated: 'rgba(242,242,247,0.92)',
    borderStrong: '#1E3A5F',
  },
  dark: {
    background: '#000000',
    text: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textOnAccent: '#FFFFFF',
    textMuted: 'rgba(248,250,252,0.65)',

    tabBar: '#1c1c1e',
    tabBarBorder: '#4B5563',
    tabActive: '#4da6ff',

    brand: '#FB7185',
    brandSoft: 'rgba(251,113,133,0.18)',
    brandBorder: 'rgba(251,113,133,0.4)',

    card: 'rgba(28,28,30,0.88)',
    cardElevated: 'rgba(44,44,46,0.92)',
    borderStrong: '#94A3B8',
  },
};

export function getColors(scheme) {
  return scheme === 'dark' ? colors.dark : colors.light;
}