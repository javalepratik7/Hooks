import { useState } from 'react';

// 1. Basic counter
function Counter() {
  const [count, setCount] = useState(0);

  const addThree = () => {
    // Functional updates: each one uses the latest value, so this adds 3.
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setCount((c) => c + 1);
  };

  const addThreeWrong = () => {
    // All three read the same stale `count`, so this adds only 1.
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  };

  return (
    <section>
      <h2>1. Counter + functional update</h2>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={addThree}>+3 (functional)</button>
      <button onClick={addThreeWrong}>+3 (stale, adds 1)</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </section>
  );
}

// 2. Object state: you must copy the old object, React does not merge.
function ProfileForm() {
  const [form, setForm] = useState({ name: '', email: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <section>
      <h2>2. Object state (controlled form)</h2>
      <input name="name" placeholder="Name" value={form.name} onChange={handleChange} />
      <input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
      <pre>{JSON.stringify(form, null, 2)}</pre>
    </section>
  );
}

// 3. Array state: never mutate (push/splice). Create a new array.
function TodoList() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');

  const addTodo = () => {
    if (!text.trim()) return;
    setTodos((prev) => [...prev, { id: Date.now(), text, done: false }]);
    setText('');
  };

  const toggle = (id) =>
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const remove = (id) => setTodos((prev) => prev.filter((t) => t.id !== id));

  return (
    <section>
      <h2>3. Array state (todo list)</h2>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="New todo" />
      <button onClick={addTodo}>Add</button>
      <ul>
        {todos.map((t) => (
          <li key={t.id}>
            <span
              onClick={() => toggle(t.id)}
              style={{ textDecoration: t.done ? 'line-through' : 'none', cursor: 'pointer' }}
            >
              {t.text}
            </span>{' '}
            <button onClick={() => remove(t.id)}>x</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

// 4. Lazy initialisation: the function runs only on the first render.
function LazyInit() {
  const [saved, setSaved] = useState(() => {
    console.log('Reading localStorage (runs once)');
    return localStorage.getItem('demo-note') ?? '';
  });

  const handleChange = (e) => {
    setSaved(e.target.value);
    localStorage.setItem('demo-note', e.target.value);
  };

  return (
    <section>
      <h2>4. Lazy initial state</h2>
      <input value={saved} onChange={handleChange} placeholder="Saved in localStorage" />
      <p>Refresh the page: the text stays.</p>
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useState</h1>
      <Counter />
      <ProfileForm />
      <TodoList />
      <LazyInit />
    </>
  );
}
