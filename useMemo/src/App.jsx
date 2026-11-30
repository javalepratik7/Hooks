import { memo, useEffect, useMemo, useState } from 'react';

// Fake expensive work
function slowFilter(items, query) {
  const start = performance.now();
  while (performance.now() - start < 200) {} // block for 200ms
  return items.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()));
}

const allProducts = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  name: `Product ${i + 1}`,
  price: Math.round(Math.random() * 5000),
}));

// 1. Caching an expensive calculation
function WithoutMemo() {
  const [query, setQuery] = useState('');
  const [dark, setDark] = useState(false);
  const filtered = slowFilter(allProducts, query); // runs on EVERY render
  return <FilterUI {...{ query, setQuery, dark, setDark, filtered, memoised: false }} />;
}

function WithMemo() {
  const [query, setQuery] = useState('');
  const [dark, setDark] = useState(false);
  const filtered = useMemo(() => slowFilter(allProducts, query), [query]); // only when query changes
  return <FilterUI {...{ query, setQuery, dark, setDark, filtered, memoised: true }} />;
}

function FilterUI({ query, setQuery, dark, setDark, filtered, memoised }) {
  return (
    <section style={{ background: dark ? '#222' : '#fff', color: dark ? '#fff' : '#000' }}>
      <h2>{memoised ? 'With useMemo' : 'Without useMemo'}</h2>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter products" />
      <button onClick={() => setDark((d) => !d)}>Toggle theme</button>
      <p>
        {filtered.length} results.{' '}
        {memoised ? 'Theme toggle is instant.' : 'Theme toggle lags (filter re-runs).'}
      </p>
    </section>
  );
}

// 2. Keeping an object reference stable for a memo child
const ChartSettings = memo(function ChartSettings({ options }) {
  console.log('ChartSettings rendered with', options);
  return <p>Chart type: {options.type}, color: {options.color}</p>;
});

function StableReference() {
  const [count, setCount] = useState(0);
  const [color, setColor] = useState('blue');

  // Without useMemo this object is new every render, so memo() would not help
  const options = useMemo(() => ({ type: 'bar', color }), [color]);

  return (
    <section>
      <h2>2. Stable object for React.memo (see console)</h2>
      <button onClick={() => setCount((c) => c + 1)}>Unrelated count: {count}</button>
      <button onClick={() => setColor((c) => (c === 'blue' ? 'red' : 'blue'))}>Toggle color</button>
      <ChartSettings options={options} />
    </section>
  );
}

// 3. Stable dependency for useEffect
function EffectDependency() {
  const [page, setPage] = useState(1);
  const [, forceRender] = useState(0);
  const [log, setLog] = useState([]);

  const params = useMemo(() => ({ page, limit: 10 }), [page]);

  useEffect(() => {
    setLog((l) => [...l.slice(-4), `fetch page=${params.page}`]);
  }, [params]);

  return (
    <section>
      <h2>3. Stable effect dependency</h2>
      <button onClick={() => setPage((p) => p + 1)}>Next page</button>
      <button onClick={() => forceRender((n) => n + 1)}>Re-render (no fetch)</button>
      <ul>
        {log.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
    </section>
  );
}

// 4. Derived data: sort + total
function CartSummary() {
  const [sortBy, setSortBy] = useState('price');
  const [note, setNote] = useState('');

  const sorted = useMemo(() => {
    console.log('Sorting...');
    return [...allProducts.slice(0, 8)].sort((a, b) =>
      sortBy === 'price' ? a.price - b.price : a.name.localeCompare(b.name)
    );
  }, [sortBy]);

  const total = useMemo(() => sorted.reduce((s, p) => s + p.price, 0), [sorted]);

  return (
    <section>
      <h2>4. Sort + total</h2>
      <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
        <option value="price">Price</option>
        <option value="name">Name</option>
      </select>
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Typing here won't re-sort" />
      <ul>
        {sorted.map((p) => (
          <li key={p.id}>
            {p.name} - ₹{p.price}
          </li>
        ))}
      </ul>
      <p>Total: ₹{total}</p>
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useMemo</h1>
      <WithoutMemo />
      <WithMemo />
      <StableReference />
      <EffectDependency />
      <CartSummary />
    </>
  );
}
