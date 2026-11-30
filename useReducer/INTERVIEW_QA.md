# useReducer: Interview Questions & Answers

### 1. What is `useReducer`?
A hook for managing state through a reducer function `(state, action) => newState`. It returns the current state and a `dispatch` function. You describe **what happened** (an action), and the reducer decides **how state changes**.

### 2. When should you use `useReducer` instead of `useState`?
- Several state values change together (e.g. `loading`, `data`, `error`).
- The next state depends on complex logic or on the previous state.
- Many handlers update the same state in different ways.
- You want to test state logic separately from the UI.

### 3. What makes a reducer "pure" and why does it matter?
It returns the same output for the same input and has no side effects (no API calls, timers, random values or mutation). React may call it more than once (Strict Mode does on purpose, and concurrent rendering can too), so impure reducers cause bugs.

### 4. Why can't you mutate state inside a reducer?
React checks for changes with `Object.is`. If you mutate and return the same object, React thinks nothing changed and may skip the re-render.

```jsx
// Wrong
state.items.push(item);
return state;
// Right
return { ...state, items: [...state.items, item] };
```

### 5. What is the third argument of `useReducer`?
An `init` function for lazy initial state. React calls `init(initialArg)` only once on mount. It is also handy for a "reset" action: `case 'reset': return init(action.payload)`.

### 6. Is `dispatch` stable?
Yes. Its identity never changes between renders, so you can pass it to memoised children and leave it out of dependency arrays.

### 7. Where do you put API calls when using `useReducer`?
Not in the reducer. Make the call in an event handler or `useEffect`, then dispatch actions like `start`, `success` and `error` with the results.

### 8. How do `useReducer` and Redux differ?
| | `useReducer` | Redux |
|---|---|---|
| Scope | One component (or a subtree via context) | Global store |
| Middleware (thunks, sagas) | No | Yes |
| DevTools time travel | No | Yes |
| Selectors and fine-grained subscriptions | No | Yes (`useSelector`) |
| Setup | None | Store, provider, slices |

The reducer concept is the same.

### 9. How do you share reducer state across components?
Combine it with Context: put `state` and `dispatch` in a provider. Tip: put `state` and `dispatch` in **separate** contexts so components that only dispatch don't re-render when state changes.

### 10. What happens if the reducer returns the same state?
React bails out and does not re-render the children (it compares with `Object.is`).

### 11. What does the action object look like?
By convention `{ type: 'ACTION_NAME', payload }`. React doesn't enforce any shape; you can dispatch anything, but a `type` field keeps it readable.

### 12. Is the new state available right after `dispatch`?
No. Like `useState`, `dispatch` schedules an update. The `state` variable in the current render stays the same until the next render.

### 13. Why do reducers often throw in the `default` case?
To catch typos in action types early. If you return `state` silently, a misspelled action does nothing and is hard to debug.

### 14. Write a reducer for a todo list.
```jsx
function todoReducer(todos, action) {
  switch (action.type) {
    case 'added':
      return [...todos, { id: action.id, text: action.text, done: false }];
    case 'toggled':
      return todos.map(t => t.id === action.id ? { ...t, done: !t.done } : t);
    case 'deleted':
      return todos.filter(t => t.id !== action.id);
    default:
      throw new Error('Unknown action: ' + action.type);
  }
}
```

### 15. How does `useReducer` help avoid impossible states?
By grouping related fields into one state and moving them together. For example, a `start` action sets `loading` and clears `error` and `data` in one step, so you can't end up with `loading: true` and `error: 'x'` at the same time.

### 16. Can `useReducer` replace a state management library?
For small to medium apps, `useReducer` + Context is often enough. For large apps with frequent updates, many consumers, middleware or devtools needs, a library like Redux Toolkit or Zustand performs and scales better, mainly because Context re-renders every consumer on each change.

### 17. How does `useReducer` help with `useEffect` dependencies?
Instead of reading several state values inside an effect (and listing them all as dependencies), the effect can just `dispatch` an action. The reducer reads the latest state, and `dispatch` is stable, so the effect re-runs less often.

### 18. Can you use Immer with `useReducer`?
Yes, with `useImmerReducer` from `use-immer`, or by wrapping the reducer with `produce`. It lets you write "mutating" code that produces immutable updates.
