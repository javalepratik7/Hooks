# useMemo

> Caches an expensive calculated value between renders.

## Syntax

```jsx
const value = useMemo(() => computeSomething(a, b), [a, b]);
```

- On the first render, React calls the function and stores the result.
- On later renders, if `a` and `b` are the same (`Object.is`), React returns the **stored** result.
- If any dependency changed, React calls the function again.

## Two reasons to use it

### 1. Skip expensive calculations

```jsx
const visibleTodos = useMemo(
  () => filterTodos(todos, filter),   // slow with thousands of items
  [todos, filter]
);
```

Now typing in an unrelated input, or toggling a theme, doesn't re-run the filter.

### 2. Keep a reference stable

Objects and arrays created during render are **new every time**. That breaks:

- `React.memo` children (they see a "new" prop and re-render)
- `useEffect` dependencies (the effect runs every render)

```jsx
const options = useMemo(() => ({ type: 'bar', color }), [color]);

<Chart options={options} />            // memo(Chart) can now skip renders
useEffect(() => { ... }, [options]);   // runs only when color changes
```

## How to know if something is "expensive"

Measure it:

```jsx
console.time('filter');
const result = filterTodos(todos, filter);
console.timeEnd('filter');
```

If it takes **1ms or more** consistently, memoising can help. Test with CPU throttling in DevTools to simulate slow devices.

## When NOT to use it

- Simple calculations (`a + b`, a short `.map()`, string formatting). The memo bookkeeping costs more than it saves.
- Values used only in the same component that aren't passed to `memo` children or effects.
- To "fix" logic. Code must work correctly without `useMemo`; it's only a performance hint. React may throw the cache away (e.g. during development or for offscreen components).

## useMemo vs useCallback vs React.memo

| | Caches | Used for |
|---|---|---|
| `useMemo(() => value, deps)` | A **value** | Expensive results, stable objects/arrays |
| `useCallback(fn, deps)` | A **function** | Stable callbacks for memo children / effects |
| `React.memo(Component)` | A **component's render** | Skip re-render when props are the same |

`useCallback(fn, deps)` is the same as `useMemo(() => fn, deps)`.

## React Compiler

The React Compiler (stable since 2025) automatically memoises values and components at build time. In projects using it, you rarely need to write `useMemo` by hand. You should still understand it, because interviewers ask and many codebases don't use the compiler yet.

## Common mistakes

- Missing dependencies, which returns a stale value.
- Using it everywhere "just in case", which adds noise and memory.
- Memoising a value but passing it to a child that isn't wrapped in `React.memo` (no benefit).
- Putting side effects inside the `useMemo` function. It must be pure.
- Expecting it to run once forever. It isn't a guarantee; it's a cache.

## Run the demo

```bash
npm install
npm run dev
```

Compare the two filter sections: toggling the theme lags without `useMemo` and is instant with it.
