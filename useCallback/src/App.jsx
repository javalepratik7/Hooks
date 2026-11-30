import { memo, useCallback, useEffect, useRef, useState } from 'react';

// Shows how many times a child has rendered
function useRenderCount() {
  const count = useRef(0);
  count.current += 1;
  return count.current;
}

// 1. memo child + callback prop
const TodoItem = memo(function TodoItem({ todo, onToggle, onDelete }) {
  const renders = useRenderCount();
  return (
    <li>
      <span
        onClick={() => onToggle(todo.id)}
        style={{ cursor: 'pointer', textDecoration: todo.done ? 'line-through' : 'none' }}
      >
        {todo.text}
      </span>{' '}
      <button onClick={() => onDelete(todo.id)}>x</button>
      <small> (rendered {renders}x)</small>
    </li>
  );
});

function TodoList({ useStableCallbacks }) {
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn useCallback', done: false },
    { id: 2, text: 'Practice interview questions', done: false },
    { id: 3, text: 'Build a project', done: false },
  ]);
  const [input, setInput] = useState('');

  // Stable: same function every render (no deps because we use functional updates)
  const stableToggle = useCallback((id) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }, []);
  const stableDelete = useCallback((id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Unstable: new functions every render
  const newToggle = (id) => setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const newDelete = (id) => setTodos((prev) => prev.filter((t) => t.id !== id));

  const onToggle = useStableCallbacks ? stableToggle : newToggle;
  const onDelete = useStableCallbacks ? stableDelete : newDelete;

  return (
    <section>
      <h2>{useStableCallbacks ? 'With useCallback' : 'Without useCallback'}</h2>
      <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type here..." />
      <p>
        Type in the box. {useStableCallbacks ? 'Items do NOT re-render.' : 'Every item re-renders on each key.'}
      </p>
      <ul>
        {todos.map((t) => (
          <TodoItem key={t.id} todo={t} onToggle={onToggle} onDelete={onDelete} />
        ))}
      </ul>
    </section>
  );
}

// 2. Function as an effect dependency
function SearchResults() {
  const [query, setQuery] = useState('react');
  const [theme, setTheme] = useState('light');
  const [log, setLog] = useState([]);

  const fetchResults = useCallback(() => {
    setLog((l) => [...l.slice(-4), `fetching "${query}"`]);
  }, [query]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]); // runs only when query changes, not on theme change

  return (
    <section>
      <h2>2. Callback as effect dependency</h2>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <button onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}>Theme: {theme}</button>
      <ul>
        {log.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
    </section>
  );
}

// 3. Custom hook returning stable functions
function useCounter(initial = 0) {
  const [count, setCount] = useState(initial);
  const increment = useCallback(() => setCount((c) => c + 1), []);
  const decrement = useCallback(() => setCount((c) => c - 1), []);
  const reset = useCallback(() => setCount(initial), [initial]);
  return { count, increment, decrement, reset };
}

const Controls = memo(function Controls({ increment, decrement, reset }) {
  const renders = useRenderCount();
  return (
    <div>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>Reset</button>
      <small> Controls rendered {renders}x</small>
    </div>
  );
});

function CounterDemo() {
  const { count, increment, decrement, reset } = useCounter(0);
  return (
    <section>
      <h2>3. Custom hook with stable callbacks</h2>
      <p>Count: {count}</p>
      <Controls increment={increment} decrement={decrement} reset={reset} />
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useCallback</h1>
      <p>Note: render counts double in development because of Strict Mode.</p>
      <TodoList useStableCallbacks={false} />
      <TodoList useStableCallbacks={true} />
      <SearchResults />
      <CounterDemo />
    </>
  );
}
