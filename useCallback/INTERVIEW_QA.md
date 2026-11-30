# useCallback: Interview Questions & Answers

### 1. What is `useCallback`?
A hook that returns the same function reference between renders until its dependencies change. It prevents creating a "new" function on every render where reference identity matters.

### 2. Why are functions recreated on every render?
A component is a function. Each time it runs, the code inside runs again, so every arrow function or function declaration inside it is a new object. Two functions with the same code are not equal (`fnA !== fnB`).

### 3. When does `useCallback` actually improve performance?
Only when something compares the function by reference:
- a child wrapped in `React.memo`,
- a dependency array of `useEffect`, `useMemo` or another `useCallback`,
- a custom hook whose consumers might use the function as a dependency.

### 4. Will `useCallback` alone stop a child from re-rendering?
No. A child re-renders whenever its parent re-renders, unless the child is wrapped in `React.memo` (or is passed as `children`). `useCallback` keeps the prop stable; `React.memo` uses that to skip the render.

### 5. Difference between `useCallback` and `useMemo`?
`useCallback(fn, deps)` caches `fn`. `useMemo(() => value, deps)` caches the value returned. `useCallback(fn, deps)` is equivalent to `useMemo(() => fn, deps)`.

### 6. Why is the dependency array important?
The cached function captures values from the render it was created in. If a value it uses changes but isn't listed, the function keeps using the old value (stale closure).

### 7. How can you avoid adding state to `useCallback` dependencies?
Use functional updates: `setCount(c => c + 1)` instead of `setCount(count + 1)`. Then the function doesn't read `count` and can have `[]` deps.

### 8. Is wrapping every function in `useCallback` a good practice?
No. It adds complexity and a small cost (storing the function, comparing deps) with no benefit unless the reference is compared somewhere. Use it deliberately.

### 9. What's wrong here?
```jsx
const handleClick = useCallback((id) => remove(id), []);
<Item onClick={() => handleClick(item.id)} />
```
The inline arrow creates a new function every render, so the memoised `Item` still re-renders. Pass `handleClick` and let `Item` call it with its own id.

### 10. How do `useCallback` and `useEffect` work together?
If an effect calls a function defined in the component, the function must be a dependency. Without `useCallback`, it's new each render, so the effect runs every render. With `useCallback`, the effect runs only when the function's own dependencies change. Often simpler: define the function inside the effect.

### 11. Is `setState` safe to use inside `useCallback` without listing it?
Yes. State setters and `dispatch` are stable, so you don't need them in the dependency array.

### 12. How does the React Compiler change this?
The compiler automatically memoises functions and values where needed, so manual `useCallback` is mostly unnecessary in projects that use it. Interviewers still expect you to understand why it exists.

### 13. What is `useEffectEvent` and how does it differ from `useCallback`?
`useEffectEvent` (React 19.2) creates a function that always reads the latest props/state but is **not** a dependency of effects. `useCallback` changes when its deps change. Use `useEffectEvent` for logic called from an effect that shouldn't re-trigger the effect.

### 14. Write a debounced callback hook.
```jsx
function useDebouncedCallback(fn, delay) {
  const fnRef = useRef(fn);
  useEffect(() => { fnRef.current = fn; });

  const timer = useRef();
  return useCallback((...args) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => fnRef.current(...args), delay);
  }, [delay]);
}
```

### 15. Can a memoised function become a performance problem?
Rarely, but yes: it keeps old closures in memory, and dependency comparisons cost something. The bigger problem is readability and stale-closure bugs from wrong dependencies.
