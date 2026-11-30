# useInsertionEffect: Interview Questions & Answers

### 1. What is `useInsertionEffect`?
A hook added in React 18 that runs before React makes any DOM changes and before layout effects. It's designed for CSS-in-JS libraries to inject `<style>` tags at the right time.

### 2. Should you use it in application code?
Almost never. If you're not writing a styling library, use `useEffect` or `useLayoutEffect`. The React docs say it's for library authors.

### 3. Why can't CSS-in-JS libraries just use `useLayoutEffect`?
Layout effects from different components run in order. If a library inserts styles in a layout effect, another component's layout effect might measure the DOM before those styles exist, giving wrong sizes. Inserting styles also forces extra layout recalculation. `useInsertionEffect` runs before **all** layout effects, so styles are always ready.

### 4. Why not insert styles during render?
Render must be pure. With concurrent rendering, React may render a component several times or throw a render away without committing it. Inserting styles during render can add styles that are never used and trigger costly style recalculation repeatedly.

### 5. What's the order of the three effect hooks?
`useInsertionEffect` → (DOM mutations) → `useLayoutEffect` → (paint) → `useEffect`.

### 6. What can't you do inside `useInsertionEffect`?
- Read refs: they're not attached yet.
- Schedule state updates.
It's only for inserting global DOM elements like `<style>` or `<link>`.

### 7. Does it run on the server?
No. On the server, libraries collect CSS during render and send it with the HTML. `useInsertionEffect` handles injecting styles on the client.

### 8. Which libraries use it?
Emotion and styled-components (v6+) use it, typically with a fallback to `useLayoutEffect` for older React versions.

### 9. What's the main takeaway in an interview?
Know that React has three effect hooks with different timings, that `useInsertionEffect` is the earliest, and that it solves a specific problem for runtime CSS-in-JS. Also mention that many teams now prefer zero-runtime styling (CSS Modules, Tailwind, vanilla-extract), partly to avoid this cost altogether.
