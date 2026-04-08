import { useState, useEffect } from 'react';

export function useTheme() {
  const [theme] = useState('dark');

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light');
    root.classList.add('dark');
  }, []);

  const toggleTheme = () => {
    console.log('Theme is locked to Dark Mode');
  };

  return { theme, setTheme: () => {}, toggleTheme };
}
