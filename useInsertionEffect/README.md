# useInsertionEffect

> Injects styles before DOM changes. Built for CSS-in-JS library authors.

## Syntax

```jsx
useInsertionEffect(() => {
  // insert <style> tags
  return () => { /* cleanup */ };
}, [dependencies]);
```

## Important

**You will almost never use this in app code.** It exists for library authors (styled-components, Emotion and similar) who generate CSS at runtime. Interviewers mainly check that you know it exists, why, and how its timing compares to the other effects.

## Timing

```
Render
  → useInsertionEffect   (before React changes the DOM)
  → React updates the DOM
  → useLayoutEffect      (DOM ready, before paint)
  → Browser paints
  → useEffect            (after paint)
```

## Why it exists

CSS-in-JS libraries create `<style>` rules while rendering. If they insert styles:

- **during render**: it's impure, and in concurrent rendering React may render many times without committing, which causes extra style recalculations.
- **in `useLayoutEffect`**: other layout effects (e.g. a tooltip measuring itself) might run first and read layout **before** the styles exist, so measurements are wrong. Inserting styles also forces the browser to recalculate layout again.

`useInsertionEffect` runs **before any layout effect reads the DOM**, so styles are in place when other code measures.

## Example: tiny CSS-in-JS hook

```jsx
const inserted = new Set();

function useCss(rule) {
  const className = hash(rule);

  useInsertionEffect(() => {
    if (inserted.has(className)) return;
    inserted.add(className);
    const style = document.createElement('style');
    style.textContent = `.${className} { ${rule} }`;
    document.head.appendChild(style);
  }, [className, rule]);

  return className;
}

function Button() {
  const cls = useCss('color: white; background: blue;');
  return <button className={cls}>Click</button>;
}
```

## Limitations

- **Refs are not attached yet**, so you can't read DOM nodes.
- **You can't schedule updates** (`setState`) inside it.
- It **does not run on the server**. For SSR, libraries collect styles during render and output them with the HTML.

## Comparison

| | `useInsertionEffect` | `useLayoutEffect` | `useEffect` |
|---|---|---|---|
| Runs | Before DOM mutations | After DOM mutations, before paint | After paint |
| Refs available | ❌ | ✅ | ✅ |
| Can set state | ❌ | ✅ | ✅ |
| Typical user | CSS-in-JS libraries | Measuring layout | Everything else |

## Run the demo

```bash
npm install
npm run dev
```

The demo builds a mini CSS-in-JS hook and logs the order of the three effect types.
