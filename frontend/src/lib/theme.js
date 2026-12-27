import { useCallback, useEffect, useState } from 'react';

const PAPER = { light: '#f7f8fa', dark: '#0e1422' };
const system = window.matchMedia('(prefers-color-scheme: dark)');

const savedTheme = () => {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null; // storage blocked
  }
};

// Follows the device until the visitor picks a theme. index.html sets the first one before the page is drawn.
export function useTheme() {
  const [theme, setTheme] = useState(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.querySelector('meta[name="theme-color"]').content = PAPER[theme];
  }, [theme]);

  useEffect(() => {
    const follow = e => {
      if (!savedTheme()) setTheme(e.matches ? 'dark' : 'light');
    };
    system.addEventListener('change', follow);
    return () => system.removeEventListener('change', follow);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', next);
    } catch {
      // still changes for this visit
    }
    setTheme(next);
  }, [theme]);

  return [theme, toggleTheme];
}
