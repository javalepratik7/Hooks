# useState

> Stores local state that triggers a re-render when it changes.

## Syntax

```jsx
const [state, setState] = useState(initialValue);
```

| Part | Meaning |
|---|---|
| `state` | The current value for this render |
| `setState` | Function that schedules an update and a re-render |
| `initialValue` | Used **only on the first render**. Ignored after that |

## How it works

1. On the first render React stores `initialValue` for this component.
2. Calling `setState(newValue)` tells React to re-render the component.
3. On the next render, `useState` returns the new value.
4. If the new value is the same as the old one (checked with `Object.is`), React skips the re-render.

State is a **snapshot**. Inside one render, `state` never changes. Calling `setState` does not change the variable right away; it changes what you get on the **next** render.

```jsx
const [count, setCount] = useState(0);

function handleClick() {
  setCount(count + 1);
  console.log(count); // still 0: the old snapshot
}
```

## Functional updates

When the new state depends on the old state, pass a function:

```jsx
setCount(prev => prev + 1);
```

```jsx
// Adds 1, not 3: all three read the same `count`
setCount(count + 1);
setCount(count + 1);
setCount(count + 1);

// Adds 3: each one gets the latest value
setCount(c => c + 1);
setCount(c => c + 1);
setCount(c => c + 1);
```

## Objects and arrays: never mutate

React compares by reference. If you mutate and pass back the same object, React sees no change.

```jsx
// Wrong
user.name = 'Pratik';
setUser(user);

// Right
setUser(prev => ({ ...prev, name: 'Pratik' }));

// Arrays
setItems(prev => [...prev, newItem]);              // add
setItems(prev => prev.filter(i => i.id !== id));   // remove
setItems(prev => prev.map(i => i.id === id ? { ...i, done: true } : i)); // update
```

Unlike `this.setState` in class components, `useState` **does not merge** objects. You must spread the old values yourself.

## Lazy initial state

If the initial value is expensive to compute, pass a function. React calls it only once.

```jsx
// Runs on every render (wasted work)
const [data, setData] = useState(JSON.parse(localStorage.getItem('data')));

// Runs only on the first render
const [data, setData] = useState(() => JSON.parse(localStorage.getItem('data')));
```

## Batching

React 18+ groups several `setState` calls in the same event (including inside `setTimeout`, promises and native event handlers) into **one re-render**.

## Resetting state with `key`

Changing the `key` of a component makes React throw away its state and start fresh:

```jsx
<ProfileForm key={userId} />
```

## When to use something else

| Situation | Use |
|---|---|
| Many related values, complex update rules | `useReducer` |
| Value should not cause a re-render (timer id, previous value) | `useRef` |
| Value can be calculated from props or other state | Calculate it during render, don't store it |
| Shared across many components | `useContext` or a store library |

## Common mistakes

- Mutating objects or arrays directly.
- Reading state right after `setState` and expecting the new value.
- Storing derived data (e.g. `fullName` from `firstName` + `lastName`).
- Copying props into state and expecting it to update when the prop changes.
- Calling `setState` during render, which causes an infinite loop.

## Run the demo

```bash
npm install
npm run dev
```

The demo in `src/App.jsx` shows a counter with functional updates, object state, array state and lazy initialisation.
