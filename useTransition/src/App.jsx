import { memo, useState, useTransition } from 'react';

// A deliberately slow list: each item blocks for a moment while rendering
const SlowItem = ({ text }) => {
  const start = performance.now();
  while (performance.now() - start < 0.5) {} // 0.5ms per item
  return <li>{text}</li>;
};

const SlowList = memo(function SlowList({ query }) {
  const items = [];
  for (let i = 0; i < 400; i++) items.push(<SlowItem key={i} text={`${query || 'Item'} #${i + 1}`} />);
  return <ul style={{ maxHeight: 200, overflow: 'auto' }}>{items}</ul>;
});

// 1. Search: input stays responsive, list update is a transition
function SearchWithoutTransition() {
  const [query, setQuery] = useState('');
  return (
    <section>
      <h2>1a. Without transition (typing lags)</h2>
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type fast..." />
      <SlowList query={query} />
    </section>
  );
}

function SearchWithTransition() {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleChange = (e) => {
    setInput(e.target.value); // urgent: update the input now
    startTransition(() => {
      setQuery(e.target.value); // non-urgent: can be interrupted
    });
  };

  return (
    <section>
      <h2>1b. With useTransition (typing stays smooth)</h2>
      <input value={input} onChange={handleChange} placeholder="Type fast..." />
      {isPending && <span> Updating list...</span>}
      <div style={{ opacity: isPending ? 0.5 : 1 }}>
        <SlowList query={query} />
      </div>
    </section>
  );
}

// 2. Tabs: switching away from a slow tab is not blocked
function AboutTab() {
  return <p>Welcome! This tab is fast.</p>;
}
function PostsTab() {
  return <SlowList query="Post" />;
}
function ContactTab() {
  return <p>Email: hello@example.com</p>;
}

function TabButton({ active, onClick, children }) {
  return (
    <button onClick={onClick} style={{ fontWeight: active ? 'bold' : 'normal' }}>
      {children}
    </button>
  );
}

function TabsDemo() {
  const [tab, setTab] = useState('about');
  const [isPending, startTransition] = useTransition();

  const selectTab = (next) => {
    startTransition(() => setTab(next));
  };

  return (
    <section>
      <h2>2. Tabs (click Posts, then quickly click Contact)</h2>
      <TabButton active={tab === 'about'} onClick={() => selectTab('about')}>About</TabButton>
      <TabButton active={tab === 'posts'} onClick={() => selectTab('posts')}>Posts (slow)</TabButton>
      <TabButton active={tab === 'contact'} onClick={() => selectTab('contact')}>Contact</TabButton>
      {isPending && <span> Loading...</span>}
      <hr />
      {tab === 'about' && <AboutTab />}
      {tab === 'posts' && <PostsTab />}
      {tab === 'contact' && <ContactTab />}
    </section>
  );
}

// 3. React 19: async function in startTransition (an "Action")
function fakeSave(name) {
  return new Promise((resolve, reject) =>
    setTimeout(() => (name.trim() ? resolve(name) : reject(new Error('Name required'))), 1200)
  );
}

function AsyncActionDemo() {
  const [name, setName] = useState('');
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(async () => {
      try {
        const result = await fakeSave(name);
        startTransition(() => {
          setSaved(result);
          setError('');
        });
      } catch (e) {
        startTransition(() => setError(e.message));
      }
    });
  };

  return (
    <section>
      <h2>3. Async transition (React 19 Action)</h2>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
      <button onClick={handleSave} disabled={isPending}>
        {isPending ? 'Saving...' : 'Save'}
      </button>
      {saved && <p>Saved: {saved}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useTransition</h1>
      <SearchWithoutTransition />
      <SearchWithTransition />
      <TabsDemo />
      <AsyncActionDemo />
    </>
  );
}
