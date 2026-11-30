import { forwardRef, useImperativeHandle, useRef, useState } from 'react';

// 1. React 19 style: `ref` is a normal prop.
//    The parent gets only focus() and clear(), not the whole <input>.
function FancyInput({ ref, ...props }) {
  const inputRef = useRef(null);

  useImperativeHandle(
    ref,
    () => ({
      focus() {
        inputRef.current.focus();
      },
      clear() {
        inputRef.current.value = '';
      },
    }),
    []
  );

  return <input ref={inputRef} {...props} />;
}

function InputDemo() {
  const fancyRef = useRef(null);

  return (
    <section>
      <h2>1. Expose focus() and clear()</h2>
      <FancyInput ref={fancyRef} placeholder="Type something" />
      <button onClick={() => fancyRef.current.focus()}>Focus</button>
      <button onClick={() => fancyRef.current.clear()}>Clear</button>
      <button onClick={() => console.log(fancyRef.current)}>Log ref</button>
      <p>"Log ref" prints only {'{ focus, clear }'}, not the DOM node.</p>
    </section>
  );
}

// 2. React 18 style with forwardRef: a modal the parent can open/close
const Modal = forwardRef(function Modal({ title, children }, ref) {
  const [open, setOpen] = useState(false);

  useImperativeHandle(ref, () => ({
    open: () => setOpen(true),
    close: () => setOpen(false),
  }));

  if (!open) return null;
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <div style={{ background: '#fff', padding: 24, borderRadius: 8, minWidth: 280 }}>
        <h3>{title}</h3>
        {children}
        <button onClick={() => setOpen(false)}>Close</button>
      </div>
    </div>
  );
});

function ModalDemo() {
  const modalRef = useRef(null);
  return (
    <section>
      <h2>2. Modal with open() / close() (forwardRef)</h2>
      <button onClick={() => modalRef.current.open()}>Open modal</button>
      <Modal ref={modalRef} title="Hello">
        <p>Opened by the parent through an imperative handle.</p>
      </Modal>
    </section>
  );
}

// 3. Video player wrapping several DOM elements
function VideoPlayer({ ref, src }) {
  const videoRef = useRef(null);

  useImperativeHandle(ref, () => ({
    play: () => videoRef.current.play(),
    pause: () => videoRef.current.pause(),
    seek: (seconds) => {
      videoRef.current.currentTime = seconds;
    },
  }));

  return <video ref={videoRef} src={src} width="100%" controls muted />;
}

function VideoDemo() {
  const playerRef = useRef(null);
  return (
    <section>
      <h2>3. Video controls</h2>
      <VideoPlayer
        ref={playerRef}
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
      />
      <button onClick={() => playerRef.current.play()}>Play</button>
      <button onClick={() => playerRef.current.pause()}>Pause</button>
      <button onClick={() => playerRef.current.seek(0)}>Restart</button>
    </section>
  );
}

// 4. Form that the parent can validate and reset
function SignupForm({ ref }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useImperativeHandle(
    ref,
    () => ({
      validate() {
        const ok = /\S+@\S+\.\S+/.test(email);
        setError(ok ? '' : 'Invalid email');
        return ok;
      },
      reset() {
        setEmail('');
        setError('');
      },
    }),
    [email] // re-create the handle when email changes so validate() sees it
  );

  return (
    <div>
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
      {error && <span style={{ color: 'red' }}>{error}</span>}
    </div>
  );
}

function FormDemo() {
  const formRef = useRef(null);
  const [result, setResult] = useState('');
  return (
    <section>
      <h2>4. Parent-driven validation (with dependencies)</h2>
      <SignupForm ref={formRef} />
      <button onClick={() => setResult(formRef.current.validate() ? 'Valid ✅' : 'Invalid ❌')}>Validate</button>
      <button onClick={() => formRef.current.reset()}>Reset</button>
      <p>{result}</p>
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useImperativeHandle</h1>
      <InputDemo />
      <ModalDemo />
      <VideoDemo />
      <FormDemo />
    </>
  );
}
