import { createContext, memo, useCallback, useContext, useMemo, useReducer, useRef, useState } from 'react';

// ---------------------------------------------------------------
// 1. Theme context (simple)
// ---------------------------------------------------------------
const ThemeContext = createContext('light'); // default when no Provider above

function ThemedBox({ children }) {
  const theme = useContext(ThemeContext);
  const style =
    theme === 'dark'
      ? { background: '#1f2937', color: '#f9fafb', padding: 12, borderRadius: 6 }
      : { background: '#f3f4f6', color: '#111827', padding: 12, borderRadius: 6 };
  return <div style={style}>{children}</div>;
}

function ThemeDemo() {
  const [theme, setTheme] = useState('light');
  return (
    <section>
      <h2>1. Theme (Provider + useContext)</h2>
      <button onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}>Toggle theme</button>
      {/* React 19: <ThemeContext value=...> works too; .Provider works in 18 and 19 */}
      <ThemeContext.Provider value={theme}>
        <ThemedBox>
          Current theme: <b>{theme}</b>
          <ThemedBox>Nested box reads the same context</ThemedBox>
        </ThemedBox>
      </ThemeContext.Provider>
      <div style={{ marginTop: 8 }}>
        <ThemedBox>Outside the Provider: uses default value "light"</ThemedBox>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------
// 2. Auth context with a custom hook + memoised value
// ---------------------------------------------------------------
const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = useCallback((name) => setUser({ name }), []);
  const logout = useCallback(() => setUser(null), []);

  // Memoise so consumers only re-render when user changes
  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

function Navbar() {
  const { user, logout } = useAuth();
  return (
    <p>
      {user ? (
        <>
          Hi, {user.name} <button onClick={logout}>Logout</button>
        </>
      ) : (
        'Not logged in'
      )}
    </p>
  );
}

function LoginForm() {
  const { user, login } = useAuth();
  const [name, setName] = useState('');
  if (user) return null;
  return (
    <div>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
      <button onClick={() => name && login(name)}>Login</button>
    </div>
  );
}

function AuthDemo() {
  return (
    <section>
      <h2>2. Auth context + custom hook</h2>
      <AuthProvider>
        <Navbar />
        <LoginForm />
      </AuthProvider>
    </section>
  );
}

// ---------------------------------------------------------------
// 3. Cart: useReducer + split state/dispatch contexts
// ---------------------------------------------------------------
const CartStateContext = createContext(null);
const CartDispatchContext = createContext(null);

function cartReducer(state, action) {
  switch (action.type) {
    case 'add':
      return [...state, action.item];
    case 'clear':
      return [];
    default:
      return state;
  }
}

function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  return (
    <CartStateContext.Provider value={items}>
      <CartDispatchContext.Provider value={dispatch}>{children}</CartDispatchContext.Provider>
    </CartStateContext.Provider>
  );
}

function useRenderCount() {
  const r = useRef(0);
  r.current += 1;
  return r.current;
}

// Only needs dispatch -> does not re-render when items change
const AddButtons = memo(function AddButtons() {
  const dispatch = useContext(CartDispatchContext);
  const renders = useRenderCount();
  return (
    <div>
      <button onClick={() => dispatch({ type: 'add', item: 'Shirt' })}>Add Shirt</button>
      <button onClick={() => dispatch({ type: 'add', item: 'Shoes' })}>Add Shoes</button>
      <button onClick={() => dispatch({ type: 'clear' })}>Clear</button>
      <small> AddButtons rendered {renders}x</small>
    </div>
  );
});

function CartCount() {
  const items = useContext(CartStateContext);
  const renders = useRenderCount();
  return (
    <p>
      Cart: {items.length} items ({items.join(', ') || 'empty'}) <small>rendered {renders}x</small>
    </p>
  );
}

function CartDemo() {
  return (
    <section>
      <h2>3. Split state & dispatch contexts</h2>
      <CartProvider>
        <AddButtons />
        <CartCount />
      </CartProvider>
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useContext</h1>
      <ThemeDemo />
      <AuthDemo />
      <CartDemo />
    </>
  );
}
