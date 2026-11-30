# useTransition: Interview Questions & Answers

### 1. What is `useTransition`?
A React 18 hook that lets you mark some state updates as **non-urgent** (transitions). It returns `[isPending, startTransition]`. React keeps the UI responsive by rendering urgent updates first and interrupting transitions when needed.

### 2. What problem does it solve?
A slow render (big list, heavy chart, slow tab) blocking user input. Without transitions, typing or clicking freezes until the render finishes. With transitions, the input updates immediately and the heavy part renders in the background.

### 3. What does `isPending` tell you?
That a transition has started but its render hasn't been committed yet. Use it to show a spinner, dim old content, or disable a button.

### 4. Can transitions be interrupted?
Yes. If a new urgent update (e.g. another keystroke) comes in, React abandons the in-progress transition render and starts over with the latest state. This is the key benefit of concurrent rendering.

### 5. Why can't you put a controlled input's value in a transition?
The input must reflect each keystroke immediately. If its value update is low priority, the typed characters lag or get lost. Keep two states: one urgent for the input, one in a transition for the expensive result.

### 6. Difference between `useTransition` and `useDeferredValue`?
`useTransition` wraps a **state update** you control and gives `isPending`. `useDeferredValue` wraps a **value** (often from props) and returns a lagging copy. Same underlying mechanism.

### 7. Difference between transitions and debouncing?
Debounce waits a fixed time before doing anything, even on a fast device. Transitions start rendering immediately but at lower priority and can be interrupted. No fixed delay, so they adapt to device speed. They solve **rendering** cost; debounce is still useful to limit **network** requests.

### 8. How do transitions interact with Suspense?
If an update in a transition suspends, React keeps showing the current UI instead of replacing it with the Suspense fallback. Without a transition, the fallback would appear (e.g. a full-page spinner during navigation).

### 9. What changed in React 19?
`startTransition` accepts **async functions**. `isPending` stays true for the whole async operation. These are called **Actions** and power `useActionState`, `<form action>` and `useOptimistic`.

### 10. Why do state updates after `await` need another `startTransition`?
React loses track of the transition context after an `await` (a JavaScript limitation). Wrap updates after `await` in `startTransition` again so they're still treated as part of the transition.

### 11. Does `useTransition` make rendering faster?
No. The work takes the same time. It changes **priority** so the app stays responsive. To make rendering faster, use memoisation, virtualisation or reduce work.

### 12. Is the callback passed to `startTransition` delayed?
No. It runs immediately and synchronously. Only the state updates inside it are marked as low priority.

### 13. What's the difference between `useTransition` and the standalone `startTransition`?
Same effect, but the standalone `import { startTransition } from 'react'` doesn't give `isPending`. Use it outside components (routers, stores).

### 14. Give real-world examples.
- Filtering a large table while typing.
- Switching tabs with heavy content.
- Router navigation (React Router and Next.js use transitions internally).
- Submitting forms with React 19 Actions.

### 15. What is concurrent rendering?
React's ability to prepare multiple versions of the UI, pause, resume and abandon renders. Transitions are the main way to opt into it. Without transitions (or deferred values), updates render synchronously as before.
