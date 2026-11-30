# useContext: Interview Questions & Answers

### 1. What is `useContext` and what problem does it solve?
It reads a value from the nearest Context Provider above the component. It solves **prop drilling**: passing data through many components that don't need it.

### 2. What are the steps to use Context?
1. `const Ctx = createContext(defaultValue)`
2. Wrap a tree in `<Ctx.Provider value={...}>` (or `<Ctx value={...}>` in React 19)
3. Read with `useContext(Ctx)` in any child

### 3. When is the default value from `createContext` used?
Only when there's **no matching Provider** above the component. It's not used when a Provider passes `undefined`.

### 4. When do context consumers re-render?
Whenever the Provider's `value` changes by `Object.is`. All components calling `useContext` for that context re-render, **even if they're wrapped in `React.memo`**.

### 5. Why does passing an object as `value` cause problems?
`value={{ user, login }}` creates a new object each time the provider's component renders, so every consumer re-renders even when nothing changed. Fix with `useMemo` (and `useCallback` for functions inside).

### 6. How do you optimise context performance?
- Memoise the `value`.
- Split one big context into smaller ones by concern.
- Separate state and dispatch into two contexts.
- Keep fast-changing values out of context, or use a store with selectors (Zustand, Redux, `useSyncExternalStore`).
- Move the provider lower in the tree.

### 7. Is Context a replacement for Redux?
Not exactly. Context is a transport mechanism, not a state manager. With `useReducer` it can handle small/medium global state. Redux (or Zustand etc.) adds selectors that avoid unnecessary re-renders, middleware, devtools, and better patterns for large apps.

### 8. Why wrap `useContext` in a custom hook?
- One clean API (`useAuth()`).
- Throw a helpful error if the Provider is missing.
- Hide the context object so it can't be misused.

### 9. Can you have multiple Providers of the same context?
Yes. A component reads the **closest** one above it. Nested providers can override values for a subtree (e.g. a dark section inside a light page).

### 10. What does `React.memo` do for context consumers?
Nothing for context changes. `memo` only compares props. If a memoised component reads a context and the value changes, it still re-renders. But `memo` can stop re-renders for children that **don't** read the context.

### 11. What's the difference between `useContext` and `use(Context)`?
They return the same value. `use` (React 19) can be called conditionally (inside `if` or loops); `useContext` must follow the rules of hooks.

### 12. What happens if the Provider's value is the same as before?
React skips re-rendering consumers for that context (it compares with `Object.is`).

### 13. Name good use cases for Context.
Theme, locale, authenticated user, feature flags, API clients, toast/notification triggers, and sharing state in compound components (`<Select>` with `<Option>`).

### 14. Name bad use cases.
Very frequently updating data used by many components (mouse position, scroll position, live input text), or a single "everything" context. They cause wide re-renders.

### 15. How do compound components use Context?
```jsx
const TabsContext = createContext(null);
function Tabs({ children }) {
  const [active, setActive] = useState(0);
  return <TabsContext.Provider value={{ active, setActive }}>{children}</TabsContext.Provider>;
}
function Tab({ index, children }) {
  const { active, setActive } = useContext(TabsContext);
  return <button aria-selected={active === index} onClick={() => setActive(index)}>{children}</button>;
}
```

### 16. Can you update context from a child?
Yes. Pass a setter or `dispatch` function in the context value. The child calls it, the provider's state updates, and the new value flows down.

### 17. How do you test a component that uses context?
Wrap it with the Provider in the test, often with a helper like `renderWithProviders(ui, { user })`. Testing Library's `wrapper` option is handy for this.
