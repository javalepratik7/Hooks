import { useEffect, useRef, useState } from 'react';

// Tells you when an element scrolls into view.
// Typical use: infinite scroll, lazy-loading images, "seen" analytics.
export function useIntersectionObserver({ threshold = 0, rootMargin = '0px' } = {}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), {
      threshold,
      rootMargin,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return [ref, isVisible];
}
