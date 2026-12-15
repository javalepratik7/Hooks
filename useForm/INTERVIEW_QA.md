# useForm (react-hook-form): Interview Questions & Answers

### 1. What is `useForm`?
The main hook of the **react-hook-form** library (not built into React). It gives you `register`, `handleSubmit`, `formState` and helpers to manage form values, validation and submission.

### 2. Why is react-hook-form faster than a `useState`-based form?
It uses **uncontrolled inputs**: values live in the DOM and are read through refs. Typing doesn't update React state, so the form doesn't re-render on every keystroke. It re-renders only when a `formState` property you read changes (e.g. a new error).

### 3. What does `register` return?
`{ name, ref, onChange, onBlur }`. You spread it on the input: `<input {...register('email')} />`. The `ref` lets the library read the value and focus the field on error.

### 4. What does `handleSubmit` do?
`handleSubmit(onValid, onInvalid?)` returns an event handler. It prevents the default submit, runs validation, then calls `onValid(data)` if the form is valid or `onInvalid(errors)` if not. If `onValid` returns a promise, `isSubmitting` stays `true` until it settles.

### 5. What validation options are there?
Built-in rules (`required`, `min`, `max`, `minLength`, `maxLength`, `pattern`), custom `validate` functions (sync or async, single or an object of several), and schema validation through a `resolver` (Zod, Yup, etc.).

### 6. How do you validate that two fields match (confirm password)?
`validate` receives all form values as its second argument:
```jsx
register('confirm', {
  validate: (v, values) => v === values.password || 'Passwords do not match',
});
```

### 7. What are the validation modes?
`onSubmit` (default), `onBlur`, `onChange`, `onTouched` and `all`. `mode` sets when validation first runs; `reValidateMode` sets when it runs after a submit.

### 8. Why is `formState` a Proxy?
So it knows which properties you read. If you never read `isDirty`, changes to it don't trigger re-renders. That's why you should destructure `formState` during render, not inside a callback.

### 9. `watch` vs `getValues` vs `useWatch`?
| | Re-renders | Use |
|---|---|---|
| `watch` | The component that called `useForm` | Show UI based on a value |
| `useWatch` | Only the component calling it | Isolate re-renders in a child |
| `getValues` | Never | Read values in an event handler |

### 10. When do you need `Controller`?
For **controlled** components that don't give a ref to a native input (React Select, MUI, date pickers, custom widgets). `Controller` passes `field = { value, onChange, onBlur, name, ref }` into `render`. `useController` is the hook version.

### 11. How do you handle dynamic lists of fields?
With `useFieldArray({ control, name })`. It returns `fields` and methods such as `append`, `remove`, `insert`, `move`, `swap`, `update`, `replace`. Use `field.id` as the key, not the index, or inputs will show the wrong values after removing a row.

### 12. How do you fill an edit form with data from an API?
Either call `reset(data)` when the data arrives, or pass an async function as `defaultValues`:
```jsx
useForm({ defaultValues: async () => fetch('/api/user').then(r => r.json()) });
```
While it loads, `formState.isLoading` is `true`.

### 13. What is the difference between `reset()` and `reset(values)`?
`reset()` restores the **defaultValues**. `reset(values)` sets new values **and makes them the new defaults**, so `isDirty` becomes `false`. Call `reset(data)` after a successful save.

### 14. How do you show errors returned by the server?
Use `setError`:
```jsx
setError('email', { type: 'server', message: 'Email already registered' });
setError('root.server', { message: 'Something went wrong' }); // form-level
```
The error is cleared the next time that field is validated, or with `clearErrors`.

### 15. What is `isDirty` vs `dirtyFields` vs `touchedFields`?
- `isDirty`: any value differs from `defaultValues`.
- `dirtyFields`: which fields differ.
- `touchedFields`: which fields the user has focused and blurred.
`isDirty` is reliable only when you provide `defaultValues` for every field.

### 16. How do you set a value from code?
`setValue(name, value, { shouldValidate, shouldDirty, shouldTouch })`. By default it doesn't validate or mark the field dirty.

### 17. How do you trigger validation manually?
`trigger()` validates all fields; `trigger('email')` or `trigger(['a', 'b'])` validates some. It returns a promise of `true`/`false`. Useful for multi-step forms before moving to the next step.

### 18. How do you share one form across many components?
Wrap the tree in `<FormProvider {...methods}>` and call `useFormContext()` in children to get `register`, `control`, etc. Avoids passing them as props.

### 19. Why use a schema resolver (Zod/Yup)?
All rules live in one schema that you can reuse on the server, and with Zod you get TypeScript types for free (`z.infer<typeof schema>`). Install `@hookform/resolvers` and pass `resolver: zodResolver(schema)`.

### 20. Why does a number input give me a string?
HTML inputs always return strings. Use `register('age', { valueAsNumber: true })` (or `valueAsDate`), or convert in a Zod schema with `z.coerce.number()`.

### 21. Why doesn't `register` work with my custom input component?
The component must forward the `ref` (and pass `onChange`, `onBlur`, `name`) to the real `<input>`. In React 19 `ref` is a normal prop; in React 18 use `forwardRef`. If you can't, use `Controller`.

### 22. react-hook-form vs Formik?
| | react-hook-form | Formik |
|---|---|---|
| Inputs | Uncontrolled (refs) | Controlled (state) |
| Re-renders | Few | On every change |
| Bundle size | Small, no dependencies | Larger |
| API | Hooks | Components + hooks |
| Maintenance | Active | Slower |

### 23. How does react-hook-form relate to React 19 form features?
React 19 adds `useActionState`, `useFormStatus` and form `action`s for submitting to (server) actions. They handle **submission and pending state**, not field-level validation. react-hook-form handles validation and field state; you can use both together.

### 24. How would you build a multi-step form?
One `useForm` (often in a `FormProvider`) for all steps. On "Next", call `await trigger(stepFieldNames)` and move on only if it returns `true`. Set `shouldUnregister: false` (the default) so values of hidden steps are kept.

### 25. What does `shouldUnregister` do?
When `true`, a field's value is removed when its input unmounts (e.g. conditional fields). Default `false` keeps the value even when the input is hidden.
