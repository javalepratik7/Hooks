import { useReducer, useState } from 'react';

// 1. Counter with a reducer
function counterReducer(state, action) {
  switch (action.type) {
    case 'increment':
      return { count: state.count + action.step };
    case 'decrement':
      return { count: state.count - action.step };
    case 'reset':
      return { count: 0 };
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

function Counter() {
  const [state, dispatch] = useReducer(counterReducer, { count: 0 });
  const [step, setStep] = useState(1);

  return (
    <section>
      <h2>1. Counter</h2>
      <p>Count: {state.count}</p>
      <input type="number" value={step} onChange={(e) => setStep(Number(e.target.value))} />
      <button onClick={() => dispatch({ type: 'increment', step })}>+</button>
      <button onClick={() => dispatch({ type: 'decrement', step })}>-</button>
      <button onClick={() => dispatch({ type: 'reset' })}>Reset</button>
    </section>
  );
}

// 2. Shopping cart: several actions on one piece of state
const initialCart = { items: [], coupon: null };

function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const existing = state.items.find((i) => i.id === action.product.id);
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) => (i.id === action.product.id ? { ...i, qty: i.qty + 1 } : i)),
        };
      }
      return { ...state, items: [...state.items, { ...action.product, qty: 1 }] };
    }
    case 'remove':
      return { ...state, items: state.items.filter((i) => i.id !== action.id) };
    case 'applyCoupon':
      return { ...state, coupon: action.code };
    case 'clear':
      return initialCart;
    default:
      return state;
  }
}

const products = [
  { id: 1, name: 'T-shirt', price: 499 },
  { id: 2, name: 'Jeans', price: 1299 },
  { id: 3, name: 'Cap', price: 299 },
];

function Cart() {
  const [cart, dispatch] = useReducer(cartReducer, initialCart);

  // Derived values: calculated during render, not stored in state
  const subtotal = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discount = cart.coupon === 'SAVE10' ? subtotal * 0.1 : 0;

  return (
    <section>
      <h2>2. Shopping cart</h2>
      {products.map((p) => (
        <button key={p.id} onClick={() => dispatch({ type: 'add', product: p })}>
          Add {p.name} (₹{p.price})
        </button>
      ))}
      <ul>
        {cart.items.map((i) => (
          <li key={i.id}>
            {i.name} x {i.qty} = ₹{i.price * i.qty}{' '}
            <button onClick={() => dispatch({ type: 'remove', id: i.id })}>Remove</button>
          </li>
        ))}
      </ul>
      <button onClick={() => dispatch({ type: 'applyCoupon', code: 'SAVE10' })}>Apply SAVE10</button>
      <button onClick={() => dispatch({ type: 'clear' })}>Clear cart</button>
      <p>
        Subtotal: ₹{subtotal} | Discount: ₹{discount.toFixed(0)} | Total: ₹{(subtotal - discount).toFixed(0)}
      </p>
    </section>
  );
}

// 3. Fetch state machine + lazy init (third argument)
function fetchReducer(state, action) {
  switch (action.type) {
    case 'start':
      return { status: 'loading', data: null, error: null };
    case 'success':
      return { status: 'success', data: action.data, error: null };
    case 'error':
      return { status: 'error', data: null, error: action.error };
    default:
      return state;
  }
}

function init(initialStatus) {
  return { status: initialStatus, data: null, error: null };
}

function FetchUser() {
  const [state, dispatch] = useReducer(fetchReducer, 'idle', init);

  const load = async (fail) => {
    dispatch({ type: 'start' });
    await new Promise((r) => setTimeout(r, 800));
    if (fail) dispatch({ type: 'error', error: 'Network error' });
    else dispatch({ type: 'success', data: { name: 'Pratik', role: 'Full-stack dev' } });
  };

  return (
    <section>
      <h2>3. Fetch state machine (lazy init)</h2>
      <button onClick={() => load(false)}>Load user</button>
      <button onClick={() => load(true)}>Load with error</button>
      <p>Status: {state.status}</p>
      {state.data && <pre>{JSON.stringify(state.data, null, 2)}</pre>}
      {state.error && <p style={{ color: 'red' }}>{state.error}</p>}
    </section>
  );
}

export default function App() {
  return (
    <>
      <h1>useReducer</h1>
      <Counter />
      <Cart />
      <FetchUser />
    </>
  );
}
