# useMemo: Interview Questions & Answers

### 1. What is `useMemo`?
A hook that caches the result of a calculation between renders. It only recalculates when one of its dependencies changes.

### 2. What are the main use cases?
1. Skipping an expensive calculation (filtering/sorting big lists, heavy maths).
2. Keeping an object or array reference stable so `React.memo` children or effect dependencies don't see a "new" value every render.

### 3. Difference between `useMemo` and `useCallback`?
`useMemo` caches the **result** of calling a function. `useCallback` caches the **function itself**. `useCallback(fn, deps)` equals `useMemo(() => fn, deps)`.

### 4. Difference between `useMemo` and `React.memo`?
`useMemo` is a hook that caches a value inside a component. `React.memo` is a higher-order component that skips re-rendering a whole component when its props haven't changed. They're often used together: `useMemo` keeps props stable so `React.memo` works.

### 5. Should you wrap every calculation in `useMemo`?
No. Memoisation has a cost: storing values, comparing dependencies, more complex code. For cheap calculations it can be slower. Use it when you measure a real cost (≈1ms+) or need reference stability.

### 6. How do you decide if a calculation is expensive?
Measure with `console.time` / `performance.now()` or the React Profiler, ideally with CPU throttling enabled. Don't guess.

### 7. Is `useMemo` a semantic guarantee?
No. It's a performance optimisation. React may discard cached values (e.g. in development, or in future features like offscreen rendering). Your code must still work correctly if the function re-runs.

### 8. What happens if you forget a dependency?
The cached value won't update when that dependency changes, so you'll show stale data. The `exhaustive-deps` ESLint rule catches this.

### 9. Why doesn't `React.memo` work here?
```jsx
const Child = memo(({ style }) => ...);
function Parent() {
  return <Child style={{ color: 'red' }} />;
}
```
`{ color: 'red' }` is a new object each render, so `memo` always sees a changed prop. Fix: `useMemo` or move the object outside the component.

### 10. Can you put side effects in `useMemo`?
No. The function must be pure. React may call it during render at any time (and twice in Strict Mode). Side effects go in `useEffect` or event handlers.

### 11. What is the React Compiler and how does it affect `useMemo`?
A build-time tool that automatically adds memoisation to components and hooks. With it, manual `useMemo`/`useCallback` is mostly unnecessary. Without it (most existing codebases), you still memoise manually where it matters.

### 12. Can `useMemo` cause bugs?
Yes: stale values from missing dependencies, and false confidence when someone depends on it for correctness (e.g. expecting an object identity to never change). It also uses memory for every cached value.

### 13. Memoise a derived list.
```jsx
const visible = useMemo(
  () => products
    .filter(p => p.category === category)
    .sort((a, b) => a.price - b.price),
  [products, category]
);
```

### 14. Are there alternatives to `useMemo` for performance?
- Move state down so fewer components re-render.
- Pass components as `children` so they're not re-created.
- Move constants outside the component.
- Use `useDeferredValue` / `useTransition` for slow rendering.
- Virtualise long lists (react-window, TanStack Virtual).

### 15. Does `useMemo` run during render or after?
During render, synchronously. Unlike `useEffect`, the value is available immediately for the JSX.
