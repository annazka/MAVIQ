import { useEffect, useState } from 'react';

function usePreference(key, values, fallback) {
  const normalize = value => values.includes(value) ? value : fallback;
  const [value, setValue] = useState(() => {
    try { return normalize(localStorage.getItem(key)); }
    catch { return fallback; }
  });

  useEffect(() => {
    function sync(event) {
      if (event.key === key || event.key === null) setValue(normalize(event.newValue));
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key, values, fallback]);

  function change(next) {
    setValue(next);
    try { localStorage.setItem(key, next); } catch {}
  }

  return [value, change];
}

const languages = ['en', 'id'];
const themes = ['system', 'light', 'dark'];

export function useLanguage() {
  const preference = usePreference('maviq.landing.language', languages, 'en');
  const [language] = preference;
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  return preference;
}

export function useTheme() {
  const preference = usePreference('maviq-theme', themes, 'system');
  const [theme] = preference;
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  return preference;
}
