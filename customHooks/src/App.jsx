import { useRef, useState } from 'react';
import {
  useDebounce,
  useFetch,
  useIntersectionObserver,
  useInterval,
  useLocalStorage,
  useMediaQuery,
  useOnClickOutside,
  usePrevious,
  useToggle,
  useWindowSize,
} from './hooks';

// 1. useToggle
function ToggleDemo() {
  const [showPassword, toggleShowPassword] = useToggle(false);
  return (
    <section>
      <h2>1. useToggle</h2>
      <input type={showPassword ? 'text' : 'password'} defaultValue="secret123" />
      <button onClick={toggleShowPassword}>{showPassword ? 'Hide' : 'Show'} password</button>
    </section>
  );
}

// 2. useDebounce + 3. useFetch: search users only after typing stops
function SearchDemo() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 500);
  const { data, loading, error, refetch } = useFetch(
    debouncedQuery ? `https://jsonplaceholder.typicode.com/users?name_like=${encodeURIComponent(debouncedQuery)}` : 'https://jsonplaceholder.typicode.com/users'
  );

  const users = (data ?? []).filter((u) => u.name.toLowerCase().includes(debouncedQuery.toLowerCase()));

  return (
    <section>
      <h2>2 + 3. useDebounce + useFetch</h2>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search users by name" />
      <button onClick={refetch}>Refetch</button>
      <p>
        Typed: "{query}" | Debounced (500ms): "{debouncedQuery}"
      </p>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error.message}</p>}
      {!loading && (
        <ul>
          {users.map((u) => (
            <li key={u.id}>{u.name}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

// 4. useLocalStorage
function LocalStorageDemo() {
  const [name, setName, removeName] = useLocalStorage('custom-hooks-name', '');
  return (
    <section>
      <h2>4. useLocalStorage</h2>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      <button onClick={removeName}>Clear</button>
      <p>Refresh the page: "{name}" is still here.</p>
    </section>
  );
}

// 5. usePrevious
function PreviousDemo() {
  const [count, setCount] = useState(0);
  const prev = usePrevious(count);
  return (
    <section>
      <h2>5. usePrevious</h2>
      <p>
        Now: {count} | Before: {prev ?? '-'}
      </p>
      <button onClick={() => setCount((c) => c + 1)}>+1</button>
      <button onClick={() => setCount((c) => c + 10)}>+10</button>
    </section>
  );
}

// 6. useOnClickOutside
function DropdownDemo() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  useOnClickOutside(menuRef, () => setOpen(false));

  return (
    <section>
      <h2>6. useOnClickOutside</h2>
      <div ref={menuRef} style={{ display: 'inline-block', position: 'relative' }}>
        <button onClick={() => setOpen((o) => !o)}>Menu ▾</button>
        {open && (
          <ul style={{ position: 'absolute', background: '#fff', border: '1px solid #ccc', listStyle: 'none', padding: 8, margin: 0, zIndex: 1 }}>
            <li>Profile</li>
            <li>Settings</li>
            <li>Logout</li>
          </ul>
        )}
      </div>
      <p>Open the menu, then click anywhere else to close it.</p>
    </section>
  );
}

// 7. useWindowSize + 8. useMediaQuery
function ResponsiveDemo() {
  const { width, height } = useWindowSize();
  const isMobile = useMediaQuery('(max-width: 640px)');
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');

  return (
    <section>
      <h2>7 + 8. useWindowSize + useMediaQuery</h2>
      <p>
        Window: {width} x {height}px
      </p>
      <p>Mobile layout: {isMobile ? 'yes' : 'no'} | OS prefers dark: {prefersDark ? 'yes' : 'no'}</p>
    </section>
  );
}

// 9. useInterval
function IntervalDemo() {
  const [count, setCount] = useState(0);
  const [delay, setDelay] = useState(1000);
  const [running, toggleRunning] = useToggle(true);

  // Reads `count` directly: no stale closure because useInterval keeps the latest callback
  useInterval(() => setCount(count + 1), running ? delay : null);

  return (
    <section>
      <h2>9. useInterval</h2>
      <p>Count: {count}</p>
      <button onClick={toggleRunning}>{running ? 'Pause' : 'Resume'}</button>
      <label>
        Delay:{' '}
        <input type="number" step="100" min="100" value={delay} onChange={(e) => setDelay(Number(e.target.value))} /> ms
      </label>
    </section>
  );
}

// 10. useIntersectionObserver: infinite scroll
function InfiniteScrollDemo() {
  const [items, setItems] = useState(() => Array.from({ length: 10 }, (_, i) => i + 1));
  const [sentinelRef, isVisible] = useIntersectionObserver({ rootMargin: '50px' });

  // Load more whenever the sentinel becomes visible
  useInterval(
    () => setItems((prev) => [...prev, ...Array.from({ length: 10 }, (_, i) => prev.length + i + 1)]),
    isVisible && items.length < 100 ? 300 : null
  );

  return (
    <section>
      <h2>10. useIntersectionObserver (infinite scroll)</h2>
      <div style={{ height: 200, overflowY: 'auto', border: '1px solid #ccc' }}>
        {items.map((n) => (
          <p key={n} style={{ margin: 0, padding: '6px 8px', borderBottom: '1px solid #eee' }}>
            Item {n}
          </p>
        ))}
        <div ref={sentinelRef} style={{ padding: 8 }}>
          {items.length < 100 ? 'Loading more...' : 'No more items'}
        </div>
      </div>
      <p>Loaded {items.length} items. Scroll inside the box.</p>
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>Custom Hooks</h1>
      <ToggleDemo />
      <SearchDemo />
      <LocalStorageDemo />
      <PreviousDemo />
      <DropdownDemo />
      <ResponsiveDemo />
      <IntervalDemo />
      <InfiniteScrollDemo />
    </>
  );
}
