import { useDebugValue, useEffect, useState, useSyncExternalStore } from 'react';

// Open React DevTools → Components tab → select a component
// to see the labels these hooks add next to their names.

// 1. Simple label
function subscribeOnline(cb) {
  window.addEventListener('online', cb);
  window.addEventListener('offline', cb);
  return () => {
    window.removeEventListener('online', cb);
    window.removeEventListener('offline', cb);
  };
}

function useOnlineStatus() {
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine);

  useDebugValue(online ? 'Online' : 'Offline'); // DevTools: OnlineStatus: "Online"
  return online;
}

// 2. Formatted label (formatter runs only when DevTools inspects the hook)
function useFetch(url) {
  const [state, setState] = useState({ status: 'idle', data: null, error: null, fetchedAt: null });

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, status: 'loading' }));
    fetch(url, { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => setState({ status: 'success', data, error: null, fetchedAt: new Date() }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', data: null, error, fetchedAt: new Date() });
      });
    return () => controller.abort();
  }, [url]);

  useDebugValue(state, (s) =>
    s.fetchedAt ? `${s.status} @ ${s.fetchedAt.toLocaleTimeString()}` : s.status
  );

  return state;
}

// 3. Object label: DevTools shows it as an expandable object
function useCounter(initial = 0, step = 1) {
  const [count, setCount] = useState(initial);
  useDebugValue({ count, step });
  return {
    count,
    increment: () => setCount((c) => c + step),
    decrement: () => setCount((c) => c - step),
  };
}

function StatusBadge() {
  const online = useOnlineStatus();
  return <p>{online ? '✅ Online' : '❌ Offline'}</p>;
}

function UserCard() {
  const { status, data } = useFetch('https://jsonplaceholder.typicode.com/users/1');
  if (status !== 'success') return <p>Status: {status}</p>;
  return (
    <p>
      {data.name} ({data.email})
    </p>
  );
}

function Counter() {
  const { count, increment, decrement } = useCounter(0, 5);
  return (
    <div>
      <button onClick={decrement}>-5</button> {count} <button onClick={increment}>+5</button>
    </div>
  );
}

export default function App() {
  return (
    <>
      <h1>useDebugValue</h1>
      <p>
        Install React DevTools, open <b>Components</b>, and click each component below to see the custom hook labels.
      </p>
      <section>
        <h2>1. useOnlineStatus → "Online" / "Offline"</h2>
        <StatusBadge />
      </section>
      <section>
        <h2>2. useFetch → "success @ 10:42:01" (formatted lazily)</h2>
        <UserCard />
      </section>
      <section>
        <h2>3. useCounter → {'{ count, step }'}</h2>
        <Counter />
      </section>
    </>
  );
}
