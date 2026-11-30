# useDebugValue: Interview Questions & Answers

### 1. What is `useDebugValue`?
A hook that adds a label to a custom hook in React DevTools. It helps developers see a custom hook's meaningful state at a glance. It doesn't change how the app behaves.

### 2. Where can you see its output?
In the React DevTools browser extension, under the Components tab, next to the custom hook's name in the hooks section of the selected component.

### 3. What is the second argument for?
A formatting function. React calls it only when the hook is inspected in DevTools, so expensive formatting (dates, large objects) doesn't run on every render.

```jsx
useDebugValue(date, d => d.toISOString());
```

### 4. Should you use it in every custom hook?
No. The React docs suggest using it mainly in shared library hooks or hooks whose internal state is complex and hard to read. For most app hooks, DevTools already shows enough.

### 5. Can you use it in a regular component?
Technically it does nothing useful there. It labels the custom hook that calls it; components already show their state and props directly.

### 6. Does it affect performance?
Barely. The call is cheap, and the formatter only runs while DevTools inspects the component. Still, don't compute an expensive first argument; use the formatter instead.

### 7. Does it follow the rules of hooks?
Yes. Call it at the top level of a custom hook, never inside conditions or loops.

### 8. Give an example.
```jsx
function useAuth() {
  const user = useContext(AuthContext);
  useDebugValue(user ? `Logged in: ${user.name}` : 'Logged out');
  return user;
}
```

### 9. What can the value be?
Anything: a string, number, boolean or object. Objects are shown expandable in DevTools.

### 10. Why might an interviewer ask about it?
To check how well you know the full hooks API and DevTools. A short, correct answer (what it does, the lazy formatter, use it in shared custom hooks) is enough.
