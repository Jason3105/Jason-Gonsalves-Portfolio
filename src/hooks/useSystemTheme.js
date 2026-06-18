import { useEffect } from 'react';

/**
 * Automatically syncs the app theme with the browser's
 * prefers-color-scheme preference. No manual toggle needed.
 */
export default function useSystemTheme() {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = (e) => {
      document.documentElement.classList.toggle('dark', e.matches);
    };

    // Apply immediately on mount
    apply(mq);

    // Listen for system preference changes
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);
}
