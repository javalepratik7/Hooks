import { useCallback, useEffect, useState } from 'react';

// Fetches JSON from `url` and tracks loading, error and data.
// Aborts the old request when the url changes or the component unmounts.
export function useFetch(url, options) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    fetch(url, { ...options, signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return; // ignore cancelled requests
        setError(err);
        setLoading(false);
      });

    return () => controller.abort();
    // `options` is intentionally left out: pass a stable object if you need it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, reloadKey]);

  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  return { data, error, loading, refetch };
}
