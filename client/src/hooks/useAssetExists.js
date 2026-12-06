import { useEffect, useState } from 'react';

const cache = new Map(); // url -> Promise<boolean>

// Vite's dev server (and SPA hosts) answer 200 + index.html for missing files,
// so we also reject text/html responses to detect "model missing" reliably.
export function assetExists(url) {
  if (!cache.has(url)) {
    cache.set(
      url,
      fetch(url, { method: 'HEAD' })
        .then((r) => r.ok && !(r.headers.get('content-type') || '').includes('text/html'))
        .catch(() => false),
    );
  }
  return cache.get(url);
}

export function useAssetExists(url) {
  const [exists, setExists] = useState(null); // null = checking
  useEffect(() => {
    let live = true;
    setExists(null);
    assetExists(url).then((ok) => live && setExists(ok));
    return () => { live = false; };
  }, [url]);
  return exists;
}
