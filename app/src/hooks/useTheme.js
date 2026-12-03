import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'ddc_theme';

function detectarTemaInicial() {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado === 'dark') return true;
    if (guardado === 'light') return false;
  } catch {
    // localStorage no disponible
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
}

/**
 * Maneja el tema claro/oscuro respetando la preferencia guardada
 * o `prefers-color-scheme` del sistema operativo.
 */
export function useTheme() {
  const [isDark, setIsDark] = useState(detectarTemaInicial);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, [isDark]);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  return { isDark, toggleTheme };
}
