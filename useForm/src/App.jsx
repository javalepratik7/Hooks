import { useState } from 'react';
import { useForm, useFieldArray, Controller, useWatch } from 'react-hook-form';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Small helper to show the submitted data
function Result({ data }) {
  if (!data) return null;
  return <pre>{JSON.stringify(data, null, 2)}</pre>;
}

// 1. Basic form: register + built-in validation rules + errors
function BasicForm() {
  const [result, setResult] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  return (
    <section>
      <h2>1. Basic form with validation</h2>
      <form onSubmit={handleSubmit(setResult)} noValidate>
        <div>
          <input placeholder="Name" {...register('name', { required: 'Name is required' })} />
          {errors.name && <p className="error">{errors.name.message}</p>}
        </div>
        <div>
          <input
            placeholder="Email"
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
            })}
          />
          {errors.email && <p className="error">{errors.email.message}</p>}
        </div>
        <div>
          <input
            type="number"
            placeholder="Age"
            {...register('age', {
              valueAsNumber: true, // gives a number instead of a string
              min: { value: 18, message: 'Must be 18 or older' },
              max: { value: 99, message: 'Must be under 100' },
            })}
          />
          {errors.age && <p className="error">{errors.age.message}</p>}
        </div>
        <button type="submit">Submit</button>
      </form>
      <Result data={result} />
    </section>
  );
}

// 2. Signup: watch, custom validate, async submit, formState flags, mode
function SignupForm() {
  const [result, setResult] = useState(null);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting, isValid, isDirty, dirtyFields, touchedFields, submitCount },
  } = useForm({
    mode: 'onTouched', // validate on blur, then on every change
    defaultValues: { username: '', password: '', confirm: '' },
  });

  const password = watch('password');

  const onSubmit = async (data) => {
    await wait(1000); // pretend API call; isSubmitting is true meanwhile
    setResult(data);
    reset(); // back to defaultValues
  };

  return (
    <section>
      <h2>2. Signup: watch, validate, async submit</h2>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div>
          <input
            placeholder="Username"
            {...register('username', {
              required: 'Username is required',
              minLength: { value: 3, message: 'At least 3 characters' },
              // async validator: pretend the server says "admin" is taken
              validate: async (v) => {
                await wait(300);
                return v !== 'admin' || 'Username already taken';
              },
            })}
          />
          {errors.username && <p className="error">{errors.username.message}</p>}
        </div>
        <div>
          <input
            type="password"
            placeholder="Password"
            {...register('password', {
              required: 'Password is required',
              validate: {
                length: (v) => v.length >= 8 || 'At least 8 characters',
                number: (v) => /\d/.test(v) || 'Must contain a number',
              },
            })}
          />
          {errors.password && <p className="error">{errors.password.message}</p>}
          <small>Strength: {password.length >= 12 ? 'strong' : password.length >= 8 ? 'ok' : 'weak'}</small>
        </div>
        <div>
          <input
            type="password"
            placeholder="Confirm password"
            {...register('confirm', {
              validate: (v, values) => v === values.password || 'Passwords do not match',
            })}
          />
          {errors.confirm && <p className="error">{errors.confirm.message}</p>}
        </div>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating…' : 'Create account'}
        </button>
        <button type="button" onClick={() => reset()}>
          Reset
        </button>
      </form>
      <small>
        isValid: {String(isValid)} · isDirty: {String(isDirty)} · submitCount: {submitCount}
        <br />
        dirty: {Object.keys(dirtyFields).join(', ') || '-'} · touched: {Object.keys(touchedFields).join(', ') || '-'}
      </small>
      <Result data={result} />
    </section>
  );
}

// 3. Dynamic list: useFieldArray
function InvoiceForm() {
  const [result, setResult] = useState(null);
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { items: [{ name: 'T-shirt', qty: 1, price: 499 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  // useWatch re-renders only this component when items change
  const items = useWatch({ control, name: 'items' });
  const total = items.reduce((sum, i) => sum + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);

  return (
    <section>
      <h2>3. Dynamic fields with useFieldArray</h2>
      <form onSubmit={handleSubmit(setResult)} noValidate>
        {fields.map((field, index) => (
          // use field.id as key, not index
          <div key={field.id}>
            <input placeholder="Item" {...register(`items.${index}.name`, { required: true })} />
            <input type="number" style={{ width: 60 }} {...register(`items.${index}.qty`, { valueAsNumber: true, min: 1 })} />
            <input type="number" style={{ width: 80 }} {...register(`items.${index}.price`, { valueAsNumber: true, min: 0 })} />
            <button type="button" onClick={() => remove(index)}>✕</button>
            {errors.items?.[index] && <p className="error">Check this row</p>}
          </div>
        ))}
        <button type="button" onClick={() => append({ name: '', qty: 1, price: 0 })}>
          + Add item
        </button>
        <button type="submit">Save</button>
      </form>
      <p>Total: ₹{total}</p>
      <Result data={result} />
    </section>
  );
}

// 4. Controller: connect a controlled component (one that has no ref / uses value+onChange)
function StarRating({ value, onChange, onBlur }) {
  return (
    <span onBlur={onBlur}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} onClick={() => onChange(n)} style={{ marginRight: 2 }}>
          {n <= value ? '★' : '☆'}
        </button>
      ))}
    </span>
  );
}

function ReviewForm() {
  const [result, setResult] = useState(null);
  const { control, register, handleSubmit, setValue, formState: { errors } } = useForm({
    defaultValues: { rating: 0, comment: '' },
  });

  return (
    <section>
      <h2>4. Controller for custom inputs</h2>
      <form onSubmit={handleSubmit(setResult)} noValidate>
        <Controller
          name="rating"
          control={control}
          rules={{ min: { value: 1, message: 'Pick a rating' } }}
          render={({ field }) => <StarRating {...field} />}
        />
        {errors.rating && <p className="error">{errors.rating.message}</p>}
        <div>
          <textarea placeholder="Comment" {...register('comment')} />
        </div>
        <button type="button" onClick={() => setValue('rating', 5, { shouldValidate: true })}>
          Set 5 stars (setValue)
        </button>
        <button type="submit">Submit review</button>
      </form>
      <Result data={result} />
    </section>
  );
}

// 5. Edit form: load data into the form with reset, server errors with setError
function EditProfileForm() {
  const [result, setResult] = useState(null);
  const { register, handleSubmit, reset, setError, formState: { errors, isDirty, isLoading } } = useForm({
    // async defaultValues: isLoading is true until it resolves
    defaultValues: async () => {
      await wait(800);
      return { name: 'Asha', city: 'Pune' };
    },
  });

  const onSubmit = async (data) => {
    await wait(500);
    if (data.city.toLowerCase() === 'mars') {
      // error returned by the "server"
      setError('city', { type: 'server', message: 'We do not deliver to Mars yet' });
      return;
    }
    setResult(data);
    reset(data); // saved values become the new defaults, so isDirty goes back to false
  };

  if (isLoading) return <section><h2>5. Edit profile</h2><p>Loading profile…</p></section>;

  return (
    <section>
      <h2>5. Edit profile: async defaults, reset, setError</h2>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <input placeholder="Name" {...register('name', { required: 'Required' })} />
        <input placeholder="City (try Mars)" {...register('city', { required: 'Required' })} />
        {errors.name && <p className="error">Name: {errors.name.message}</p>}
        {errors.city && <p className="error">{errors.city.message}</p>}
        <div>
          <button type="submit" disabled={!isDirty}>Save changes</button>
          <button type="button" onClick={() => reset()}>Undo changes</button>
        </div>
      </form>
      <Result data={result} />
    </section>
  );
}

export default function App() {
  return (
    <main>
      <h1>useForm (react-hook-form)</h1>
      <BasicForm />
      <SignupForm />
      <InvoiceForm />
      <ReviewForm />
      <EditProfileForm />
    </main>
  );
}
