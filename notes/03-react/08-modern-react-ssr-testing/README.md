# 08 — Modern React (18/19), SSR, Next.js, Testing & Coding Questions

## Important Topics
- Concurrent rendering: `useTransition`, `startTransition`, `useDeferredValue`
- React 19 features: Actions, `use`, `ref` as prop, metadata, Server Components
- CSR vs SSR vs SSG vs ISR vs streaming
- Hydration and hydration errors
- React Server Components (RSC) and Server Functions (`"use server"`)
- Next.js App Router basics
- Testing: React Testing Library, Jest/Vitest, MSW, Playwright
- TypeScript with React
- Styling approaches
- Common coding tasks

## Core Concepts
- **Concurrent rendering** lets React prepare multiple versions of the UI and interrupt low-priority work (transitions) for urgent updates (typing).
- **Server Components** run only on the server (or at build time), can access data directly, and send no JS to the client. **Client Components** (`"use client"`) handle interactivity.
- **Hydration** attaches event handlers and state to server-rendered HTML so it becomes interactive. Server and client must render the same markup.
- Test **behavior, not implementation**: render, interact like a user, and assert on what the user sees.

---

## Interview Questions

### Q1. What is concurrent rendering?
A React 18+ capability where rendering is interruptible. React can start rendering an update, pause to handle something more urgent, then resume or discard the work. It's opt-in through features like transitions, `useDeferredValue`, and Suspense.

### Q2. What does `useTransition` do?
Marks a state update as **non-urgent**, so urgent updates (typing, clicks) stay responsive, and gives you a pending flag.
```jsx
const [isPending, startTransition] = useTransition();
function onTabClick(tab) {
  startTransition(() => setTab(tab)); // can be interrupted
}
```
In React 19, the transition function can be `async`.

### Q3. What does `useDeferredValue` do?
Returns a "lagging" copy of a value. React first re-renders with the old value, then renders the new value in the background.
```jsx
const deferredQuery = useDeferredValue(query);
<SearchResults query={deferredQuery} /> // input stays snappy
```
Use it when you don't control the state update (e.g., value comes from props).

### Q4. What are the major React 19 features?
Actions (`<form action>`, `useActionState`, `useFormStatus`, `useOptimistic`), the `use` API, `ref` as a regular prop, `<Context>` as a provider, ref cleanup functions, native `<title>`/`<meta>`/`<link>` support in components, stylesheet and resource preloading, stable Server Components and Server Functions, and better hydration error messages.

### Q5. What is the `use` API?
Reads a resource during render: a **promise** (suspends until it resolves) or a **context**. Unlike hooks, it can be called inside conditions and loops.
```jsx
function Comments({ commentsPromise }) {
  const comments = use(commentsPromise); // suspends → nearest <Suspense>
  return comments.map(c => <p key={c.id}>{c.text}</p>);
}
```
Don't create the promise inside the same component's render; pass it in from a server component or cache it.

### Q6. CSR vs SSR vs SSG vs ISR?
- **CSR:** browser downloads JS and renders everything. Simple hosting; slower first paint and weaker SEO.
- **SSR:** server renders HTML per request. Fast first paint, good SEO, needs a server.
- **SSG:** HTML generated at build time. Fastest; content can go stale.
- **ISR:** SSG plus regeneration in the background after a time or on demand.

### Q7. What is hydration?
React running on the client over server-rendered HTML, attaching event listeners and making it interactive without recreating the DOM (`hydrateRoot`).

### Q8. What causes hydration mismatch errors?
Server and client render different output: `Date.now()`/`Math.random()` in render, reading `window`/`localStorage` during render, locale/timezone differences, invalid HTML nesting (`<div>` inside `<p>`), browser extensions. Fix: render client-only values in `useEffect`, or use `suppressHydrationWarning` for unavoidable text differences.

### Q9. What are React Server Components (RSC)?
Components that render on the server only. They can be `async`, read databases/files directly, keep secrets on the server, and send **zero JavaScript** for themselves. They can't use state, effects, or browser APIs.
```jsx
// app/page.jsx (Server Component by default in Next.js App Router)
export default async function Page() {
  const posts = await db.post.findMany();
  return <PostList posts={posts} />;
}
```

### Q10. What does `"use client"` mean?
It marks the boundary where a module (and everything it imports) becomes part of the client bundle, so it can use state, effects, and event handlers. Server components can render client components, passing serializable props.

### Q11. What are Server Functions (`"use server"`)?
Async functions that run on the server but can be called from client components or used as form actions. The framework creates the network endpoint for you.
```jsx
"use server";
export async function createPost(formData) {
  await db.post.create({ data: { title: formData.get("title") } });
}
```
Treat them like public API endpoints: validate input and check auth.

### Q12. What is streaming SSR?
The server sends HTML in chunks as it becomes ready. With `<Suspense>`, the shell is sent first and slower sections stream in later (`renderToPipeableStream`, `renderToReadableStream`), improving time-to-first-byte and allowing selective hydration.

### Q13. What is React Testing Library's philosophy?
"The more your tests resemble the way your software is used, the more confidence they give you." Query by role, label, and text (`getByRole("button", { name: /save/i })`) rather than class names or component internals.

### Q14. Write a basic component test.
```jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("increments the counter", async () => {
  render(<Counter />);
  await userEvent.click(screen.getByRole("button", { name: /increment/i }));
  expect(screen.getByText("Count: 1")).toBeInTheDocument();
});
```

### Q15. `getBy` vs `queryBy` vs `findBy`?
- `getBy`: throws if not found. Use for elements that should exist.
- `queryBy`: returns `null` if not found. Use to assert absence.
- `findBy`: returns a promise and waits (retries). Use for elements that appear asynchronously.

---

## More Important Interview Questions

### Q16. How do you mock API calls in tests?
Use **MSW** (Mock Service Worker) to intercept network requests at the network level, so components use real `fetch` code. Alternatively mock modules with `vi.mock`/`jest.mock`. Wrap components needing providers (router, query client) in a custom `render`.

### Q17. How do you test custom hooks?
```jsx
import { renderHook, act } from "@testing-library/react";
const { result } = renderHook(() => useCounter());
act(() => result.current.increment());
expect(result.current.count).toBe(1);
```

### Q18. Unit vs integration vs E2E tests in React?
Unit: one function/hook/component in isolation (Vitest/Jest). Integration: several components together with mocked network (RTL + MSW). E2E: the real app in a real browser (Playwright, Cypress). Most value usually comes from integration tests.

### Q19. How do you type props, events, and refs in TypeScript?
```tsx
type ButtonProps = React.ComponentProps<"button"> & { variant?: "primary" | "ghost" };
const onChange = (e: React.ChangeEvent<HTMLInputElement>) => setValue(e.target.value);
const ref = useRef<HTMLInputElement>(null);
const [user, setUser] = useState<User | null>(null);
```

### Q20. What are the common styling approaches in React?
Plain CSS / CSS Modules (scoped class names), utility CSS (**Tailwind**), CSS-in-JS (styled-components, Emotion; runtime cost, tricky with RSC), zero-runtime CSS-in-JS (vanilla-extract, Panda), and component libraries (MUI, Chakra, shadcn/ui + Radix).

### Q21. Coding: build a counter with increment, decrement, and reset.
```jsx
function Counter({ step = 1 }) {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(c => c - step)}>-</button>
      <button onClick={() => setCount(c => c + step)}>Increment</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
```

### Q22. Coding: build a todo list (add, toggle, delete).
```jsx
function Todos() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const add = e => {
    e.preventDefault();
    if (!text.trim()) return;
    setTodos(t => [...t, { id: crypto.randomUUID(), text, done: false }]);
    setText("");
  };
  return (
    <form onSubmit={add}>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button>Add</button>
      <ul>
        {todos.map(t => (
          <li key={t.id}>
            <input type="checkbox" checked={t.done}
              onChange={() => setTodos(ts => ts.map(x => x.id === t.id ? { ...x, done: !x.done } : x))} />
            {t.text}
            <button type="button" onClick={() => setTodos(ts => ts.filter(x => x.id !== t.id))}>×</button>
          </li>
        ))}
      </ul>
    </form>
  );
}
```

### Q23. Coding: search with debounce that fetches results.
```jsx
function Search() {
  const [q, setQ] = useState("");
  const debounced = useDebounce(q, 400);
  const [results, setResults] = useState([]);
  useEffect(() => {
    if (!debounced) return setResults([]);
    const ctrl = new AbortController();
    fetch(`/api/search?q=${encodeURIComponent(debounced)}`, { signal: ctrl.signal })
      .then(r => r.json()).then(setResults).catch(() => {});
    return () => ctrl.abort();
  }, [debounced]);
  return (<>
    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search" />
    <ul>{results.map(r => <li key={r.id}>{r.name}</li>)}</ul>
  </>);
}
```

### Q24. Output? How many times does it log, and what is shown?
```jsx
function App() {
  const [n, setN] = useState(0);
  console.log("render", n);
  return <button onClick={() => { setN(n + 1); setN(n + 1); setN(n + 1); }}>{n}</button>;
}
```
**Answer:** After one click, it shows `1`, not `3`. All three calls use the same `n` (0) from that render's closure, and they're batched into **one** re-render, logging `render 1` once (twice in Strict Mode dev). With `setN(x => x + 1)` three times it would show `3`.

### Q25. Coding: implement a reusable `Modal` with a portal, Escape to close, and click-outside.
```jsx
function Modal({ open, onClose, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = e => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="backdrop" onClick={onClose}>
      <div role="dialog" aria-modal="true" className="modal" onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>,
    document.body
  );
}
```
For production, also trap focus inside the dialog and return focus to the trigger on close (or use the native `<dialog>` element).
