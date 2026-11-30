# useLayoutEffect

> Runs after the DOM updates but before the browser paints. Used to measure the DOM.

## Syntax

```jsx
useLayoutEffect(() => {
  // read layout, maybe set state
  return () => { /* cleanup */ };
}, [dependencies]);
```

Same signature as `useEffect`. Only the **timing** is different.

## Timing compared

```
Render → Commit DOM changes → useLayoutEffect → Browser paints → useEffect
```

| | `useEffect` | `useLayoutEffect` |
|---|---|---|
| Runs | After paint | Before paint |
| Blocks the browser | No | Yes, synchronously |
| State updates inside it | Cause a second visible paint | Applied before the user sees anything |
| Default choice | ✅ Yes | Only when needed |

## Why it exists: avoiding flicker

Imagine a tooltip that must measure its own height to decide whether to show above or below a button.

With `useEffect`:
1. Tooltip renders at a wrong position.
2. Browser **paints** it there (user sees it).
3. Effect measures and sets the correct position.
4. Browser paints again. The user sees a **jump**.

With `useLayoutEffect`:
1. Tooltip renders at a wrong position.
2. Layout effect measures and sets state **before paint**.
3. React re-renders synchronously.
4. Browser paints only the final, correct position.

## Common use cases

- Measuring element size or position (`getBoundingClientRect`, `offsetHeight`).
- Positioning tooltips, popovers, dropdowns.
- Keeping scroll position (e.g. scroll a chat to the bottom).
- Animations that need the starting layout (FLIP technique).
- Synchronously focusing or selecting before paint.

```jsx
function Tooltip({ targetRect, children }) {
  const ref = useRef(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    setHeight(ref.current.getBoundingClientRect().height);
  }, []);

  const top = targetRect.top - height < 0 ? targetRect.bottom : targetRect.top - height;
  return <div ref={ref} style={{ position: 'fixed', top }}>{children}</div>;
}
```

## Downsides

- **Blocks painting.** Heavy work here makes the app feel slow.
- **Does nothing on the server.** In SSR, React warns because layout effects can't run before the HTML is shown. Options: use `useEffect`, render the component only on the client, or use a "isomorphic layout effect" helper:

```jsx
const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;
```

## Rule of thumb

Start with `useEffect`. Switch to `useLayoutEffect` only if you see a visual flicker caused by measuring or changing the DOM after paint.

## Run the demo

```bash
npm install
npm run dev
```

Hover the two buttons: the `useEffect` tooltip jumps, the `useLayoutEffect` one appears in the right place straight away.
