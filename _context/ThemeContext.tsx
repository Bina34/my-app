// app/_context/ThemeContext.tsx

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import * as SystemUI from 'expo-system-ui';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark' | 'system';

export const themes = {
  light: {
    background: '#f5f5f5',
    surface: '#ffffff',
    primary: '#1e88e5',
    text: '#333333',
    textSecondary: '#666666',
    border: '#e0e0e0',
    error: '#d32f2f',
    success: '#4caf50',
    warning: '#ff9800',
    card: '#ffffff',
    input: '#f5f5f5',
  },
  dark: {
    background: '#121212',
    surface: '#1e1e1e',
    primary: '#64b5f6',
    text: '#ffffff',
    textSecondary: '#b0b0b0',
    border: '#333333',
    error: '#ef5350',
    success: '#66bb6a',
    warning: '#ffa726',
    card: '#1e1e1e',
    input: '#2d2d2d',
  },
};

type ThemeContextType = {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  theme: typeof themes.light;
  isDark: boolean;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');

  const isDark =
    themeMode === 'dark' ||
    (themeMode === 'system' && systemColorScheme === 'dark');

  const theme = isDark ? themes.dark : themes.light;

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(theme.background);
  }, [theme]);

  // ✅ Загрузка темы
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('theme_mode');
        if (savedTheme) {
          setThemeModeState(savedTheme as ThemeMode);
        }
      } catch (e) {
        console.error('Ошибка загрузки темы:', e);
      }
    };

    loadTheme();
  }, []);

  // ✅ Сохранение темы
  const handleSetThemeMode = async (mode: ThemeMode) => {
    setThemeModeState(mode);
    try {
      await AsyncStorage.setItem('theme_mode', mode);
    } catch (e) {
      console.error('Ошибка сохранения темы:', e);
    }
  };

  return (
    <ThemeContext.Provider
      value={{ themeMode, setThemeMode: handleSetThemeMode, theme, isDark }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};