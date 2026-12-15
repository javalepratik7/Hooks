# React Hooks: Quick Revision

A one-page refresher for all 15 built-in hooks plus custom hooks. Each hook has its own folder with a runnable demo, a detailed `README.md` and an `INTERVIEW_QA.md`.

## Cheat sheet

| Hook | Use (one line) | Folder |
|---|---|---|
| `useState` | Local state that re-renders on change | [useState](useState) |
| `useReducer` | Complex state via reducer + actions | [useReducer](useReducer) |
| `useEffect` | Side effects after paint (fetch, timers, subscriptions) | [useEffect](useEffect) |
| `useLayoutEffect` | Measure/change DOM before paint | [useLayoutEffect](useLayoutEffect) |
| `useInsertionEffect` | Inject styles before DOM changes (CSS-in-JS libs) | [useInsertionEffect](useInsertionEffect) |
| `useRef` | Mutable value or DOM node, no re-render | [useRef](useRef) |
| `useImperativeHandle` | Choose what a parent's ref can access | [useImperativeHandle](useImperativeHandle) |
| `useMemo` | Cache a calculated value | [useMemo](useMemo) |
| `useCallback` | Cache a function reference | [useCallback](useCallback) |
| `useContext` | Read shared data without prop drilling | [useContext](useContext) |
| `useTransition` | Mark updates non-urgent, get `isPending` | [useTransition](useTransition) |
| `useDeferredValue` | Lagging copy of a value for heavy renders | [useDeferredValue](useDeferredValue) |
| `useId` | Unique IDs that match on server and client | [useId](useId) |
| `useSyncExternalStore` | Subscribe safely to data outside React | [useSyncExternalStore](useSyncExternalStore) |
| `useDebugValue` | Label custom hooks in React DevTools | [useDebugValue](useDebugValue) |
| **Custom hooks** | Your own reusable `useX` logic built from other hooks | [customHooks](customHooks) |
| `useForm` *(react-hook-form)* | Form values, validation and submit with few re-renders | [useForm](useForm) |

---

## Rules of hooks

1. Call hooks **only at the top level**: never inside conditions, loops or nested functions.
2. Call hooks **only from React components or custom hooks**.
3. Why: React tracks hooks by **call order**. Changing the order mixes up state.
4. Custom hooks must start with `use` (e.g. `useFetch`).
5. Exception: `use()` (React 19) can be called inside conditions.

---

## State hooks

### useState
```jsx
const [count, setCount] = useState(0);
setCount(c => c + 1);                          // functional update
const [data] = useState(() => expensiveInit()); // lazy init, runs once
```
- State is a **snapshot**: the new value appears on the **next** render.
- `setCount(count + 1)` ×3 adds **1**; `setCount(c => c + 1)` ×3 adds **3**.
- **Never mutate** objects/arrays: `setUser(p => ({ ...p, name }))`.
- Doesn't merge objects (unlike `this.setState`).
- React 18+ **batches** all updates (events, timeouts, promises).
- Same value (`Object.is`) → no re-render. Setter is **stable**.
- Reset state by changing `key`.

### useReducer
```jsx
const [state, dispatch] = useReducer(reducer, initialArg, init?);
dispatch({ type: 'add', payload });
```
- Reducer = **pure** `(state, action) => newState`. No API calls, no mutation.
- Use when values change **together** or update logic is complex.
- `dispatch` is **stable**. Third arg `init` = lazy initial state.
- `useReducer` + `useContext` = mini Redux. Split state and dispatch contexts.

---

## Effect hooks

### useEffect
```jsx
useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);   // cleanup
}, [deps]);
```
| Deps | Runs |
|---|---|
| none | After every render |
| `[]` | Once on mount (cleanup on unmount) |
| `[a, b]` | On mount + when `a` or `b` changes |

- Runs **after paint**, doesn't block.
- Cleanup runs **before the next effect** and on **unmount**.
- Callback **can't be `async`**: define an async function inside.
- Strict Mode (dev) runs mount → cleanup → mount to catch missing cleanups.
- Prevent fetch **race conditions** with `AbortController` or an `ignore` flag.
- Stale closure → add deps, use functional updates or a ref.
- **You might not need an effect**: derive data in render, handle events in handlers, reset with `key`.

### useLayoutEffect
- Same API as `useEffect`, but runs **after DOM update, before paint**.
- Use to **measure DOM** and avoid flicker (tooltips, popovers, scroll position).
- Blocks painting → use sparingly. Warns in SSR.

### useInsertionEffect
- Runs **before DOM mutations**, before layout effects.
- For **CSS-in-JS libraries** to inject `<style>` tags. Rarely used in app code.
- No refs, no `setState` inside.

**Effect order:** `useInsertionEffect` → DOM update → `useLayoutEffect` → paint → `useEffect`

---

## Ref hooks

### useRef
```jsx
const inputRef = useRef(null);
<input ref={inputRef} />
inputRef.current.focus();
```
- Returns `{ current }`, the **same object** every render.
- Changing `.current` **does not re-render**.
- Uses: DOM access, timer IDs, previous value, latest-value ref, third-party instances.
- Don't read/write `.current` during render (except lazy init).
- `usePrevious`: save value in an effect, return `ref.current`.
- React 19: `ref` is a normal prop (no `forwardRef`).

### useImperativeHandle
```jsx
useImperativeHandle(ref, () => ({
  focus: () => inputRef.current.focus(),
}), []);
```
- Exposes a **limited API** to the parent instead of the whole DOM node.
- Use for focus, scroll, play/pause, open/close, validate.
- React 18: needs `forwardRef`. React 19: `ref` as prop.
- **Prefer props** when the behaviour can be described as state.

---

## Performance hooks

### useMemo
```jsx
const visible = useMemo(() => filter(items, query), [items, query]);
```
- Caches a **value**. Recomputes only when deps change.
- Use for: **expensive calculations** (≥ ~1ms) and **stable object/array references** for `memo` children or effect deps.
- Not a guarantee, just a performance hint. Code must work without it.

### useCallback
```jsx
const handleDelete = useCallback(id => setItems(p => p.filter(i => i.id !== id)), []);
```
- Caches a **function**. `useCallback(fn, deps)` = `useMemo(() => fn, deps)`.
- Only helps when something **compares the reference**: `React.memo` child, dependency array, or a custom hook's return value.
- Use functional updates to keep deps empty.

| | Caches |
|---|---|
| `useMemo` | Value |
| `useCallback` | Function |
| `React.memo` | Component render (skips if props equal) |

**React Compiler** memoises automatically, so manual `useMemo`/`useCallback` is rarely needed when it's enabled.

---

## Context hook

### useContext
```jsx
const ThemeContext = createContext('light');
<ThemeContext.Provider value={theme}>...</ThemeContext.Provider>   // React 19: <ThemeContext value={theme}>
const theme = useContext(ThemeContext);
```
- Solves **prop drilling**. Reads the **nearest** Provider; default used only when none exists.
- Value change → **all consumers re-render**, even `memo` ones.
- **Memoise the value** object; **split contexts** by concern; separate state and dispatch.
- Wrap in a custom hook (`useAuth`) that throws if the Provider is missing.
- Context is **not a state manager**. For large, frequently changing state use Redux/Zustand.

---

## Concurrent hooks (React 18+)

### useTransition
```jsx
const [isPending, startTransition] = useTransition();
setInput(value);                               // urgent
startTransition(() => setQuery(value));        // non-urgent
```
- Marks updates as **low priority** and **interruptible**. Keeps input responsive.
- Keeps old UI instead of showing a Suspense fallback.
- Don't put controlled input values inside a transition.
- React 19: **async transitions (Actions)**; wrap updates after `await` again.
- Doesn't make rendering faster, just **prioritises** it.

### useDeferredValue
```jsx
const deferredQuery = useDeferredValue(query);
const isStale = query !== deferredQuery;
<SlowList query={deferredQuery} />   // SlowList must be memo()
```
- Returns a **lagging copy** of a value. Use when you don't control the setter (props).
- The slow child **must be wrapped in `React.memo`**.
- No `isPending`; compare values yourself.
- vs debounce: no fixed delay, adapts to device, interruptible.

| | `useTransition` | `useDeferredValue` |
|---|---|---|
| Wraps | State update | Value |
| Pending flag | `isPending` | `value !== deferred` |

---

## Other hooks

### useId
```jsx
const id = useId();
<label htmlFor={id}>Email</label><input id={id} aria-describedby={`${id}-hint`} />
```
- Unique, stable, **same on server and client** (no hydration mismatch).
- For `htmlFor`, `aria-*` attributes, SVG ids.
- **Not for list keys**. One call + suffixes for multiple IDs.

### useSyncExternalStore
```jsx
const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
```
- Subscribe to **external data**: browser APIs, global stores.
- Prevents **tearing** in concurrent rendering.
- `getSnapshot` must return a **stable/cached** value (else infinite loop).
- Define `subscribe` **outside** the component (or memoise it).
- Used inside Redux `useSelector`, Zustand, TanStack Query.

### useDebugValue
```jsx
useDebugValue(online ? 'Online' : 'Offline');
useDebugValue(date, d => d.toLocaleString());   // formatter runs only when inspected
```
- Labels **custom hooks** in React DevTools. No effect on the app.
- Use mainly in shared/library hooks.

---

## Custom hooks

```jsx
function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn(v => !v), []);
  return [on, toggle];
}
```
- A function named **`use...`** that calls other hooks. Extracts reusable **stateful logic**.
- Shares **logic, not state**: every component calling it gets its own state.
- Return an **array** for 1–2 values, an **object** for many.
- Wrap returned functions in `useCallback`; always clean up.
- Store incoming callbacks in a **ref** to avoid stale closures (`useInterval`, `useOnClickOutside`).
- Replaces HOCs and render props. Test with `renderHook`.
- No hooks inside? Then it's a utility, not a `useX`.

| Must-know custom hook | Built on |
|---|---|
| `useToggle` | `useState` + `useCallback` |
| `useDebounce` | `useState` + `useEffect` + `setTimeout` cleanup |
| `useFetch` | `useState` + `useEffect` + `AbortController` |
| `useLocalStorage` | Lazy `useState` + `useEffect` |
| `usePrevious` | `useRef` + `useEffect` |
| `useOnClickOutside` | `useEffect` + document listener + `ref.contains` |
| `useWindowSize` / `useMediaQuery` | Resize listener / `useSyncExternalStore` |
| `useInterval` | Latest-callback `useRef` + `setInterval` |
| `useIntersectionObserver` | `useRef` + `IntersectionObserver` |

---

## Library hook: useForm (react-hook-form)

```jsx
// npm i react-hook-form
const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { email: '' } });
<form onSubmit={handleSubmit(onSubmit)}>
  <input {...register('email', { required: 'Required' })} />
  {errors.email?.message}
</form>
```
- **Uncontrolled** inputs read through refs, so no re-render per keystroke.
- `handleSubmit` validates first, then calls `onSubmit(data)`.
- Rules: `required`, `min/max`, `minLength/maxLength`, `pattern`, `validate` (sync/async, gets all values).
- `watch` re-renders the form; `useWatch` only the caller; `getValues` never.
- `Controller` for controlled UI components; `useFieldArray` for dynamic lists (key = `field.id`).
- `reset(data)` after load/save; `setError` for server errors; `resolver: zodResolver(schema)` for schemas.

---

## React 19 hooks (bonus)

| Hook | Use |
|---|---|
| `use` | Read a Promise or context; can be called conditionally |
| `useActionState` | State + pending + result for a form action |
| `useFormStatus` | Child reads parent form's pending status |
| `useOptimistic` | Show UI update before server confirms |
| `useEffectEvent` | Read latest values in an effect without re-running it (19.2) |

---

## Most-asked comparisons

| Question | Short answer |
|---|---|
| `useState` vs `useRef` | State re-renders; ref doesn't |
| `useState` vs `useReducer` | Simple values vs related values / complex logic |
| `useEffect` vs `useLayoutEffect` | After paint vs before paint |
| `useMemo` vs `useCallback` | Caches value vs caches function |
| `useMemo` vs `React.memo` | Hook caching a value vs HOC skipping a component render |
| `useTransition` vs `useDeferredValue` | Wraps a setter vs wraps a value |
| Context vs Redux | Passing values vs managing state with selectors/devtools |
| `useId` vs `Math.random()` | Stable + SSR-safe vs different every render and on server |

## Run any demo

```bash
cd useState
npm install
npm run dev
```
