import { memo, Suspense, use, useDeferredValue, useMemo, useState } from 'react';

// Slow component: must be memo() so React can skip it when the deferred value hasn't changed
const SlowResults = memo(function SlowResults({ query }) {
  const items = [];
  for (let i = 0; i < 300; i++) {
    const start = performance.now();
    while (performance.now() - start < 0.6) {} // slow down each item
    items.push(<li key={i}>{query ? `${query} result ${i + 1}` : `Item ${i + 1}`}</li>);
  }
  return <ul style={{ maxHeight: 200, overflow: 'auto' }}>{items}</ul>;
});

// 1. Without deferring: input lags
function WithoutDeferred() {
  const [text, setText] = useState('');
  return (
    <section>
      <h2>1a. Without useDeferredValue (typing lags)</h2>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type fast..." />
      <SlowResults query={text} />
    </section>
  );
}

// 1b. With deferring: input is instant, list catches up
function WithDeferred() {
  const [text, setText] = useState('');
  const deferredText = useDeferredValue(text);
  const isStale = text !== deferredText;

  return (
    <section>
      <h2>1b. With useDeferredValue (typing stays smooth)</h2>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type fast..." />
      {isStale && <span> Updating...</span>}
      <div style={{ opacity: isStale ? 0.5 : 1, transition: 'opacity 0.2s' }}>
        <SlowResults query={deferredText} />
      </div>
    </section>
  );
}

// 2. Value from props: the child defers a value it doesn't control
const SlowChart = memo(function SlowChart({ points }) {
  const start = performance.now();
  while (performance.now() - start < 120) {}
  return (
    <svg width="100%" height="100" viewBox={`0 0 ${points.length} 100`} preserveAspectRatio="none">
      <polyline fill="none" stroke="#2563eb" strokeWidth="1" points={points.map((y, x) => `${x},${100 - y}`).join(' ')} />
    </svg>
  );
});

function Chart({ points }) {
  const deferredPoints = useDeferredValue(points);
  return <SlowChart points={deferredPoints} />;
}

function SliderDemo() {
  const [freq, setFreq] = useState(5);
  // useMemo keeps the array reference stable, otherwise the deferred value
  // would look "new" on every render and memo() could never skip SlowChart
  const points = useMemo(
    () => Array.from({ length: 200 }, (_, x) => 50 + 40 * Math.sin((x / 200) * freq * Math.PI)),
    [freq]
  );

  return (
    <section>
      <h2>2. Deferring a prop (drag the slider)</h2>
      <input type="range" min="1" max="30" value={freq} onChange={(e) => setFreq(Number(e.target.value))} />
      <span> Frequency: {freq}</span>
      <Chart points={points} />
    </section>
  );
}

// 3. With Suspense: show stale results instead of a fallback
const cache = new Map();
function fetchResults(query) {
  if (!cache.has(query)) {
    cache.set(
      query,
      new Promise((resolve) =>
        setTimeout(() => resolve(['Apple', 'Banana', 'Cherry', 'Mango', 'Orange'].filter((f) => f.toLowerCase().includes(query.toLowerCase()))), 800)
      )
    );
  }
  return cache.get(query);
}

function FruitResults({ query }) {
  const results = use(fetchResults(query));
  if (!results.length) return <p>No matches for "{query}"</p>;
  return (
    <ul>
      {results.map((r) => (
        <li key={r}>{r}</li>
      ))}
    </ul>
  );
}

function SuspenseDemo() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;

  return (
    <section>
      <h2>3. With Suspense (old results stay visible)</h2>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search fruit" />
      <Suspense fallback={<p>Loading...</p>}>
        <div style={{ opacity: isStale ? 0.5 : 1 }}>
          <FruitResults query={deferredQuery} />
        </div>
      </Suspense>
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useDeferredValue</h1>
      <WithoutDeferred />
      <WithDeferred />
      <SliderDemo />
      <SuspenseDemo />
    </>
  );
}
