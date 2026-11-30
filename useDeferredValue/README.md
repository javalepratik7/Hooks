# useDeferredValue

> Returns a lagging copy of a value so heavy UI updates don't block input.

## Syntax

```jsx
const deferredValue = useDeferredValue(value);
const deferredValue = useDeferredValue(value, initialValue); // React 19
```

## How it works

When `value` changes:

1. React first re-renders with the **old** deferred value (fast, because the slow part can be skipped).
2. Then, in the background, React re-renders with the **new** value.
3. If `value` changes again before step 2 finishes, React drops that background render and starts again with the latest value.

So `deferredValue` "lags behind" `value` while React is busy.

## Example: search results

```jsx
function Search() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;

  return (
    <>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <div style={{ opacity: isStale ? 0.5 : 1 }}>
        <SlowList query={deferredQuery} />
      </div>
    </>
  );
}

const SlowList = memo(function SlowList({ query }) { ... });
```

### Important: wrap the slow child in `React.memo`

The first (urgent) render passes the **same** old `deferredQuery` to `SlowList`. Only if `SlowList` is memoised can React **skip** it. Without `memo`, the slow component re-renders anyway and you gain nothing.

## Showing a "stale" indicator

There is no `isPending`. Compare the two values yourself:

```jsx
const isStale = value !== deferredValue;
```

## With Suspense

If the component using the deferred value suspends (lazy data loading), React keeps showing the **old results** instead of the Suspense fallback. The user sees stale content (dimmed) rather than a spinner on every keystroke.

## useDeferredValue vs useTransition

| | `useDeferredValue` | `useTransition` |
|---|---|---|
| Wraps | A value | A state update |
| Use when | The value comes from props, a parent or a library | You own the `setState` call |
| Pending flag | Compare `value !== deferred` | `isPending` |

Both use the same concurrent rendering mechanism.

## useDeferredValue vs debounce/throttle

| | Debounce / throttle | `useDeferredValue` |
|---|---|---|
| Delay | Fixed (e.g. 300ms) | None; adapts to device speed |
| Interruptible | No | Yes |
| Good for | Limiting network requests | Expensive rendering |

On a fast device, the deferred render happens almost immediately. On a slow device, it waits only as long as needed.

You can still debounce API calls and use `useDeferredValue` for rendering, together.

## React 19: initial value

```jsx
const deferred = useDeferredValue(query, '');
```

On the first render, React uses `''`, then renders again in the background with the real `query`. Useful to show something fast on mount.

## Limitations

- The value should be a primitive or an object created **outside** render. A new object each render means it's always "different", causing extra background renders.
- Doesn't reduce work; it reorders it.
- Doesn't prevent network requests. Each value can still trigger a fetch.

## Run the demo

```bash
npm install
npm run dev
```

Compare typing in 1a and 1b, drag the slider in 2, and search in 3 to see old results stay visible.
