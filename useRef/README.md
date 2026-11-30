# useRef

> Holds a mutable value or a DOM reference without causing re-renders.

## Syntax

```jsx
const ref = useRef(initialValue);
// ref = { current: initialValue }
```

- `useRef` returns a plain object `{ current }`.
- The **same object** is returned on every render.
- Changing `ref.current` does **not** re-render the component.

## Use case 1: accessing DOM elements

```jsx
function SearchBox() {
  const inputRef = useRef(null);
  return (
    <>
      <input ref={inputRef} />
      <button onClick={() => inputRef.current.focus()}>Focus</button>
    </>
  );
}
```

React sets `ref.current` to the DOM node after it's added, and back to `null` when it's removed.

Typical DOM uses: focus, text selection, scrolling, measuring size, playing media, integrating non-React libraries (charts, maps).

## Use case 2: values that shouldn't trigger a render

```jsx
const intervalRef = useRef(null);

const start = () => {
  intervalRef.current = setInterval(tick, 1000);
};
const stop = () => clearInterval(intervalRef.current);
```

Good things to keep in a ref:
- Timer / interval / animation frame IDs
- The previous value of a prop or state
- A WebSocket or third-party instance
- A flag like `isFirstRender` or `isMounted`
- The "latest" version of a callback to avoid stale closures

## useRef vs useState

| | `useRef` | `useState` |
|---|---|---|
| Changing it re-renders | ❌ No | ✅ Yes |
| Updated | Immediately (mutable) | On next render (snapshot) |
| Read during render | Avoid (except initialisation) | ✅ Yes |
| Use for | Values the UI doesn't show | Values the UI shows |

## Rules

**Don't read or write `ref.current` during render** (except lazy initialisation). React expects render to be pure. Read and write refs in event handlers and effects.

```jsx
// Okay: lazy init during render
if (ref.current === null) {
  ref.current = new ExpensiveThing();
}
```

## Common patterns

### usePrevious
```jsx
function usePrevious(value) {
  const ref = useRef();
  useEffect(() => { ref.current = value; }, [value]);
  return ref.current;
}
```

### Latest value (avoid stale closures)
```jsx
const latest = useRef(callback);
useEffect(() => { latest.current = callback; });

useEffect(() => {
  const id = setInterval(() => latest.current(), 1000);
  return () => clearInterval(id);
}, []);
```

### Skip effect on first render
```jsx
const isFirst = useRef(true);
useEffect(() => {
  if (isFirst.current) { isFirst.current = false; return; }
  // runs only on updates
}, [value]);
```

## Passing refs to child components

- **React 19:** `ref` is a normal prop for function components.
  ```jsx
  function MyInput({ ref, ...props }) {
    return <input ref={ref} {...props} />;
  }
  ```
- **React 18 and earlier:** wrap with `forwardRef`.
  ```jsx
  const MyInput = forwardRef((props, ref) => <input ref={ref} {...props} />);
  ```

## Callback refs

Instead of an object, pass a function. React calls it with the node (and with `null`, or the cleanup in React 19, on removal). Useful for lists of elements or running code exactly when a node attaches.

```jsx
<div ref={node => { if (node) console.log(node.offsetHeight); }} />
```

## createRef vs useRef

`createRef()` makes a **new** object every call, so in a function component it resets each render. It's meant for class components. Use `useRef` in function components.

## Run the demo

```bash
npm install
npm run dev
```

The demo shows DOM focus, a stopwatch, ref vs state, `usePrevious`, a latest-value ref and scrolling.
