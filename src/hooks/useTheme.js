import { useLayoutEffect, useState } from 'react';

const KEY = 'pict-nss-theme'; // also read in public/index.html

const savedTheme = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // storage can be blocked
  }
};

// One theme for the whole site. It starts light and remembers the visitor's choice on this device.
const useTheme = () => {
  const [dark, setDark] = useState(
    () => savedTheme() === 'dark' || document.documentElement.classList.contains('dark')
  );

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const toggle = () => {
    setDark(!dark);
    try {
      localStorage.setItem(KEY, dark ? 'light' : 'dark');
    } catch {
      // The choice then lasts until the page is closed
    }
  };

  return { dark, toggle };
};

export default useTheme;
