import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// Simulate a slow component so the flicker is easy to see
function blockFor(ms) {
  const end = performance.now() + ms;
  while (performance.now() < end) {}
}

// 1. Tooltip positioning: useEffect vs useLayoutEffect
function Tooltip({ targetRect, useLayout, text }) {
  const ref = useRef(null);
  const [top, setTop] = useState(0); // wrong position at first

  const measure = () => {
    const height = ref.current.getBoundingClientRect().height;
    // Place above the button; if no room, place below
    const above = targetRect.top - height - 8;
    setTop(above < 0 ? targetRect.bottom + 8 : above);
  };

  // Demo only: `useLayout` never changes for a given instance, so the hook
  // order stays the same. Don't pick hooks dynamically in real code.
  const hook = useLayout ? useLayoutEffect : useEffect;
  hook(() => {
    blockFor(150);
    measure();
  }, [targetRect]);

  return (
    <div
      ref={ref}
      style={{
        position: 'fixed',
        left: targetRect.left,
        top,
        background: '#222',
        color: '#fff',
        padding: '8px 12px',
        borderRadius: 6,
        maxWidth: 220,
      }}
    >
      {text}
    </div>
  );
}

function TooltipDemo({ useLayout }) {
  const [rect, setRect] = useState(null);

  return (
    <section>
      <h2>{useLayout ? 'useLayoutEffect: no flicker' : 'useEffect: flickers at top-left'}</h2>
      <button
        onMouseEnter={(e) => setRect(e.currentTarget.getBoundingClientRect())}
        onMouseLeave={() => setRect(null)}
      >
        Hover me
      </button>
      {rect && (
        <Tooltip
          targetRect={rect}
          useLayout={useLayout}
          text="This tooltip measures its own height before choosing where to sit."
        />
      )}
    </section>
  );
}

// 2. Measuring an element's size
function MeasureBox() {
  const boxRef = useRef(null);
  const [text, setText] = useState('Type to resize this box');
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const { width, height } = boxRef.current.getBoundingClientRect();
    setSize({ width: Math.round(width), height: Math.round(height) });
  }, [text]);

  return (
    <section>
      <h2>2. Measure DOM size</h2>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <div ref={boxRef} style={{ display: 'inline-block', padding: 12, background: '#e8f0fe', marginTop: 8 }}>
        {text}
      </div>
      <p>
        Size: {size.width} x {size.height}px
      </p>
    </section>
  );
}

// 3. Keep a chat scrolled to the bottom before paint
function ChatBox() {
  const listRef = useRef(null);
  const [messages, setMessages] = useState(['Hello!', 'How are you?']);

  useLayoutEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  return (
    <section>
      <h2>3. Scroll to bottom</h2>
      <div ref={listRef} style={{ height: 120, overflowY: 'auto', border: '1px solid #ccc', padding: 8 }}>
        {messages.map((m, i) => (
          <p key={i} style={{ margin: '4px 0' }}>
            {m}
          </p>
        ))}
      </div>
      <button onClick={() => setMessages((m) => [...m, `Message ${m.length + 1}`])}>Add message</button>
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useLayoutEffect</h1>
      <p>Hover both buttons and compare. The first tooltip jumps; the second does not.</p>
      <TooltipDemo useLayout={false} />
      <TooltipDemo useLayout={true} />
      <MeasureBox />
      <ChatBox />
    </>
  );
}
