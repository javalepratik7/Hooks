# useDebugValue

> Adds a readable label to a custom hook in React DevTools.

## Syntax

```jsx
useDebugValue(value);
useDebugValue(value, formatFn);
```

| Argument | Meaning |
|---|---|
| `value` | What DevTools shows next to the hook name |
| `formatFn` | Optional. Called **only when DevTools inspects** the component; returns the display value |

It returns nothing and has **no effect on your app**. It's purely a debugging aid.

## Where it shows up

React DevTools → **Components** tab → select a component → **hooks** section.

Without `useDebugValue`:
```
OnlineStatus
  SyncExternalStore: true
```

With `useDebugValue(online ? 'Online' : 'Offline')`:
```
OnlineStatus: "Online"
  SyncExternalStore: true
```

## Example

```jsx
function useOnlineStatus() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);
  useDebugValue(online ? 'Online' : 'Offline');
  return online;
}
```

## Deferring expensive formatting

If building the label is costly (formatting dates, serialising big objects), pass a formatter. It runs only when someone actually inspects the hook in DevTools, not on every render.

```jsx
useDebugValue(date, d => d.toLocaleString());
```

## Rules and tips

- Only useful inside **custom hooks**. In a component, DevTools already shows state directly.
- Don't add it to every hook. The React docs recommend it mainly for hooks in **shared libraries** or hooks with complex internal state that's hard to read in DevTools.
- Has no effect in production apps that don't use DevTools; the call itself is very cheap.
- It's a normal hook: follow the rules of hooks (top level, not in conditions).

## Good candidates

- `useAuth` → `"Logged in as Pratik"`
- `useFetch` → `"success @ 10:42"`
- `useMediaQuery` → `"(max-width: 600px): true"`
- `useFeatureFlag` → `"newCheckout: on"`
- Library hooks used across a big codebase

## Run the demo

```bash
npm install
npm run dev
```

Install the React DevTools browser extension, open the **Components** tab, and select `StatusBadge`, `UserCard` and `Counter` to see the labels.
