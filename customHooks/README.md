# Custom Hooks

> Your own reusable functions that use React hooks, named `useSomething`.

## What is a custom hook?

A normal JavaScript function that:
1. has a name starting with **`use`**, and
2. calls **other hooks** (`useState`, `useEffect`, `useRef`, ...).

It lets you take **stateful logic** out of a component and reuse it in many components.

```jsx
function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn(v => !v), []);
  return [on, toggle];
}

// Any component
const [isOpen, toggleOpen] = useToggle();
```

## Why use them?

| Benefit | Meaning |
|---|---|
| **Reuse** | Write fetch / debounce / localStorage logic once |
| **Cleaner components** | Components focus on UI, hooks hold the logic |
| **Testing** | Test the logic on its own with `renderHook` |
| **Naming** | `useOnlineStatus()` tells you *what*, not *how* |

Before hooks, the same goal needed **HOCs** or **render props**, which caused "wrapper hell" and unclear prop sources.

## Key rule: logic is shared, state is NOT

Each component that calls a custom hook gets its **own, independent state**.

```jsx
function A() { const [on] = useToggle(); }  // A's own state
function B() { const [on] = useToggle(); }  // B's own state
```

To share the *same* state between components, use Context, lift state up, or an external store (`useSyncExternalStore`, Zustand, Redux).

## Rules

1. Name must start with `use` → lets React and ESLint check the rules of hooks inside it.
2. Call hooks at the top level of the custom hook (no conditions or loops).
3. Only call custom hooks from components or other custom hooks.
4. If a function **doesn't call any hooks**, don't name it `useX`. Make it a plain function.

## Designing a good custom hook

- **Return shape:**
  - Array `[value, setValue]` when there are 1–2 values and callers will rename them (like `useState`).
  - Object `{ data, error, loading }` when there are many values; callers pick what they need.
- **Stable functions:** wrap returned functions in `useCallback`, so callers can use them in dependency arrays.
- **Clean up** everything (timers, listeners, subscriptions, requests).
- **Latest callback ref:** when a hook receives a callback (`useInterval`, `useOnClickOutside`), store it in a ref so the effect doesn't re-run when the callback changes.
- **SSR-safe:** don't touch `window` during render without a check.
- **Single purpose:** `useFetch` + `useDebounce` compose better than one `useSearchEverything`.

## The 10 hooks in this project

| Hook | What it does | Built on |
|---|---|---|
| `useToggle` | Boolean on/off | `useState`, `useCallback` |
| `useDebounce` | Value updates only after typing stops | `useState`, `useEffect` |
| `useFetch` | Fetch with loading, error, abort, refetch | `useState`, `useEffect`, `useCallback` |
| `useLocalStorage` | State saved in localStorage | `useState`, `useEffect` |
| `usePrevious` | Value from the previous render | `useRef`, `useEffect` |
| `useOnClickOutside` | Detect clicks outside an element | `useRef`, `useEffect` |
| `useWindowSize` | Window width and height | `useState`, `useEffect` |
| `useMediaQuery` | Does a CSS media query match? | `useSyncExternalStore` |
| `useInterval` | `setInterval` without stale closures | `useRef`, `useEffect` |
| `useIntersectionObserver` | Is an element visible? (infinite scroll, lazy load) | `useRef`, `useState`, `useEffect` |

All hooks live in `src/hooks/`, one file each.

## Code walkthrough

### useDebounce
```jsx
export function useDebounce(value, delay = 500) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
```
Each new `value` cancels the previous timer, so `debounced` updates only after the user stops typing for `delay` ms.

### useFetch
```jsx
export function useFetch(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetch(url, { signal: controller.signal })
      .then(res => { if (!res.ok) throw new Error(res.status); return res.json(); })
      .then(setData)
      .catch(err => { if (err.name !== 'AbortError') setError(err); })
      .finally(() => setLoading(false));
    return () => controller.abort();   // prevents race conditions
  }, [url]);

  return { data, error, loading };
}
```
In real apps, prefer **TanStack Query / SWR** (caching, retries, deduping). But writing `useFetch` is a very common interview task.

### useInterval (Dan Abramov's pattern)
```jsx
export function useInterval(callback, delay) {
  const saved = useRef(callback);
  useEffect(() => { saved.current = callback; }, [callback]);
  useEffect(() => {
    if (delay === null) return;
    const id = setInterval(() => saved.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}
```
The interval is created once per `delay`, but always calls the **latest** callback, so there's no stale closure. `delay = null` pauses it.

### useOnClickOutside
```jsx
export function useOnClickOutside(ref, handler) {
  useEffect(() => {
    const listener = e => {
      if (!ref.current || ref.current.contains(e.target)) return;
      handler(e);
    };
    document.addEventListener('mousedown', listener);
    return () => document.removeEventListener('mousedown', listener);
  }, [ref, handler]);
}
```
The project version stores `handler` in a ref so callers can pass inline functions without re-adding listeners.

## Testing a custom hook

```jsx
import { renderHook, act } from '@testing-library/react';

test('useToggle toggles', () => {
  const { result } = renderHook(() => useToggle());
  expect(result.current[0]).toBe(false);
  act(() => result.current[1]());
  expect(result.current[0]).toBe(true);
});
```

## Custom hooks vs HOCs vs render props

| | Custom hook | HOC | Render props |
|---|---|---|---|
| Extra components in tree | None | Wrapper | Wrapper |
| Where values come from | Clear (`const x = useX()`) | Hidden props | Function arguments |
| Composing several | Easy: call several hooks | Nested wrappers | Nested callbacks |
| Name collisions | No | Prop name clashes possible | No |

Hooks are the modern default. HOCs still appear in older code and some libraries.

## Popular custom hook libraries

`usehooks-ts`, `react-use`, `ahooks`, `@uidotdev/usehooks`. Good for production; still learn to write the common ones yourself for interviews.

## Run the demo

```bash
npm install
npm run dev
```

The demo uses all 10 hooks: password toggle, debounced user search, saved name, previous value, dropdown that closes on outside click, window size and media queries, a pausable interval and infinite scroll.
