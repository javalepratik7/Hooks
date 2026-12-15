# useForm (react-hook-form)

> Manages form values, validation and submission with very few re-renders.

`useForm` is **not** a built-in React hook. It comes from the [react-hook-form](https://react-hook-form.com) library:

```bash
npm i react-hook-form
```

## Syntax

```jsx
import { useForm } from 'react-hook-form';

const {
  register,       // connect an input to the form
  handleSubmit,   // wraps your submit function, runs validation first
  formState,      // errors, isSubmitting, isDirty, isValid, ...
  watch,          // read live values (re-renders the form)
  reset,          // reset values (optionally to new defaults)
  setValue,       // set a field's value from code
  getValues,      // read values without re-rendering
  setError,       // add an error yourself (e.g. from the server)
  clearErrors,
  trigger,        // run validation on demand
  control,        // pass to Controller / useFieldArray / useWatch
} = useForm({
  defaultValues: { email: '' },  // object, or async function
  mode: 'onSubmit',              // when to validate the first time
});
```

## Why it is fast: uncontrolled inputs

A normal controlled form keeps every value in `useState`, so **each keystroke re-renders the whole form**.

react-hook-form keeps values **inside the DOM inputs** and reads them through refs. `register` returns `{ name, ref, onChange, onBlur }`; spread it on the input:

```jsx
<input {...register('email', { required: 'Email is required' })} />
```

The component re-renders only when something you **read** from `formState` changes (for example a new error). `formState` is a Proxy: if you never read `isDirty`, changes to it don't re-render.

## Basic example

```jsx
function LoginForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    await api.login(data);           // data = { email, password }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <input {...register('email', {
        required: 'Email is required',
        pattern: { value: /^\S+@\S+$/, message: 'Invalid email' },
      })} />
      {errors.email && <p>{errors.email.message}</p>}

      <input type="password" {...register('password', { required: true, minLength: 8 })} />
      {errors.password && <p>Min 8 characters</p>}

      <button disabled={isSubmitting}>Log in</button>
    </form>
  );
}
```

`handleSubmit(onSubmit)` validates first. It calls `onSubmit(data)` only when the form is valid; otherwise it fills `errors` and focuses the first bad field.

## Validation rules

| Rule | Example |
|---|---|
| `required` | `required: 'Required'` |
| `minLength` / `maxLength` | `minLength: { value: 3, message: 'Too short' }` |
| `min` / `max` | `min: { value: 18, message: '18+' }` |
| `pattern` | `pattern: { value: /regex/, message: '...' }` |
| `validate` | `validate: (v, allValues) => v === allValues.password \|\| 'No match'` |
| `validate` (several) | `validate: { hasNumber: v => /\d/.test(v) \|\| 'Need a number' }` |
| `valueAsNumber` / `valueAsDate` | Converts the string value |

`validate` can be **async** (e.g. check if a username is taken).

## Validation `mode`

| Mode | Validates |
|---|---|
| `onSubmit` (default) | On submit, then on every change |
| `onBlur` | When a field loses focus |
| `onChange` | On every change (most re-renders) |
| `onTouched` | On first blur, then on every change |
| `all` | On blur and change |

`reValidateMode` (default `onChange`) controls validation **after** the first submit.

## formState

| Property | Meaning |
|---|---|
| `errors` | `{ field: { type, message } }` |
| `isSubmitting` | `true` while an async `onSubmit` runs |
| `isSubmitted` / `isSubmitSuccessful` / `submitCount` | Submit history |
| `isDirty` / `dirtyFields` | Values differ from `defaultValues` |
| `touchedFields` | Fields the user has blurred |
| `isValid` | No errors (works with every mode in v7.4x+) |
| `isLoading` | Async `defaultValues` still loading |

Destructure what you need **during render** so the Proxy subscribes to it.

## watch vs getValues vs useWatch

| | Re-renders? | Use |
|---|---|---|
| `watch('field')` | Yes, the **whole form component** | Show something based on a value |
| `useWatch({ control, name })` | Yes, **only the component that calls it** | Isolate re-renders in a child |
| `getValues('field')` | No | Read values inside a handler |

## Controller: for controlled components

Components like React Select, MUI or date pickers don't expose a ref to a real `<input>`; they take `value` and `onChange`. Wrap them with `Controller`:

```jsx
<Controller
  name="rating"
  control={control}
  rules={{ required: true }}
  render={({ field, fieldState }) => <StarRating {...field} />}
/>
```

`field` = `{ value, onChange, onBlur, name, ref }`. The hook version is `useController`.

## useFieldArray: dynamic lists

```jsx
const { fields, append, remove, insert, move, swap, update, replace } =
  useFieldArray({ control, name: 'items' });

fields.map((field, index) => (
  <input key={field.id} {...register(`items.${index}.name`)} />
));
```

- Use **`field.id` as the key**, never the index.
- Give `append` a full object: `append({ name: '', qty: 1 })`.

## Schema validation (Zod / Yup)

```bash
npm i @hookform/resolvers zod
```

```jsx
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const schema = z.object({
  email: z.string().email(),
  age: z.number().min(18),
});

const { register } = useForm({ resolver: zodResolver(schema) });
```

Keeps validation in one place and gives TypeScript types with `z.infer<typeof schema>`.

## Common patterns

```jsx
// Load data into an edit form
useEffect(() => { if (user) reset(user); }, [user, reset]);
// or: useForm({ defaultValues: async () => fetchUser() })

// Server error after submit
setError('email', { type: 'server', message: 'Email already registered' });

// Error for the whole form
setError('root.server', { message: 'Something went wrong' });
// read with errors.root?.server?.message

// Set a value from code and validate it
setValue('country', 'IN', { shouldValidate: true, shouldDirty: true });

// After a successful save, make the saved values the new defaults
reset(data);
```

## Sharing a form across components: FormProvider

```jsx
const methods = useForm();
<FormProvider {...methods}>
  <form onSubmit={methods.handleSubmit(onSubmit)}>
    <AddressFields />
  </form>
</FormProvider>

function AddressFields() {
  const { register } = useFormContext();
  return <input {...register('city')} />;
}
```

## Common mistakes

- Forgetting to spread `register`: `<input register('x') />` does nothing; use `{...register('x')}`.
- Using the index as the key in `useFieldArray`.
- Calling `watch()` with no arguments in a large form (re-renders on every keystroke).
- Expecting `reset()` with no arguments to use the latest data: it goes back to **defaultValues**. Pass the data: `reset(data)`.
- Number inputs return **strings** unless you add `valueAsNumber: true`.
- Putting `useForm` values into `useState` "to keep them in sync". The form already stores them.
- Using `register` on a component that doesn't forward `ref` to the input: use `Controller`.

## Demo in this folder

| # | Demo | Shows |
|---|---|---|
| 1 | Basic form | `register`, rules, `errors`, `valueAsNumber` |
| 2 | Signup | `mode`, `watch`, `validate` (sync, async, cross-field), `isSubmitting`, `reset`, `formState` flags |
| 3 | Invoice | `useFieldArray`, `useWatch` for a live total |
| 4 | Review | `Controller` with a custom star rating, `setValue` |
| 5 | Edit profile | Async `defaultValues`, `isLoading`, `setError` from the server, `reset(data)` |

```bash
npm install
npm run dev
```
