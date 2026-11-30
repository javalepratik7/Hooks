import { useEffect, useRef, useState } from 'react';

// 1. Accessing a DOM element
function FocusInput() {
  const inputRef = useRef(null);

  return (
    <section>
      <h2>1. DOM access: focus an input</h2>
      <input ref={inputRef} placeholder="Click the button to focus me" />
      <button onClick={() => inputRef.current.focus()}>Focus</button>
      <button onClick={() => inputRef.current.select()}>Select text</button>
    </section>
  );
}

// 2. Storing a value that should not cause re-renders (timer id)
function Stopwatch() {
  const [time, setTime] = useState(0);
  const intervalRef = useRef(null);

  const start = () => {
    if (intervalRef.current) return; // already running
    intervalRef.current = setInterval(() => setTime((t) => t + 10), 10);
  };

  const stop = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  };

  useEffect(() => stop, []); // clear on unmount

  return (
    <section>
      <h2>2. Stopwatch (interval id in a ref)</h2>
      <p>{(time / 1000).toFixed(2)}s</p>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
      <button onClick={() => setTime(0)}>Reset</button>
    </section>
  );
}

// 3. Ref vs state: a ref changes, but the screen does not update
function RefVsState() {
  const [stateCount, setStateCount] = useState(0);
  const refCount = useRef(0);

  return (
    <section>
      <h2>3. Ref vs state</h2>
      <button onClick={() => setStateCount((c) => c + 1)}>State: {stateCount}</button>
      <button
        onClick={() => {
          refCount.current += 1;
          console.log('ref is now', refCount.current);
        }}
      >
        Ref: {refCount.current} (click, then click the state button)
      </button>
    </section>
  );
}

// 4. usePrevious custom hook
function usePrevious(value) {
  const ref = useRef();
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current; // value from the previous render
}

function PreviousValue() {
  const [count, setCount] = useState(0);
  const prev = usePrevious(count);

  return (
    <section>
      <h2>4. usePrevious</h2>
      <p>
        Now: {count} | Before: {prev ?? '-'}
      </p>
      <button onClick={() => setCount((c) => c + 1)}>+1</button>
      <button onClick={() => setCount((c) => c - 1)}>-1</button>
    </section>
  );
}

// 5. Render counter + avoiding a stale closure with a "latest value" ref
function LatestValue() {
  const [text, setText] = useState('');
  const latestText = useRef(text);
  latestText.current = text; // always up to date

  const renders = useRef(0);
  renders.current += 1;

  const showLater = () => {
    setTimeout(() => {
      alert(`State captured at click: "${text}"\nLatest from ref: "${latestText.current}"`);
    }, 3000);
  };

  return (
    <section>
      <h2>5. Latest value ref + render count</h2>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={showLater}>Alert in 3s (keep typing)</button>
      <p>This component rendered {renders.current} times.</p>
    </section>
  );
}

// 6. Scroll to a section
function ScrollTo() {
  const bottomRef = useRef(null);
  return (
    <section>
      <h2>6. Scroll into view</h2>
      <button onClick={() => bottomRef.current.scrollIntoView({ behavior: 'smooth' })}>
        Scroll to bottom of page
      </button>
      <div style={{ height: 600 }} />
      <p ref={bottomRef}>You reached the bottom 👋</p>
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useRef</h1>
      <FocusInput />
      <Stopwatch />
      <RefVsState />
      <PreviousValue />
      <LatestValue />
      <ScrollTo />
    </>
  );
}
