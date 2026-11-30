# useCallback

> Caches a function reference between renders.

## Syntax

```jsx
const cachedFn = useCallback(fn, [dependencies]);
```

- First render: React returns `fn`.
- Later renders: if dependencies are the same, React returns the **same** function as before.
- If a dependency changed, React returns the new `fn` from this render.

## Why it's needed

In JavaScript, every time a component runs, functions defined inside it are **new objects**:

```jsx
function Parent() {
  const handleClick = () => {};  // new function every render
}
```

`(() => {}) === (() => {})` is `false`. That matters in two places:

### 1. Children wrapped in `React.memo`

```jsx
const Item = memo(function Item({ onDelete }) { ... });

function List() {
  const [text, setText] = useState('');

  // Without useCallback: new function each render, so every Item re-renders
  const handleDelete = useCallback(id => {
    setItems(prev => prev.filter(i => i.id !== id));
  }, []);

  return items.map(i => <Item key={i.id} onDelete={handleDelete} />);
}
```

### 2. Functions used as effect dependencies

```jsx
const fetchData = useCallback(() => {
  return fetch(`/api/search?q=${query}`);
}, [query]);

useEffect(() => {
  fetchData();
}, [fetchData]);   // runs only when query changes
```

Often a simpler fix is to move the function **inside** the effect.

## Using functional updates to keep deps empty

```jsx
// Needs `count` in deps, so the function changes on every count update
const inc = useCallback(() => setCount(count + 1), [count]);

// No deps needed, function never changes
const inc = useCallback(() => setCount(c => c + 1), []);
```

## useCallback alone does nothing

`useCallback` only helps if **something compares** the function reference:
- a child wrapped in `React.memo`
- a dependency array (`useEffect`, `useMemo`, another `useCallback`)
- a custom hook that returns functions consumers might depend on

Passing a memoised function to a regular `<button onClick>` or to a non-memo child gives **no benefit**.

## useCallback vs useMemo

```jsx
useCallback(fn, deps)
// is the same as
useMemo(() => fn, deps)
```

| | Returns |
|---|---|
| `useCallback` | The function itself |
| `useMemo` | The result of calling the function |

## Custom hooks should return stable functions

If you write a custom hook that returns functions, wrap them in `useCallback`. Users of your hook might put them in dependency arrays.

```jsx
function useCounter() {
  const [count, setCount] = useState(0);
  const increment = useCallback(() => setCount(c => c + 1), []);
  return { count, increment };
}
```

## React Compiler

With the React Compiler, functions are memoised automatically, so manual `useCallback` is rarely needed. Without it, use `useCallback` where reference stability matters.

## Common mistakes

- Wrapping every function "for performance" with no `memo` child or dependency.
- Missing dependencies, which gives a function that sees stale values.
- Forgetting `React.memo` on the child, so the stable callback doesn't prevent anything.
- Passing an inline arrow anyway: `onClick={() => cachedFn(id)}` creates a new function each render.

## Run the demo

```bash
npm install
npm run dev
```

Type in the input boxes: without `useCallback` every item re-renders, with it they don't.
