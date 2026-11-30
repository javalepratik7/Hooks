# useEffect: Interview Questions & Answers

### 1. What is `useEffect` used for?
To synchronise a component with something outside React: fetching data, subscriptions, timers, event listeners, DOM APIs, `localStorage`, analytics. It runs after the component renders and the browser paints.

### 2. Explain the dependency array options.
- No array: runs after every render.
- `[]`: runs once after the first render; cleanup runs on unmount.
- `[a, b]`: runs after the first render and whenever `a` or `b` changes (compared with `Object.is`).

### 3. What is the cleanup function and when does it run?
The function returned from the effect. It runs before the effect re-runs (with the old values) and when the component unmounts. Use it to clear timers, remove listeners, unsubscribe and abort requests.

### 4. How do you replicate class lifecycle methods?
| Class | Hooks |
|---|---|
| `componentDidMount` | `useEffect(fn, [])` |
| `componentDidUpdate` | `useEffect(fn, [deps])` |
| `componentWillUnmount` | cleanup returned from `useEffect(fn, [])` |

Note: hooks are about **synchronising**, not lifecycle. It's better to think "keep X in sync with Y".

### 5. Why can't the effect callback be `async`?
An `async` function always returns a Promise. React expects the effect to return either nothing or a cleanup function. Define an async function inside and call it.

### 6. Why does my effect run twice in development?
React 18+ Strict Mode mounts, unmounts and re-mounts components in development to check that effects clean up properly. It doesn't happen in production. The fix is a proper cleanup, not removing Strict Mode.

### 7. What is a race condition in data fetching and how do you prevent it?
If `id` changes quickly from 1 to 2, the response for 1 might arrive after 2 and overwrite it. Prevent it with an `AbortController` in cleanup, or an `ignore` flag:

```jsx
useEffect(() => {
  let ignore = false;
  fetchUser(id).then(u => { if (!ignore) setUser(u); });
  return () => { ignore = true; };
}, [id]);
```

### 8. What is a stale closure in `useEffect`?
The effect captures variables from the render it was created in. If you leave a variable out of the dependencies, the effect keeps reading an old value. Fixes: add it to the dependencies, use a functional state update, or use a ref (or `useEffectEvent` in React 19.2+).

### 9. Why does this cause an infinite loop?
```jsx
useEffect(() => {
  setCount(count + 1);
}, [count]);
```
The effect updates `count`, which re-renders, changes `count`, and runs the effect again, forever. Also common: objects or functions created during render as dependencies, because they are new every render.

### 10. How do you handle an object or function dependency that changes every render?
- Move it **inside** the effect if only the effect uses it.
- Move it **outside** the component if it doesn't depend on props or state.
- Memoise it with `useMemo` / `useCallback`.
- Depend on primitive fields (`user.id`) rather than the whole object.

### 11. Difference between `useEffect` and `useLayoutEffect`?
`useEffect` runs after the browser paints and doesn't block. `useLayoutEffect` runs after the DOM update but before paint, and blocks it. Use `useLayoutEffect` only to measure layout or avoid visual flicker.

### 12. Order of execution: render, cleanup and effect?
On an update: React renders → updates the DOM → browser paints → runs **old cleanup** → runs **new effect**. Effects run child-first, then parent.

### 13. Should you fetch data in `useEffect`?
It works, but has downsides: no caching, waterfalls, race conditions to handle by hand, no SSR. In production, prefer TanStack Query, SWR, RTK Query, or framework loaders / Server Components.

### 14. When should you NOT use `useEffect`?
- To derive data from props or state (compute during render).
- To handle user events (use the event handler).
- To reset state when a prop changes (use `key`).
- To chain state updates one after another (do it in one event handler).

### 15. Is `setState` from `useState` required in the dependency array?
No. Setter functions and `dispatch` are stable. The ESLint rule knows this.

### 16. How do you run an effect only on updates, not on mount?
```jsx
const isFirst = useRef(true);
useEffect(() => {
  if (isFirst.current) { isFirst.current = false; return; }
  // runs only on updates
}, [value]);
```

### 17. Can you use multiple `useEffect` hooks in one component?
Yes, and you should. Split effects by concern (one for fetching, one for listeners). They run in the order they are declared.

### 18. Write a debounced search effect.
```jsx
useEffect(() => {
  const id = setTimeout(() => search(query), 500);
  return () => clearTimeout(id);
}, [query]);
```

### 19. Why use a functional update inside `setInterval`?
```jsx
useEffect(() => {
  const id = setInterval(() => setCount(c => c + 1), 1000);
  return () => clearInterval(id);
}, []);
```
With `[]`, the callback only knows the first `count`. The functional form always gets the latest value without restarting the interval.

### 20. What is `useEffectEvent`?
A React 19.2 hook that creates a function which always sees the latest props and state, but isn't a dependency. Use it for logic inside an effect that should read fresh values without causing the effect to re-run (e.g. logging the current theme when a chat connects).

### 21. What does the `exhaustive-deps` ESLint rule do?
It warns when a value used inside an effect isn't listed in the dependency array. Following it prevents stale closure bugs. Suppressing it is usually a sign the code should be restructured.

### 22. Does `useEffect` run on the server (SSR)?
No. Effects only run in the browser after hydration. Code that needs `window` or `document` belongs inside an effect.
