# useReducer

> Manages complex state with a reducer function and actions.

## Syntax

```jsx
const [state, dispatch] = useReducer(reducer, initialArg, init?);
```

| Part | Meaning |
|---|---|
| `reducer` | A pure function `(state, action) => newState` |
| `initialArg` | The initial state (or the argument passed to `init`) |
| `init` | Optional function for lazy initial state: `init(initialArg)` |
| `state` | Current state |
| `dispatch` | Function you call with an action: `dispatch({ type: 'add' })` |

## How it works

1. A component calls `dispatch(action)`.
2. React calls `reducer(currentState, action)`.
3. The reducer returns the **new** state.
4. If the new state is different (`Object.is`), the component re-renders.

```jsx
function reducer(state, action) {
  switch (action.type) {
    case 'increment':
      return { count: state.count + 1 };
    case 'decrement':
      return { count: state.count - 1 };
    default:
      throw new Error('Unknown action');
  }
}

function Counter() {
  const [state, dispatch] = useReducer(reducer, { count: 0 });
  return (
    <>
      <p>{state.count}</p>
      <button onClick={() => dispatch({ type: 'increment' })}>+</button>
    </>
  );
}
```

## Rules for reducers

- **Pure:** same input gives the same output. No API calls, no `Math.random()`, no `Date.now()` inside.
- **Never mutate** `state`. Return a new object or array.
- Always handle the `default` case (return `state` or throw).
- Actions usually look like `{ type: 'something', ...payload }`.

## Lazy initialisation

```jsx
function init(count) {
  return { count };
}
const [state, dispatch] = useReducer(reducer, 5, init); // init(5) runs once
```

Useful when the initial state needs work, like reading from `localStorage`.

## useState vs useReducer

| | `useState` | `useReducer` |
|---|---|---|
| Best for | Simple, independent values | Related values, complex transitions |
| Update logic lives | In event handlers | In one reducer function |
| Testing | Test the component | Test the reducer as a plain function |
| Readability with many updates | Gets messy | Stays organised |

`useState` is actually built on top of `useReducer` inside React.

## Common patterns

### State machine (fetching)
```jsx
{ status: 'idle' | 'loading' | 'success' | 'error', data, error }
```
One action changes all related fields together, so you never get `loading: true` and `error: 'x'` at the same time.

### useReducer + useContext (mini Redux)
```jsx
const CartContext = createContext(null);

function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialCart);
  return (
    <CartContext.Provider value={{ state, dispatch }}>
      {children}
    </CartContext.Provider>
  );
}
```
Any child can now call `dispatch` without prop drilling.

## Good to know

- `dispatch` keeps the same identity across renders. It is safe to pass to children and omit from dependency arrays.
- In Strict Mode (development), React calls the reducer twice to help you find impure reducers.
- Like `useState`, the new state is visible only on the next render.

## Common mistakes

- Mutating state inside the reducer (`state.items.push(x); return state;`).
- Side effects (fetching) inside the reducer. Do them in event handlers or effects, then dispatch.
- Forgetting to spread the old state, so other fields are lost.
- Storing derived values (totals) in reducer state instead of calculating during render.

## Run the demo

```bash
npm install
npm run dev
```

The demo has a counter with payload, a shopping cart, and a fetch state machine with lazy init.
