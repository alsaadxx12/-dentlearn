import React, { createContext, useCallback, useContext, useState } from 'react';

export const Colors = {
  primary: '#00B894',
  primaryDark: '#00A381',
  primaryLight: '#55E6C1',
  secondary: '#FF6B6B',
  secondaryDark: '#EE5A5A',
  accent: '#00CEC9',
  accentLight: '#81ECEC',
  gold: '#FDCB6E',

  background: '#F8F9FA',
  backgroundLight: '#FFFFFF',
  card: '#FFFFFF',
  cardLight: '#F1F3F5',

  text: '#1A1D26',
  textSecondary: '#5A6178',
  textMuted: '#9CA3AF',

  success: '#00B894',
  warning: '#FDCB6E',
  error: '#FF6B6B',

  border: '#E9ECEF',
  overlay: 'rgba(0,0,0,0.5)',

  gradientPrimary: ['#00B894', '#55E6C1'] as [string, string],
  gradientSecondary: ['#FF6B6B', '#FF8E8E'] as [string, string],
  gradientAccent: ['#00CEC9', '#81ECEC'] as [string, string],
  gradientDark: ['#F8F9FA', '#FFFFFF'] as [string, string],
  gradientCard: ['#FFFFFF', '#F1F3F5'] as [string, string],
  gradientGold: ['#FDCB6E', '#F39C12'] as [string, string],
  gradientTeal: ['#00B894', '#00CEC9'] as [string, string],
};

export type ThemeColors = typeof Colors;

const darkColors: ThemeColors = {
  primary: '#00D2A0',
  primaryDark: '#00B894',
  primaryLight: '#55E6C1',
  secondary: '#FF6B6B',
  secondaryDark: '#EE5A5A',
  accent: '#00CEC9',
  accentLight: '#81ECEC',
  gold: '#FDCB6E',

  background: '#0D1117',
  backgroundLight: '#161B22',
  card: '#1C2333',
  cardLight: '#243044',

  text: '#FFFFFF',
  textSecondary: '#B0B8C9',
  textMuted: '#6B7280',

  success: '#00D2A0',
  warning: '#FDCB6E',
  error: '#FF6B6B',

  border: '#2D3748',
  overlay: 'rgba(0,0,0,0.7)',

  gradientPrimary: ['#00D2A0', '#55E6C1'],
  gradientSecondary: ['#FF6B6B', '#FF8E8E'],
  gradientAccent: ['#00CEC9', '#81ECEC'],
  gradientDark: ['#0D1117', '#161B22'],
  gradientCard: ['#1C2333', '#243044'],
  gradientGold: ['#FDCB6E', '#F39C12'],
  gradientTeal: ['#00B894', '#00CEC9'],
};

export const Spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
};

export const FontSize = {
  xs: 10, sm: 12, md: 14, lg: 16, xl: 18, xxl: 22, xxxl: 28, hero: 34,
};

export const BorderRadius = {
  sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, full: 999,
};

export const Shadow = {
  sm: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 3 },
  md: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 8, elevation: 5 },
  lg: { shadowColor: '#00B894', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 8 },
};

interface ThemeContextType {
  isDark: boolean;
  colors: ThemeColors;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  colors: Colors,
  toggleTheme: () => { },
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const toggleTheme = useCallback(() => setIsDark(prev => !prev), []);
  const colors = isDark ? darkColors : Colors;

  return React.createElement(
    ThemeContext.Provider,
    { value: { isDark, colors, toggleTheme } },
    children
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
