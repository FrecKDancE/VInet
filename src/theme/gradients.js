export const GRADIENTS = {
light: ['#67E8F9', '#38BDF8', '#3B82F6'], // светло-циан → голубой → синий
dark:  ['#0C4A6E', '#075985', '#1E3A8A'], // глубокий океан
};

export function getGradient(scheme) {
  return scheme === 'dark' ? GRADIENTS.dark : GRADIENTS.light;
}