# useId

> Generates unique IDs that match on the server and the client.

## Syntax

```jsx
const id = useId();   // e.g. ":r0:" or "«r0»" (format depends on React version)
```

No arguments. Returns a string that is:
- **unique** within the app,
- **stable** for the lifetime of the component,
- **the same** on the server and the client (no hydration mismatch).

## Why it exists

HTML accessibility attributes need IDs to connect elements:

```html
<label for="email">Email</label>
<input id="email" aria-describedby="email-hint" />
<p id="email-hint">We never share it.</p>
```

Hardcoding `id="email"` breaks when a component is used twice on a page (duplicate IDs). Alternatives have problems:

| Approach | Problem |
|---|---|
| Hardcoded string | Duplicates when reused |
| `Math.random()` / `uuid()` | Different on server vs client → hydration mismatch; changes every render |
| Global counter (`id++`) | Order can differ between server and client; breaks with concurrent rendering |

`useId` builds the ID from the component's **position in the tree**, which is the same on server and client.

## Example: reusable field

```jsx
function TextField({ label, hint }) {
  const id = useId();
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-describedby={`${id}-hint`} />
      <p id={`${id}-hint`}>{hint}</p>
    </>
  );
}
```

## Multiple IDs from one call

Call `useId` once and add suffixes:

```jsx
const id = useId();
const buttonId = `${id}-button`;
const panelId = `${id}-panel`;
```

## Common use cases

- `htmlFor` / `id` on labels and inputs
- `aria-describedby`, `aria-labelledby`, `aria-controls`
- Accordion, tabs, tooltips, dialogs, comboboxes
- SVG `id`s for gradients, masks, clip paths (must be unique per page)

## Don't use it for

- **List `key`s.** Keys should come from your data (`item.id`), so React can match items across renders.
- **CSS selectors.** The generated characters (`:` or `«»`) aren't valid in `querySelector` without escaping. Use `CSS.escape(id)` if you must.
- **Database or global unique IDs.** It's only unique within the rendered React tree.

## Multiple React roots

If you have several React apps on one page, give each root a prefix so IDs don't clash:

```jsx
createRoot(el, { identifierPrefix: 'app1-' });
hydrateRoot(el, <App />, { identifierPrefix: 'app1-' });
```

## Run the demo

```bash
npm install
npm run dev
```

The demo shows reusable form fields, many checkbox instances and an accessible accordion, each with its generated ID visible.
