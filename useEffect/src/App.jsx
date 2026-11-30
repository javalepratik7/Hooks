import { useEffect, useState } from 'react';

// 1. Dependency array variations (open the console)
function DependencyDemo() {
  const [count, setCount] = useState(0);
  const [other, setOther] = useState(0);

  useEffect(() => {
    console.log('No array: runs after EVERY render');
  });

  useEffect(() => {
    console.log('Empty array: runs once after mount');
    return () => console.log('Empty array cleanup: runs on unmount');
  }, []);

  useEffect(() => {
    console.log('[count]: runs when count changes ->', count);
  }, [count]);

  return (
    <section>
      <h2>1. Dependency array (see console)</h2>
      <button onClick={() => setCount((c) => c + 1)}>count: {count}</button>
      <button onClick={() => setOther((o) => o + 1)}>other: {other}</button>
    </section>
  );
}

// 2. Fetching data with AbortController + race condition handling
function UserFetcher() {
  const [userId, setUserId] = useState(1);
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');

    fetch(`https://jsonplaceholder.typicode.com/users/${userId}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((data) => {
        setUser(data);
        setStatus('success');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });

    // Cleanup cancels the old request when userId changes or on unmount
    return () => controller.abort();
  }, [userId]);

  return (
    <section>
      <h2>2. Fetch with cleanup</h2>
      {[1, 2, 3, 4, 5].map((id) => (
        <button key={id} onClick={() => setUserId(id)} disabled={id === userId}>
          User {id}
        </button>
      ))}
      <p>Status: {status}</p>
      {user && status === 'success' && (
        <p>
          {user.name} - {user.email}
        </p>
      )}
    </section>
  );
}

// 3. Timer with cleanup
function Timer() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((s) => s + 1); // functional update avoids a stale `seconds`
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  return (
    <section>
      <h2>3. Interval with cleanup</h2>
      <p>{seconds}s</p>
      <button onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Start'}</button>
      <button onClick={() => setSeconds(0)}>Reset</button>
    </section>
  );
}

// 4. Event listener + syncing with document title
function WindowWidth() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    document.title = `Width: ${width}px`;
  }, [width]);

  return (
    <section>
      <h2>4. Event listener + document title</h2>
      <p>Window width: {width}px (resize the window, check the tab title)</p>
    </section>
  );
}

// 5. Debounced search
function DebouncedSearch() {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const id = setTimeout(() => setDebounced(query), 500);
    return () => clearTimeout(id); // each keystroke cancels the previous timer
  }, [query]);

  return (
    <section>
      <h2>5. Debounce</h2>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type..." />
      <p>Debounced value (500ms): {debounced}</p>
    </section>
  );
}

export default function App() {
  const [show, setShow] = useState(true);
  return (
    <>
      <h1>useEffect</h1>
      <button onClick={() => setShow((s) => !s)}>{show ? 'Unmount' : 'Mount'} dependency demo</button>
      {show && <DependencyDemo />}
      <UserFetcher />
      <Timer />
      <WindowWidth />
      <DebouncedSearch />
    </>
  );
}
