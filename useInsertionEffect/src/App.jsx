import { useEffect, useInsertionEffect, useLayoutEffect, useRef, useState } from 'react';

// ---------------------------------------------------------------
// A tiny CSS-in-JS library, the kind of code useInsertionEffect is for
// ---------------------------------------------------------------
const insertedRules = new Set();

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return 'css-' + Math.abs(h).toString(36);
}

function useCss(cssText) {
  const className = hash(cssText);

  useInsertionEffect(() => {
    if (insertedRules.has(className)) return;
    insertedRules.add(className);

    const style = document.createElement('style');
    style.setAttribute('data-css', className);
    style.textContent = `.${className} { ${cssText} }`;
    document.head.appendChild(style);
    console.log('[useInsertionEffect] injected', className);
  }, [className, cssText]);

  return className;
}

// 1. Components styled with the tiny library
function Button({ color, children, onClick }) {
  const className = useCss(`
    background: ${color};
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 6px;
    cursor: pointer;
  `);
  return (
    <button className={className} onClick={onClick}>
      {children}
    </button>
  );
}

function StyledDemo() {
  const colors = ['#2563eb', '#16a34a', '#dc2626', '#9333ea'];
  const [index, setIndex] = useState(0);

  return (
    <section>
      <h2>1. Mini CSS-in-JS</h2>
      <Button color={colors[index]} onClick={() => setIndex((i) => (i + 1) % colors.length)}>
        Click to change color
      </Button>
      <p>Each new color injects one &lt;style&gt; tag into &lt;head&gt; (see console / Elements tab).</p>
    </section>
  );
}

// 2. Order of effects
function OrderLogger() {
  const ref = useRef(null);
  const [log, setLog] = useState([]);
  const entries = useRef([]);

  useInsertionEffect(() => {
    entries.current.push(`1. useInsertionEffect (ref is ${ref.current ? 'set' : 'null'})`);
  }, []);

  useLayoutEffect(() => {
    entries.current.push(`2. useLayoutEffect (ref is ${ref.current ? 'set' : 'null'})`);
  }, []);

  useEffect(() => {
    entries.current.push(`3. useEffect (ref is ${ref.current ? 'set' : 'null'})`);
    setLog([...entries.current]);
  }, []);

  return (
    <section ref={ref}>
      <h2>2. Order of effects on mount</h2>
      <ol style={{ paddingLeft: 0, listStyle: 'none' }}>
        {log.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ol>
      <p>In Strict Mode (dev) you may see the list twice because effects run twice.</p>
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useInsertionEffect</h1>
      <StyledDemo />
      <OrderLogger />
    </>
  );
}
