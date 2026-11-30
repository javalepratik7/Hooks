# useDeferredValue: Interview Questions & Answers

### 1. What is `useDeferredValue`?
A React 18 hook that returns a deferred (lagging) copy of a value. React renders urgent updates with the old value first, then renders the new value in the background at lower priority.

### 2. When do you use it?
When a value drives an expensive render and you want the rest of the UI (usually an input) to stay responsive: search results, charts driven by sliders, big filtered tables.

### 3. Why must the slow component be wrapped in `React.memo`?
During the urgent render, the deferred value hasn't changed yet. React can only skip the slow component if it's memoised and its props are the same. Without `memo`, it re-renders with the old value anyway and the input still lags.

### 4. How do you know the deferred value is behind?
Compare: `const isStale = value !== deferredValue`. Use it to dim content or show a small indicator.

### 5. Difference between `useDeferredValue` and `useTransition`?
`useTransition` marks a **state update** as non-urgent and returns `isPending`. `useDeferredValue` defers a **value**, useful when you don't control the setter (e.g. a prop). Same mechanism underneath.

### 6. How is it different from debouncing?
Debounce always waits a fixed time and can't be interrupted. `useDeferredValue` starts immediately at lower priority, adapts to the device's speed and is interruptible. Debounce is still better for limiting API calls.

### 7. What happens with Suspense?
If the deferred render suspends, React keeps the old UI visible instead of showing the fallback. Users see previous results (dimmed) rather than a spinner on every keystroke.

### 8. What is the second argument in React 19?
`initialValue`. On the first render the hook returns it, then re-renders in the background with the real value. Good for showing a quick placeholder on mount.

### 9. What's a common mistake?
- Not memoising the slow child.
- Passing a new object each render (`useDeferredValue({ a, b })`), so the value always looks different.
- Expecting it to reduce network requests.

### 10. Does it make the slow component faster?
No. It just lets React render urgent updates first and interrupt the slow render when new input arrives. The app feels faster.

### 11. Can you defer an object?
Yes, if its reference is stable (e.g. from state or `useMemo`). A new object each render defeats the purpose.

### 12. Real-world example?
A product list page: the search input updates instantly, while the grid of 1,000 product cards renders with the deferred query, dimmed while stale.

### 13. Does `useDeferredValue` cause extra renders?
Yes: one urgent render with the old value and one background render with the new value. That's by design. The background render is cheap to throw away if interrupted.
