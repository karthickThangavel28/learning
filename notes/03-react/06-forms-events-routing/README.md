# 06 — Forms, Events & Routing

## Important Topics
- Synthetic events and event delegation
- Event handler patterns, passing arguments
- `preventDefault`, `stopPropagation`
- Controlled vs uncontrolled inputs
- Form libraries: React Hook Form, Formik; validation with Zod/Yup
- React 19 form actions: `<form action>`, `useActionState`, `useFormStatus`
- React Router: routes, nested routes, params, navigation, loaders
- Protected routes
- Client-side routing vs server routing
- Accessibility in forms

## Core Concepts
- React wraps native events in **SyntheticEvent** objects that work the same across browsers, and attaches listeners at the **root container** (event delegation).
- A **controlled** input's value is driven by React state; an **uncontrolled** input keeps its own value in the DOM and you read it with a ref or `FormData`.
- **Client-side routing** swaps components based on the URL using the History API, without a full page reload.
- React 19 **Actions** let a form submit to an async function, with pending state, errors, and optimistic updates built in.

---

## Interview Questions

### Q1. What are synthetic events?
React's cross-browser wrapper around native events, with the same interface (`stopPropagation`, `preventDefault`, `target`). The native event is at `e.nativeEvent`. Since React 17, event pooling is gone, so you can read `e` asynchronously.

### Q2. Where does React attach event listeners?
Since React 17, on the **root container** (`#root`), not on `document`. This makes it safe to run multiple React versions on one page and to embed React into other apps.

### Q3. How do you pass arguments to an event handler?
```jsx
<button onClick={() => remove(item.id)}>Delete</button>
<button onClick={e => handle(e, item.id)}>Edit</button>
```
Don't write `onClick={remove(item.id)}`, which calls it during render.

### Q4. How do you prevent default behavior?
Call `e.preventDefault()` explicitly; returning `false` does not work in React.
```jsx
<form onSubmit={e => { e.preventDefault(); save(); }}>
```

### Q5. What is a controlled input?
Its value comes from state and updates through `onChange`.
```jsx
const [email, setEmail] = useState("");
<input value={email} onChange={e => setEmail(e.target.value)} />
```
Gives full control (validation on each keystroke, formatting, conditional disabling).

### Q6. What is an uncontrolled input?
The DOM holds the value; you read it when needed.
```jsx
const ref = useRef();
<input defaultValue="hi" ref={ref} />
// on submit: ref.current.value, or new FormData(e.currentTarget)
```
Less code and fewer re-renders; good for simple forms and file inputs (`<input type="file">` is always uncontrolled).

### Q7. What is the "changing an uncontrolled input to controlled" warning?
The `value` prop switched from `undefined` to a defined value. Initialize state with `""` instead of `undefined`/`null`.

### Q8. How do you handle multiple inputs with one handler?
```jsx
const [form, setForm] = useState({ name: "", email: "" });
const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
<input name="name" value={form.name} onChange={onChange} />
```

### Q9. Why use React Hook Form?
It uses uncontrolled inputs with refs, so typing doesn't re-render the whole form. It has small bundle size, built-in validation, and schema validation through resolvers (Zod/Yup).
```jsx
const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });
<input {...register("email")} />
```

### Q10. What are form Actions in React 19?
You pass a function (sync or async) to `<form action={fn}>`. React calls it with `FormData`, tracks the pending state, and resets the form after success.
```jsx
<form action={async formData => { await save(formData.get("name")); }}>
```

### Q11. What do `useActionState` and `useFormStatus` do?
```jsx
const [error, submitAction, isPending] = useActionState(async (prev, formData) => {
  const err = await updateName(formData.get("name"));
  return err ?? null;
}, null);
<form action={submitAction}>...</form>

function SubmitButton() {           // must be inside the <form>
  const { pending } = useFormStatus();
  return <button disabled={pending}>Save</button>;
}
```

### Q12. What is `useOptimistic`?
Shows a temporary optimistic value while an async action is running; it reverts automatically if the action fails.
```jsx
const [optimisticTodos, addOptimistic] = useOptimistic(todos, (state, t) => [...state, t]);
```

### Q13. How do you set up routes with React Router?
```jsx
import { createBrowserRouter, RouterProvider } from "react-router";
const router = createBrowserRouter([
  { path: "/", element: <Layout />, children: [
    { index: true, element: <Home /> },
    { path: "users/:id", element: <User />, loader: userLoader },
    { path: "*", element: <NotFound /> },
  ]},
]);
<RouterProvider router={router} />
```

### Q14. How do you read params and navigate?
```jsx
const { id } = useParams();
const [searchParams, setSearchParams] = useSearchParams();
const navigate = useNavigate();
navigate("/login", { replace: true });
<Link to="/about">About</Link>  <NavLink to="/a" className={({ isActive }) => isActive ? "on" : ""} />
```

### Q15. How do you create a protected route?
```jsx
function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}
```
Client-side guards are only UX; the **server must still check** authorization on every request.

---

## More Important Interview Questions

### Q16. What is `<Outlet />`?
The placeholder in a parent route's element where the matched child route renders. It's how nested layouts work.

### Q17. What are loaders and actions in React Router?
`loader` fetches data **before** the route renders (read with `useLoaderData`), avoiding fetch-on-render waterfalls. `action` handles form submissions (`<Form method="post">`) and then revalidates loaders.

### Q18. `BrowserRouter` vs `HashRouter`?
`BrowserRouter` uses clean URLs (`/users/1`) with the History API but needs the server to serve `index.html` for all routes. `HashRouter` uses `/#/users/1` and works on static hosts without server config.

### Q19. `e.target` vs `e.currentTarget`?
`target` is the element where the event started (could be a child). `currentTarget` is the element the handler is attached to.

### Q20. How do you stop event propagation, and how does it work with portals?
`e.stopPropagation()`. In React, events bubble through the **React tree**, so an event inside a portal bubbles to its React parent even though the DOM node lives elsewhere.

### Q21. How do you capture events in the capture phase?
Add `Capture` to the prop name: `onClickCapture`, `onKeyDownCapture`.

### Q22. How do you debounce an input handler?
Keep the input controlled for instant feedback and debounce the side effect (search request), using a `useDebounce` hook or `useMemo(() => debounce(fn, 300), [])` with cleanup on unmount.

### Q23. How do you make forms accessible?
Link labels to inputs (`htmlFor`/`id`, `useId`), use native elements (`<button>`, `<select>`), show errors with `aria-invalid` and `aria-describedby`, manage focus after submit/errors, and support keyboard use.

### Q24. How do you validate forms?
Built-in HTML validation (`required`, `pattern`, `type="email"`), schema validation (Zod/Yup) on submit or on blur, and always **re-validate on the server**. Show field-level errors near the field.

### Q25. How do you handle a 404 / lazy routes / scroll restoration in React Router?
404: a `path: "*"` route or `errorElement`. Lazy routes: the route's `lazy: () => import("./Page")` option. Scroll restoration: `<ScrollRestoration />` in the root layout.
