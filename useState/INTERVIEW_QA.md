# useState: Interview Questions & Answers

### 1. What is `useState` and what does it return?
A hook that adds local state to a function component. It returns an array of two items: the current value and a setter function. Calling the setter schedules a re-render with the new value.

### 2. Why does `useState` return an array and not an object?
So you can name both values whatever you like with array destructuring: `const [count, setCount] = useState(0)`. With an object you would have to rename keys every time.

### 3. Is `setState` synchronous or asynchronous?
Neither, strictly. It **schedules** an update. The variable in the current render does not change; the new value appears on the next render. React also batches several updates into one render.

```jsx
setCount(count + 1);
console.log(count); // old value
```

### 4. What is a functional update and when do you need it?
Passing a function to the setter: `setCount(prev => prev + 1)`. Use it when the new state depends on the previous state, especially when updating several times in a row, or inside closures like `setTimeout`, `setInterval` or effects that may hold a stale value.

### 5. Output? (very common)
```jsx
const [count, setCount] = useState(0);
const handle = () => {
  setCount(count + 1);
  setCount(count + 1);
  setCount(count + 1);
};
```
**Answer:** `count` becomes **1**. All three calls read the same snapshot (`0`). Using `setCount(c => c + 1)` three times would give **3**.

### 6. What is automatic batching?
In React 18+, multiple state updates inside the same event, timeout, promise or native handler are grouped into a single re-render. Before React 18, batching only happened inside React event handlers. You can opt out with `flushSync` from `react-dom`.

### 7. Why should you not mutate state directly?
React compares old and new state with `Object.is` (reference equality). If you mutate the same object, the reference stays the same, so React may skip the re-render, and you break features like `React.memo`, time-travel debugging and concurrent rendering.

### 8. Does `useState` merge objects like `this.setState`?
No. It **replaces** the value. You have to spread the old values yourself: `setUser(prev => ({ ...prev, age: 30 }))`.

### 9. What is lazy initialisation?
Passing a function as the initial value: `useState(() => expensiveCompute())`. React calls it only on the first render. Passing `useState(expensiveCompute())` calls the function on every render, even though the result is ignored.

### 10. If I call `setState` with the same value, does the component re-render?
React compares with `Object.is`. If the value is the same, it bails out and skips re-rendering the children. It may still call the component function once before bailing out, but the result is thrown away.

### 11. Why does the initial value not update when the prop changes?
```jsx
function Child({ name }) {
  const [value, setValue] = useState(name);
}
```
The initial value is read only on the first render. Fixes:
- Use the prop directly if you don't need to edit it.
- Reset the component with a `key`: `<Child key={name} name={name} />`.
- If really needed, adjust state during render when the prop changes (rare).

### 12. What is the difference between `useState` and `useRef`?
| | `useState` | `useRef` |
|---|---|---|
| Re-renders on change | Yes | No |
| Value read during render | Yes | Should avoid |
| Use for | Data shown in UI | Timer ids, DOM nodes, previous values |

### 13. When would you choose `useReducer` over `useState`?
When there are several related state values, when the next state depends on complex logic, or when many event handlers update state in different ways. A reducer keeps the logic in one testable place.

### 14. Can you call `useState` inside a condition or loop?
No. Hooks must be called in the same order on every render, because React tracks them by call order. Calling inside a condition can shift the order and mix up state between hooks.

### 15. How does React know which state belongs to which `useState` call?
Each component instance has a list (a linked list on its Fiber node) of hooks. React walks that list in the order the hooks are called. That is why the order must never change between renders.

### 16. What happens when you call `setState` during render?
React re-renders immediately. If it happens unconditionally, you get an infinite loop ("Too many re-renders"). A common cause is `onClick={setCount(1)}` instead of `onClick={() => setCount(1)}`.

### 17. Should you store derived data in state?
No. If a value can be computed from props or other state, compute it during render. Storing it creates two sources of truth that can go out of sync.

```jsx
// Bad
const [fullName, setFullName] = useState('');
// Good
const fullName = `${first} ${last}`;
```

### 18. How do you reset a component's state?
Give it a different `key`. React will unmount the old instance and mount a new one with fresh state.

### 19. How do you update one item in an array of objects?
```jsx
setItems(prev =>
  prev.map(item => item.id === id ? { ...item, done: !item.done } : item)
);
```

### 20. Is state preserved when a component re-renders? When is it lost?
It is preserved as long as the component stays in the **same position** in the tree with the **same type** and **same key**. It is lost when the component unmounts, its type at that position changes, or its `key` changes.

### 21. Write a `useToggle` custom hook.
```jsx
function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn(v => !v), []);
  return [on, toggle];
}
```

### 22. Is the setter function stable between renders?
Yes. React guarantees `setState` keeps the same identity, so it is safe to leave it out of `useEffect` / `useCallback` dependency arrays.
