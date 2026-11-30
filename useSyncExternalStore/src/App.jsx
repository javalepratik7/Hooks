import { useCallback, useState, useSyncExternalStore } from 'react';

// ---------------------------------------------------------------
// 1. Browser API: online / offline status
// ---------------------------------------------------------------
function subscribeOnline(callback) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

function useOnlineStatus() {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine, // client snapshot
    () => true // server snapshot (SSR)
  );
}

function OnlineDemo() {
  const online = useOnlineStatus();
  return (
    <section>
      <h2>1. Online status (browser API)</h2>
      <p>{online ? '✅ Online' : '❌ Offline'}</p>
      <small>DevTools → Network → set "Offline" to test.</small>
    </section>
  );
}

// ---------------------------------------------------------------
// 2. Window width (subscribe to resize)
// ---------------------------------------------------------------
function subscribeResize(callback) {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}

function useWindowWidth() {
  return useSyncExternalStore(subscribeResize, () => window.innerWidth, () => 1024);
}

function WidthDemo() {
  const width = useWindowWidth();
  return (
    <section>
      <h2>2. Window width</h2>
      <p>
        {width}px → {width < 640 ? 'mobile' : width < 1024 ? 'tablet' : 'desktop'}
      </p>
    </section>
  );
}

// ---------------------------------------------------------------
// 3. A tiny global store (like a mini Zustand)
// ---------------------------------------------------------------
function createStore(initialState) {
  let state = initialState;
  const listeners = new Set();

  return {
    getState: () => state,
    setState: (updater) => {
      state = typeof updater === 'function' ? updater(state) : updater;
      listeners.forEach((l) => l());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

const cartStore = createStore({ items: [], user: 'Guest' });

// Selector: component re-renders only when the selected slice changes
function useCartStore(selector) {
  return useSyncExternalStore(cartStore.subscribe, () => selector(cartStore.getState()));
}

let headerRenders = 0;
function CartHeader() {
  const count = useCartStore((s) => s.items.length);
  headerRenders++;
  return (
    <p>
      🛒 {count} items <small>(header renders: {headerRenders})</small>
    </p>
  );
}

let userRenders = 0;
function UserBadge() {
  const user = useCartStore((s) => s.user);
  userRenders++;
  return (
    <p>
      👤 {user} <small>(badge renders: {userRenders} - doesn't change when adding items)</small>
    </p>
  );
}

function CartActions() {
  const [name, setName] = useState('');
  return (
    <div>
      <button onClick={() => cartStore.setState((s) => ({ ...s, items: [...s.items, 'item'] }))}>Add item</button>
      <button onClick={() => cartStore.setState((s) => ({ ...s, items: [] }))}>Clear</button>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New user name" />
      <button onClick={() => name && cartStore.setState((s) => ({ ...s, user: name }))}>Set user</button>
    </div>
  );
}

function StoreDemo() {
  return (
    <section>
      <h2>3. Global store with selectors (no Provider needed)</h2>
      <CartHeader />
      <UserBadge />
      <CartActions />
    </section>
  );
}

// ---------------------------------------------------------------
// 4. localStorage synced across tabs
// ---------------------------------------------------------------
function useLocalStorage(key, initial) {
  // useCallback: a new subscribe function each render would re-subscribe every render
  const subscribe = useCallback(
    (callback) => {
      const onStorage = (e) => e.key === key && callback();
      window.addEventListener('storage', onStorage); // fires in OTHER tabs
      window.addEventListener('local-storage', callback); // our own event for this tab
      return () => {
        window.removeEventListener('storage', onStorage);
        window.removeEventListener('local-storage', callback);
      };
    },
    [key]
  );

  // Return the raw string: strings are compared by value, so the snapshot is stable
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(key));
  const value = raw === null ? initial : JSON.parse(raw);

  const setValue = (next) => {
    localStorage.setItem(key, JSON.stringify(next));
    window.dispatchEvent(new Event('local-storage'));
  };

  return [value, setValue];
}

function LocalStorageDemo() {
  const [note, setNote] = useLocalStorage('sync-note', '');
  return (
    <section>
      <h2>4. localStorage synced across tabs</h2>
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Open this page in 2 tabs" />
      <p>Saved: {note || '(empty)'}</p>
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useSyncExternalStore</h1>
      <OnlineDemo />
      <WidthDemo />
      <StoreDemo />
      <LocalStorageDemo />
    </>
  );
}
