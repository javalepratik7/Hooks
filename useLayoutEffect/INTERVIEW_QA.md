# useLayoutEffect: Interview Questions & Answers

### 1. What is `useLayoutEffect`?
A version of `useEffect` that runs synchronously after React updates the DOM but **before the browser paints**. It's used to read layout and make changes the user should never see in an intermediate state.

### 2. What's the difference between `useEffect` and `useLayoutEffect`?
Only timing. `useEffect` runs after paint and doesn't block; `useLayoutEffect` runs before paint and blocks it. The API (dependencies, cleanup) is identical.

### 3. When would you use `useLayoutEffect`?
When you need to measure the DOM and update something based on it without a flicker: tooltip/popover positioning, auto-sizing, scroll restoration, FLIP animations.

### 4. Why not use `useLayoutEffect` everywhere?
It blocks the browser from painting. Slow code inside it delays what the user sees and hurts performance. Most effects (fetching, subscriptions, logging) don't need to block paint.

### 5. What happens if you call `setState` inside `useLayoutEffect`?
React processes the update synchronously and re-renders before the browser paints. The user sees only the final result. In `useEffect`, the first result would be painted and then updated, causing a flicker.

### 6. Why does React warn about `useLayoutEffect` during SSR?
On the server there's no DOM and no paint, so layout effects can't run. The HTML sent to the browser might not match what the layout effect would produce. Fixes: use `useEffect`, render the component only on the client, or use an isomorphic helper that picks `useEffect` on the server.

### 7. Explain the order: render, commit, layout effect, paint, effect.
1. React calls the component (render phase).
2. React applies DOM changes (commit phase).
3. Layout effects run (cleanups of old ones first).
4. Browser paints.
5. Passive effects (`useEffect`) run.

### 8. Does `useLayoutEffect` run before `useEffect` in the same component?
Yes. All layout effects in the commit run before any `useEffect`.

### 9. Give a real example where you needed it.
A dropdown near the bottom of the screen must flip upward if there isn't room. You need the dropdown's height (only known after it's in the DOM) before the user sees it. Measuring in `useLayoutEffect` lets you set the final position before paint.

### 10. Is `useLayoutEffect` the same as `componentDidMount`?
Timing-wise, yes: `componentDidMount` and `componentDidUpdate` run synchronously after DOM updates, like `useLayoutEffect`. `useEffect` is deferred until after paint.

### 11. What is `useInsertionEffect` and how is it different?
It runs even earlier: before React makes DOM changes and before layout effects. It's meant for CSS-in-JS libraries to inject `<style>` tags. You can't read refs or set state in it.

### 12. How would you debug whether you need `useLayoutEffect`?
If you see a quick visual jump (an element appears in one place then moves), the update happens after paint. Try switching that effect to `useLayoutEffect`. Use the Performance tab to confirm it doesn't make paint slower.

### 13. Can refs be read inside `useLayoutEffect`?
Yes. Refs are attached during the commit phase, before layout effects run, so `ref.current` points to the DOM node.
