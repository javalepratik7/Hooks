# useTransition

> Marks state updates as non-urgent and gives you a pending flag.

## Syntax

```jsx
const [isPending, startTransition] = useTransition();

startTransition(() => {
  setSomeState(newValue);   // this update is a "transition"
});
```

| Part | Meaning |
|---|---|
| `isPending` | `true` while the transition is still rendering |
| `startTransition(fn)` | Runs `fn`; state updates inside it are low priority |

## The idea: urgent vs non-urgent updates

| Urgent | Non-urgent (transition) |
|---|---|
| Typing, clicking, pressing | Showing filtered results, switching to a heavy tab, navigating |
| User expects instant feedback | A short delay is fine |

Before React 18, all updates were urgent. A slow render (e.g. a big list) **blocked** the input, so typing felt laggy.

With transitions, React:
1. Renders urgent updates first (the input shows the new character).
2. Renders the transition in the background.
3. **Interrupts** the transition if a new urgent update arrives, and restarts with the latest value.
4. Keeps showing the old UI until the new one is ready (instead of a loading fallback).

## Example: search

```jsx
function Search() {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleChange = e => {
    setInput(e.target.value);              // urgent
    startTransition(() => {
      setQuery(e.target.value);            // can wait
    });
  };

  return (
    <>
      <input value={input} onChange={handleChange} />
      {isPending && <Spinner />}
      <SlowResults query={query} />
    </>
  );
}
```

Notice there are **two** pieces of state: one for the input (must be urgent) and one for the results. You can't put a controlled input's value inside a transition.

## Example: tabs

```jsx
const selectTab = next => startTransition(() => setTab(next));
```

If the user clicks a slow tab and then another tab, React drops the slow render and shows the new tab right away.

## Transitions and Suspense

If a transition causes a component to suspend (lazy loading, data fetching with Suspense), React **keeps showing the old content** instead of the nearest `<Suspense>` fallback. That's how routers avoid flashing a full-page spinner on navigation.

## React 19: async transitions (Actions)

`startTransition` can take an **async** function. `isPending` stays `true` until it finishes.

```jsx
startTransition(async () => {
  const result = await saveName(name);
  startTransition(() => setSaved(result)); // updates after await need their own wrap
});
```

This is the basis of React 19 **Actions**, `useActionState`, and form `action` props.

## useTransition vs useDeferredValue

| | `useTransition` | `useDeferredValue` |
|---|---|---|
| You control | The **state update** (setter) | A **value** you receive |
| Gives `isPending` | ✅ | ❌ (compare values yourself) |
| Use when | You own the `setState` call | The value comes from props or a library |

## `startTransition` without the hook

`import { startTransition } from 'react'` works outside components (e.g. in a router or store), but you don't get `isPending`.

## Limitations

- The function passed to `startTransition` runs **synchronously**; only the state updates are marked.
- Not for controlled input values (they must update urgently).
- Doesn't make rendering faster; it makes the app **feel** responsive by prioritising.
- Updates in `setTimeout` inside the callback aren't marked as transitions.

## Run the demo

```bash
npm install
npm run dev
```

Type fast in both search boxes and compare. Then click "Posts" and quickly "Contact" in the tabs demo.
