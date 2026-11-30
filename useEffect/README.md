# useEffect

> Runs side effects after render, like fetching, subscriptions and timers.

## Syntax

```jsx
useEffect(() => {
  // effect code
  return () => {
    // cleanup (optional)
  };
}, [dependencies]);
```

## What is a side effect?

Anything that reaches **outside** React's render: fetching data, timers, subscriptions, event listeners, changing `document.title`, `localStorage`, analytics, connecting to a WebSocket.

`useEffect` lets you **synchronise** a component with an external system.

## When does it run?

1. React renders the component.
2. React updates the DOM.
3. The browser paints the screen.
4. **Then** `useEffect` runs (it does not block painting).

## Dependency array

| Code | Runs |
|---|---|
| `useEffect(fn)` | After **every** render |
| `useEffect(fn, [])` | Once after mount (cleanup on unmount) |
| `useEffect(fn, [a, b])` | After mount and whenever `a` or `b` changes |

React compares each dependency with `Object.is`. Objects, arrays and functions created during render are **new every render**, so they make the effect run every time.

## Cleanup

The function you return runs:
- **before** the effect runs again (when dependencies change), and
- when the component **unmounts**.

```jsx
useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
}, []);
```

Always clean up: timers, listeners, subscriptions, sockets, pending requests.

## Fetching data correctly

```jsx
useEffect(() => {
  const controller = new AbortController();

  async function load() {
    try {
      const res = await fetch(`/api/users/${id}`, { signal: controller.signal });
      setUser(await res.json());
    } catch (err) {
      if (err.name !== 'AbortError') setError(err);
    }
  }
  load();

  return () => controller.abort();
}, [id]);
```

- The effect callback **cannot be `async`**, because it must return nothing or a cleanup function, not a Promise. Define an async function inside and call it.
- Aborting (or an `ignore` flag) prevents **race conditions**, where an old slow response overwrites a newer one.
- In real apps, prefer TanStack Query, SWR or a framework loader for data fetching.

## Strict Mode runs effects twice

In development with `<StrictMode>`, React does mount → unmount → mount. This runs your effect, its cleanup, then the effect again. It's done on purpose to reveal missing cleanups. It does **not** happen in production.

## Stale closures

An effect sees the values from the render it was created in.

```jsx
useEffect(() => {
  const id = setInterval(() => {
    setCount(count + 1); // always reads the first `count` (0)
  }, 1000);
  return () => clearInterval(id);
}, []);
```

Fix: `setCount(c => c + 1)`, or add `count` to the dependencies.

## You might not need an effect

| Instead of an effect for... | Do this |
|---|---|
| Calculating values from props or state | Calculate during render (`useMemo` if expensive) |
| Responding to a user event | Put the code in the event handler |
| Resetting state when a prop changes | Use a `key` |
| Notifying a parent about a change | Call the parent's callback in the event handler |
| Fetching in large apps | Use a data-fetching library |

## useEffect vs useLayoutEffect

| | `useEffect` | `useLayoutEffect` |
|---|---|---|
| Runs | After paint | After DOM update, before paint |
| Blocks painting | No | Yes |
| Use for | Most side effects | Measuring DOM, avoiding flicker |

## Common mistakes

- Missing dependencies (stale values). Use the `react-hooks/exhaustive-deps` ESLint rule.
- Objects or functions in the dependency array that are recreated every render, which causes infinite loops.
- Setting state that is also a dependency without a condition, which causes an infinite loop.
- Forgetting cleanup, which causes memory leaks and duplicate listeners.
- Making the effect function `async`.

## Run the demo

```bash
npm install
npm run dev
```

Open the browser console to see when each effect runs.
