import { useId, useState } from 'react';

// 1. Label + input pairing in a reusable component
function TextField({ label, hint, ...props }) {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div style={{ marginBottom: 12 }}>
      <label htmlFor={id}>{label}</label>
      <br />
      <input id={id} aria-describedby={hintId} {...props} />
      <br />
      <small id={hintId} style={{ color: '#666' }}>
        {hint} <code>(id: {id})</code>
      </small>
    </div>
  );
}

function FormDemo() {
  return (
    <section>
      <h2>1. Reusable form fields (each gets a unique id)</h2>
      <TextField label="Email" hint="We never share your email." type="email" />
      <TextField label="Password" hint="At least 8 characters." type="password" />
      <p>Click a label: it focuses the matching input.</p>
    </section>
  );
}

// 2. Same component rendered many times: no id clashes
function Checkbox({ label }) {
  const id = useId();
  const [checked, setChecked] = useState(false);
  return (
    <div>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
      <label htmlFor={id}>
        {label} <code>{id}</code>
      </label>
    </div>
  );
}

function ChecklistDemo() {
  return (
    <section>
      <h2>2. Many instances, no clashes</h2>
      {['React', 'Node.js', 'MongoDB', 'TypeScript'].map((t) => (
        <Checkbox key={t} label={t} />
      ))}
    </section>
  );
}

// 3. Accordion with ARIA attributes
function AccordionItem({ title, children }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const buttonId = `${id}-button`;
  const panelId = `${id}-panel`;

  return (
    <div style={{ borderBottom: '1px solid #ddd', padding: '8px 0' }}>
      <button id={buttonId} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)}>
        {open ? '▼' : '▶'} {title}
      </button>
      {open && (
        <div id={panelId} role="region" aria-labelledby={buttonId} style={{ padding: 8 }}>
          {children}
        </div>
      )}
    </div>
  );
}

function AccordionDemo() {
  return (
    <section>
      <h2>3. Accessible accordion</h2>
      <AccordionItem title="What is useId?">A hook that generates stable unique IDs.</AccordionItem>
      <AccordionItem title="Why not Math.random()?">It gives different values on server and client.</AccordionItem>
      <AccordionItem title="Can I use it for keys?">No, keys should come from your data.</AccordionItem>
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useId</h1>
      <FormDemo />
      <ChecklistDemo />
      <AccordionDemo />
    </>
  );
}
