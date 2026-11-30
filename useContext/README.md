# useContext

> Reads shared data from a parent provider, without prop drilling.

## The problem: prop drilling

```jsx
<App user={user}>
  <Layout user={user}>
    <Sidebar user={user}>
      <Avatar user={user} />   // only this one needs it
```

Passing props through components that don't use them is called **prop drilling**. Context lets any component read the value directly.

## Three steps

### 1. Create the context
```jsx
const ThemeContext = createContext('light'); // default value
```

### 2. Provide a value
```jsx
// React 18 and 19
<ThemeContext.Provider value={theme}>
  <Page />
</ThemeContext.Provider>

// React 19 shorthand
<ThemeContext value={theme}>
  <Page />
</ThemeContext>
```

### 3. Read it anywhere below
```jsx
function Button() {
  const theme = useContext(ThemeContext);
  return <button className={theme}>Click</button>;
}
```

## How the value is found

`useContext` looks **up the tree** for the closest matching Provider. If there's none, it returns the **default value** passed to `createContext`.

## Re-renders

When the Provider's `value` changes (compared with `Object.is`), **every component that reads this context re-renders**, even if wrapped in `React.memo`.

This causes a common performance problem:

```jsx
// New object every render → all consumers re-render every time App renders
<AuthContext.Provider value={{ user, login, logout }}>
```

Fix: memoise the value.

```jsx
const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
<AuthContext.Provider value={value}>
```

## Best-practice pattern: provider + custom hook

```jsx
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const login = useCallback(u => setUser(u), []);
  const logout = useCallback(() => setUser(null), []);
  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
```

Benefits: one import for consumers, a clear error when the provider is missing, and the internals stay hidden.

## Splitting contexts

- **By concern:** `ThemeContext`, `AuthContext`, `CartContext` instead of one giant `AppContext`.
- **State vs dispatch:** components that only dispatch actions don't re-render when state changes.

```jsx
<CartStateContext.Provider value={items}>
  <CartDispatchContext.Provider value={dispatch}>
    {children}
  </CartDispatchContext.Provider>
</CartStateContext.Provider>
```

## Context vs state libraries

| | Context | Redux / Zustand / Jotai |
|---|---|---|
| Purpose | Passing values down (dependency injection) | State management |
| Re-render granularity | All consumers re-render | Only components whose selected slice changed |
| Good for | Theme, locale, auth, rarely changing config | Large, frequently changing global state |
| Devtools / middleware | No | Yes |

Context is **not** a state manager by itself. It's a way to pass a value. Paired with `useState`/`useReducer`, it can handle simple global state.

## Good use cases

Theme, language/locale, logged-in user, feature flags, toast/notification functions, form state inside compound components (e.g. `<Tabs>` and `<Tab>`).

## React 19: `use(Context)`

`use(ThemeContext)` works like `useContext` but **can be called inside conditions and loops**.

## Common mistakes

- Creating a new object for `value` every render.
- One huge context for everything, so any change re-renders the whole app.
- Using context for fast-changing values (mouse position, input text) shared widely.
- Forgetting the Provider, so you silently get the default value.

## Run the demo

```bash
npm install
npm run dev
```

The demo shows a theme context, an auth provider with a custom hook, and a cart with split state/dispatch contexts.
