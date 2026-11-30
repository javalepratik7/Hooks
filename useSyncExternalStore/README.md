# useSyncExternalStore

> Subscribes safely to data that lives outside React.

## Syntax

```jsx
const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?);
```

| Argument | Meaning |
|---|---|
| `subscribe(callback)` | Start listening; call `callback` when data changes; **return an unsubscribe function** |
| `getSnapshot()` | Return the current value |
| `getServerSnapshot()` | Value to use during SSR and hydration (optional, required for SSR) |

## What is an "external store"?

Any data source **not** managed by React state:
- Browser APIs: `navigator.onLine`, `window.innerWidth`, `matchMedia`, `localStorage`, `document.visibilityState`
- Global stores: Redux, Zustand, MobX, a plain JS object with listeners
- Third-party libraries that emit events

## Why not `useState` + `useEffect`?

The old pattern:

```jsx
const [online, setOnline] = useState(navigator.onLine);
useEffect(() => {
  const update = () => setOnline(navigator.onLine);
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  return () => { ... };
}, []);
```

Problems:
1. **Tearing:** with concurrent rendering, React can pause in the middle of a render. If the store changes during that pause, some components show the old value and others the new one in the same frame.
2. A gap between first render and subscription where updates can be missed.
3. More code, and hard to get right for SSR.

`useSyncExternalStore` forces a consistent, synchronous read, so all components see the same value.

## Example: online status

```jsx
function subscribe(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

function useOnlineStatus() {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true      // server: assume online
  );
}
```

## Example: tiny global store

```jsx
function createStore(initial) {
  let state = initial;
  const listeners = new Set();
  return {
    getState: () => state,
    setState: fn => { state = fn(state); listeners.forEach(l => l()); },
    subscribe: l => { listeners.add(l); return () => listeners.delete(l); },
  };
}

const store = createStore({ count: 0 });

function useStore(selector) {
  return useSyncExternalStore(store.subscribe, () => selector(store.getState()));
}

const count = useStore(s => s.count);   // re-renders only when count changes
```

This is roughly how **Zustand** and **React-Redux** (`useSelector`) work internally.

## Rules

### 1. `getSnapshot` must return a cached / stable value
If the store hasn't changed, it must return the **same reference**. Returning a new object each call causes an infinite loop.

```jsx
// Wrong: new object every call
() => ({ width: window.innerWidth })

// Right: primitive
() => window.innerWidth
```

### 2. Define `subscribe` outside the component (or memoise it)
If `subscribe` is a new function every render, React unsubscribes and re-subscribes every render.

### 3. Store data must be immutable
Mutating the store and returning the same object means React won't see a change.

## Selectors

Selecting a slice (`s => s.user`) means the component only re-renders when **that slice** changes, unlike Context, which re-renders all consumers. For selectors that return new objects, use `useSyncExternalStoreWithSelector` from the `use-sync-external-store` package (with an equality function).

## When to use it

- Writing a state management library or a custom global store.
- Reading browser APIs that change over time.
- Integrating non-React code that emits change events.

In everyday app code, you'll mostly use it **indirectly** through Redux, Zustand, TanStack Query, etc.

## Run the demo

```bash
npm install
npm run dev
```

The demo covers online status, window width, a mini global store with selectors, and `localStorage` synced across tabs.
