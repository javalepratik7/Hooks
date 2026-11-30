# useSyncExternalStore: Interview Questions & Answers

### 1. What is `useSyncExternalStore`?
A React 18 hook for reading and subscribing to data stored outside React (browser APIs, global stores, third-party libraries). It keeps the UI consistent with the store, even with concurrent rendering.

### 2. What are its arguments?
1. `subscribe(callback)`: registers a listener and returns an unsubscribe function.
2. `getSnapshot()`: returns the current value.
3. `getServerSnapshot()`: returns the value for SSR and hydration (optional).

### 3. What is "tearing"?
When different parts of the UI show different versions of the same data in a single render. With concurrent rendering, React can pause mid-render; if an external store changes during the pause, components rendered before and after see different values. `useSyncExternalStore` prevents this by forcing a synchronous, consistent read.

### 4. Why not just use `useState` + `useEffect` to subscribe?
- It can tear under concurrent rendering.
- Updates between the first render and the effect's subscription can be missed.
- It's more code and harder to handle SSR correctly.

### 5. Why must `getSnapshot` return a stable value?
React calls it often and compares results with `Object.is`. A new object every call looks like a change every time, causing infinite re-renders (React warns "The result of getSnapshot should be cached"). Return primitives or cached/immutable objects.

### 6. Why should `subscribe` be defined outside the component?
If it's a new function each render, React will unsubscribe and resubscribe on every render. Define it at module level, or memoise it with `useCallback` if it depends on props.

### 7. What's `getServerSnapshot` for?
During server rendering there's no `window` or browser API. It provides a value for the server and for the first client render during hydration, so both match and there's no hydration error.

### 8. Which libraries use it?
React-Redux (`useSelector`), Zustand, Jotai, Valtio, TanStack Query, and many others use it (or its shim) internally.

### 9. How does it compare to Context for global state?
Context re-renders every consumer when the value changes. With `useSyncExternalStore` and a selector, components re-render only when their selected slice changes, which scales better for frequently updating global state.

### 10. Write a `useMediaQuery` hook.
```jsx
function useMediaQuery(query) {
  const subscribe = useCallback(cb => {
    const mql = window.matchMedia(query);
    mql.addEventListener('change', cb);
    return () => mql.removeEventListener('change', cb);
  }, [query]);

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}
```

### 11. Are updates from external stores treated as transitions?
No. Updates triggered by an external store are always **synchronous** (that's the "Sync" in the name). They can't be marked as non-urgent with `startTransition`. If the store changes during a transition, React may show a Suspense fallback.

### 12. Do you use it often in application code?
Usually indirectly, through libraries. Directly, it's useful for browser APIs (online status, media queries, visibility) or a small custom store.

### 13. What's `useSyncExternalStoreWithSelector`?
A helper from the `use-sync-external-store` package that adds selector support with a custom equality function, so selectors that return new objects don't cause unnecessary renders. React-Redux uses it.
