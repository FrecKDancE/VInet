import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getColors } from '../theme/colors';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [theme, setTheme] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('theme')
      .then((saved) => {
        if (saved) setTheme(saved);
      })
      .finally(() => {
        setReady(true);
      });
  }, []);

  const colorScheme = theme ?? systemScheme ?? 'light';
  const isDark = colorScheme === 'dark';
  const colors = getColors(colorScheme);

  const toggleTheme = async () => {
    setTheme((prev) => {
      const current = prev ?? systemScheme ?? 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      AsyncStorage.setItem('theme', next);
      return next;
    });
  };

  if (!ready) return null;

  return (
    <ThemeContext.Provider value={{ colorScheme, isDark, colors, toggleTheme, theme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}