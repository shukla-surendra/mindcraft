import { useColorScheme } from 'react-native';

const light = { bg: '#ffffff', ink: '#14161f', mut: '#596075', soft: '#eef1ff', line: '#dde2f0', card: '#ffffff', band: '#1f3bd6', bar: '#1f3bd6', acc: '#e8401f', onBand: '#ffffff' };
const dark = { bg: '#0d1020', ink: '#eef0f8', mut: '#a3a9bd', soft: '#171c36', line: '#2a3050', card: '#121630', band: '#1a2c9e', bar: '#6f86ff', acc: '#ff5c3d', onBand: '#ffffff' };

export type Theme = typeof light;
export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

export const serif = 'Fraunces_600SemiBold';
