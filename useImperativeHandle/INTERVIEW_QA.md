# useImperativeHandle: Interview Questions & Answers

### 1. What is `useImperativeHandle`?
A hook that customises the value a parent receives through a `ref`. Instead of the whole DOM node, the child exposes a specific object, such as `{ focus, clear }`.

### 2. Why would you use it instead of forwarding the ref directly?
- **Encapsulation:** the parent can only call what you allow, not mutate the DOM freely.
- **Custom actions:** expose methods that aren't DOM methods, like `open()`, `validate()`, `reset()`.
- **Multiple elements:** combine actions over several inner elements into one API.

### 3. How is it used with `forwardRef`?
In React 18 and earlier, function components don't receive `ref` as a prop, so you wrap them with `forwardRef((props, ref) => ...)` and pass that `ref` to `useImperativeHandle`. In React 19, `ref` is a normal prop and `forwardRef` isn't needed.

### 4. What's the third argument for?
A dependency array. React re-creates the handle object when dependencies change. If the exposed methods read state or props, include them, or the parent will call methods with stale values.

### 5. When should you avoid it?
When the same thing can be done with props and state. React is declarative; `<Modal isOpen={open} />` is easier to follow than `modalRef.current.open()`. Use imperative handles for focus, scroll, media, animation and third-party widgets.

### 6. Give a real-world example.
A reusable `<OtpInput>` that exposes `focus()` and `clear()`, so the parent can clear the fields after a failed verification without reaching into internal DOM nodes. Or a `<RichTextEditor>` wrapping a library and exposing `getHTML()` and `insertText()`.

### 7. What does the parent see in `ref.current`?
Exactly the object returned from the `useImperativeHandle` callback. It's set during the commit phase (like DOM refs) and becomes `null` when the child unmounts.

### 8. Can a parent read child state using this hook?
Yes, by exposing a getter (`getValue()`), but it's usually a sign that state should be **lifted up** to the parent. Prefer lifting state or using callbacks like `onChange`.

### 9. What happens if you omit the dependency array?
The handle is recreated on every render. It works correctly (always fresh), just with a little extra work.

### 10. How do form libraries use this pattern?
Libraries like React Hook Form use refs to register inputs and call `focus()` on the first invalid field. Component libraries (MUI, Ant Design) expose imperative handles for things like `Select.focus()` or `Carousel.goTo(index)`.
