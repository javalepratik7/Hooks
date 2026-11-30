# useImperativeHandle

> Chooses exactly what a parent can access through a `ref`.

## Syntax

```jsx
useImperativeHandle(ref, () => handleObject, [dependencies]);
```

| Part | Meaning |
|---|---|
| `ref` | The ref received from the parent |
| `() => handleObject` | Returns the object the parent will see as `ref.current` |
| `dependencies` | Re-create the handle when these change (optional) |

## Why use it?

Normally, passing a ref to a child that forwards it to an `<input>` gives the parent the **whole DOM node**. The parent could change styles, remove children, anything.

`useImperativeHandle` lets the child expose a **small, controlled API** instead:

```jsx
ref.current = { focus, clear }   // not the full <input>
```

It also lets you expose actions that aren't DOM methods, like `open()` on a modal or `validate()` on a form.

## React 19 (ref as a prop)

```jsx
function FancyInput({ ref, ...props }) {
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current.focus(),
    clear: () => { inputRef.current.value = ''; },
  }), []);

  return <input ref={inputRef} {...props} />;
}

// Parent
const fancyRef = useRef(null);
<FancyInput ref={fancyRef} />
<button onClick={() => fancyRef.current.focus()}>Focus</button>
```

## React 18 and earlier (forwardRef)

```jsx
const FancyInput = forwardRef(function FancyInput(props, ref) {
  const inputRef = useRef(null);
  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current.focus(),
  }));
  return <input ref={inputRef} {...props} />;
});
```

## Dependencies

Like `useEffect`, the handle is re-created when dependencies change. If a method reads state, include that state, or the parent will call a method holding stale values.

```jsx
useImperativeHandle(ref, () => ({
  validate: () => email.includes('@'),
}), [email]);
```

With no dependency array, the handle is re-created on every render (fine, just a bit wasteful).

## Common use cases

- Focus, select, scroll on a custom input
- `open()` / `close()` on a modal, drawer or toast
- `play()` / `pause()` / `seek()` on a media player
- `validate()` / `reset()` / `submit()` on a form
- Wrapping third-party imperative widgets (maps, editors, charts)

## When NOT to use it

Prefer **props** whenever you can. React is declarative: the parent should usually describe state, not call methods.

```jsx
// Prefer this
<Modal isOpen={isOpen} onClose={() => setIsOpen(false)} />

// Over this
modalRef.current.open();
```

Use the imperative handle only for actions that can't be expressed as state (focus, scroll, play, animations) or when wrapping imperative libraries.

## Run the demo

```bash
npm install
npm run dev
```

The demo shows a custom input (React 19 style), a modal (forwardRef style), a video player and a validated form.
