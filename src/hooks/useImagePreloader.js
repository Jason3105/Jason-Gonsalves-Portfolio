import { useState, useEffect } from 'react';

/**
 * Preloads an array of image URLs by creating hidden Image objects.
 * Returns `true` only when all images have finished loading (or errored).
 * Includes a safety timeout to avoid blocking the UI forever on slow networks.
 */
export default function useImagePreloader(imageSources = [], timeoutMs = 15000) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (imageSources.length === 0) {
      setReady(true);
      return;
    }

    let settled = false;

    const markReady = () => {
      if (!settled) {
        settled = true;
        setReady(true);
      }
    };

    // Safety timeout — don't block the UI forever if an image is very slow
    const timer = setTimeout(markReady, timeoutMs);

    let loaded = 0;
    const total = imageSources.length;

    imageSources.forEach((src) => {
      const img = new Image();
      img.onload = img.onerror = () => {
        loaded++;
        if (loaded >= total) {
          markReady();
        }
      };
      img.src = src;
    });

    return () => {
      clearTimeout(timer);
    };
  }, []); // Run once on mount — sources are static

  return ready;
}
