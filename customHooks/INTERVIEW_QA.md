# Custom Hooks: Interview Questions & Answers

### 1. What is a custom hook?
A JavaScript function whose name starts with `use` and that calls other hooks. It extracts reusable stateful logic (fetching, debouncing, subscriptions) out of components.

### 2. Why must the name start with `use`?
So React's linter (`eslint-plugin-react-hooks`) knows the function follows the rules of hooks and can check calls inside it. It also tells other developers the function may hold state and must be called at the top level.

### 3. Do two components using the same custom hook share state?
No. Each call has its own independent state. Custom hooks share **logic**, not **state**. To share state, use Context, lift state up, or an external store.

### 4. What's the difference between a custom hook and a normal utility function?
A custom hook calls React hooks and so can hold state, run effects and cause re-renders. A utility function doesn't use hooks and can be called anywhere (conditions, loops, outside components). If a function doesn't call hooks, don't name it `useX`.

### 5. Why are custom hooks better than HOCs and render props?
- No extra wrapper components in the tree.
- Clear where values come from.
- Easy to compose: just call several hooks.
- No prop name collisions.

### 6. Should a custom hook return an array or an object?
- **Array** for 1–2 values when callers will rename them (`const [isOpen, toggle] = useToggle()`).
- **Object** for several values, so callers can pick by name (`const { data, error } = useFetch()`).

### 7. Why wrap returned functions in `useCallback`?
So their identity stays stable. Callers might put them in dependency arrays or pass them to memoised children; a new function each render would trigger effects or re-renders.

### 8. Write `useDebounce`.
```jsx
function useDebounce(value, delay = 500) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
```

### 9. Write `useFetch` and explain how it avoids race conditions.
```jsx
function useFetch(url) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  useEffect(() => {
    const controller = new AbortController();
    setState(s => ({ ...s, loading: true }));
    fetch(url, { signal: controller.signal })
      .then(r => r.json())
      .then(data => setState({ data, error: null, loading: false }))
      .catch(error => {
        if (error.name !== 'AbortError') setState({ data: null, error, loading: false });
      });
    return () => controller.abort();
  }, [url]);
  return state;
}
```
When `url` changes, cleanup aborts the old request, so a slow old response can't overwrite newer data.

### 10. Write `usePrevious`.
```jsx
function usePrevious(value) {
  const ref = useRef();
  useEffect(() => { ref.current = value; }, [value]);
  return ref.current;
}
```
The effect runs after render, so during render `ref.current` still holds the previous value.

### 11. Write `useLocalStorage`.
```jsx
function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initial;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}
```
Lazy init reads storage only once. Wrap in `try/catch` for private mode and bad JSON.

### 12. Why does `useInterval` store the callback in a ref?
If the interval used the callback directly, it would capture the values from the render it was created in (stale closure). Re-creating the interval on every callback change would reset its timing. Keeping the latest callback in a ref lets one interval always call fresh code.

### 13. Write `useOnClickOutside`.
```jsx
function useOnClickOutside(ref, handler) {
  useEffect(() => {
    const listener = e => {
      if (!ref.current || ref.current.contains(e.target)) return;
      handler(e);
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}
```

### 14. How do you test a custom hook?
With `renderHook` from `@testing-library/react`. Wrap state changes in `act()`. Use a `wrapper` option to provide Context if the hook needs it.
```jsx
const { result } = renderHook(() => useToggle());
act(() => result.current[1]());
expect(result.current[0]).toBe(true);
```

### 15. Can a custom hook call another custom hook?
Yes. Composing hooks is a main benefit, e.g. `useSearch` calling `useDebounce` and `useFetch`.

### 16. Can a custom hook return JSX?
Technically yes, but it's usually a sign it should be a component. Hooks should return data and functions; components return UI.

### 17. How do you make a custom hook SSR-safe?
Don't access `window`, `document` or `localStorage` during render without a `typeof window !== 'undefined'` check. Read browser APIs inside effects, or use `useSyncExternalStore` with a `getServerSnapshot`.

### 18. Does every component using a custom hook re-render when the hook's state changes?
Only the component that called it. Each call has separate state, so a state change re-renders just that component (and its children).

### 19. Write `useMediaQuery`.
```jsx
function useMediaQuery(query) {
  const subscribe = useCallback(cb => {
    const mql = window.matchMedia(query);
    mql.addEventListener('change', cb);
    return () => mql.removeEventListener('change', cb);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}
```

### 20. What custom hooks have you built in real projects?
Have 2–3 ready to explain, for example:
- `useAuth`: reads user from AuthContext and throws if the provider is missing.
- `useDebouncedSearch`: debounce + fetch + abort for a search box.
- `usePagination` / `useInfiniteScroll`: page state + IntersectionObserver.
- `useForm`: values, errors, `handleChange`, `handleSubmit`, validation.
- `usePermissions`: checks roles from the user object.
Explain the problem it solved, its API, and one tricky part (cleanup, stale closure, race condition).

### 21. When should you NOT create a custom hook?
- The logic is used in only one place and is short.
- The function doesn't use any hooks (make it a utility).
- You'd be hiding simple code behind an abstraction that's harder to read.

### 22. Should you write your own hooks or use a library?
For interviews, know how to write the common ones. In production, mature libraries (`usehooks-ts`, `react-use`, TanStack Query for fetching) handle edge cases you'd otherwise miss.
