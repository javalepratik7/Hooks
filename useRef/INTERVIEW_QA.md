# useRef: Interview Questions & Answers

### 1. What is `useRef`?
A hook that returns a mutable object `{ current: value }` that stays the same across renders. Changing `current` doesn't trigger a re-render. It's used for DOM access and for storing values that the UI doesn't depend on.

### 2. What are the two main uses of `useRef`?
1. Getting a reference to a DOM node (`<input ref={inputRef} />`).
2. Keeping a mutable value between renders without re-rendering (timer IDs, previous values, instances).

### 3. Difference between `useRef` and `useState`?
State changes re-render the component and are read as a snapshot. Ref changes are immediate and don't re-render. Use state for what's on screen, refs for everything else.

### 4. Why doesn't the UI update when I change `ref.current`?
Because React doesn't track refs. Nothing tells React to re-render. If the UI needs to change, use state.

### 5. Why shouldn't you read `ref.current` during render?
Render should be pure and predictable. A ref can change without React knowing, so reading it during render can show stale or inconsistent data, especially with concurrent rendering. The exception is lazy initialisation (`if (ref.current === null) ref.current = ...`).

### 6. When is `ref.current` set for a DOM element?
During the commit phase, after React inserts the node, and before layout effects run. It's `null` during the first render. React sets it back to `null` when the element is removed.

### 7. What's the difference between `useRef` and `createRef`?
`useRef` returns the same object every render. `createRef` creates a new one on every call, so in a function component it would reset on each render. `createRef` is for class components.

### 8. How do you pass a ref to a child component?
- React 19: pass `ref` as a normal prop; the child puts it on an element.
- React 18 and earlier: wrap the child with `forwardRef`.
Combine with `useImperativeHandle` to expose only specific methods.

### 9. Write `usePrevious`.
```jsx
function usePrevious(value) {
  const ref = useRef();
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}
```
During render it returns the old value; the effect then saves the new one for next time.

### 10. How do refs help with stale closures?
A callback inside `setInterval` or a long-lived listener captures values from one render. Storing the latest value in a ref (`latest.current = value`) lets the callback read `latest.current`, which is always fresh, without restarting the interval.

### 11. What is a callback ref and when do you use it?
Passing a function to `ref`: `<div ref={node => ...} />`. React calls it when the node attaches and detaches. Use it to measure an element when it appears, handle a dynamic list of elements, or when an object ref isn't notified of changes (object refs don't tell you when they change).

### 12. How do you manage refs for a list of items?
Use a ref holding a `Map` or object, and a callback ref per item:
```jsx
const itemsRef = useRef(new Map());
<li ref={node => {
  if (node) itemsRef.current.set(item.id, node);
  else itemsRef.current.delete(item.id);
}} />
```

### 13. Should `ref` be in a `useEffect` dependency array?
The ref object itself is stable, so including it is harmless but pointless. Including `ref.current` is a mistake: changes to it don't trigger a render, so the effect won't re-run reliably.

### 14. How do you count renders without causing more renders?
```jsx
const renders = useRef(0);
renders.current += 1; // demo only; mutating during render is impure
```
In real code prefer the React DevTools Profiler.

### 15. How would you store a third-party library instance (e.g. a chart)?
```jsx
const chartRef = useRef(null);
const canvasRef = useRef(null);
useEffect(() => {
  chartRef.current = new Chart(canvasRef.current, config);
  return () => chartRef.current.destroy();
}, []);
```

### 16. Can you use a ref instead of state to avoid re-renders for performance?
Only for data that isn't shown in the UI. Using refs to dodge renders for visible data leads to a UI that's out of sync with your data.

### 17. What does React 19 change about refs?
- `ref` is a normal prop on function components (no `forwardRef` needed).
- Callback refs can return a cleanup function, called when the element is removed.
