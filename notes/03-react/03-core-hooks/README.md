# 03 — Core Hooks

## Important Topics
- Rules of Hooks and why they exist
- `useState`: lazy initialization, functional updates
- `useEffect`: dependencies, cleanup, timing
- `useLayoutEffect` vs `useEffect`
- `useRef`: DOM refs and mutable values
- `useContext`
- Custom hooks
- Stale closures
- "You might not need an effect"

## Core Concepts
- **Hooks** let function components use state, effects, context, and refs. React tracks them by **call order**, which is why they must be called at the top level, in the same order every render.
- **Effects** synchronize a component with something **outside** React (network, DOM APIs, subscriptions, timers). They run after the commit (paint).
- Every render has its **own** props, state, and event handlers (a snapshot). Closures capture that render's values.
- **Refs** hold values that persist across renders but don't trigger re-renders when changed.

---

## Interview Questions

### Q1. What are hooks?
Functions starting with `use` that let function components "hook into" React features: state (`useState`, `useReducer`), effects (`useEffect`), context (`useContext`), refs (`useRef`), performance (`useMemo`, `useCallback`), and more. Introduced in React 16.8.

### Q2. What are the Rules of Hooks?
1. Call hooks only at the **top level**, not inside loops, conditions, or nested functions.
2. Call hooks only from **React function components** or **custom hooks**.
React stores hook state in a list per component and relies on the same call order every render. `eslint-plugin-react-hooks` enforces this. (The new `use` API is the exception: it can be called conditionally.)

### Q3. What is lazy initialization in `useState`?
Pass a function so the expensive initial value is computed only on the first render:
```jsx
const [data, setData] = useState(() => JSON.parse(localStorage.getItem("data")));
// not useState(JSON.parse(...)), which runs every render
```

### Q4. What does `useEffect` do?
Runs side effects **after** React commits to the DOM and the browser paints.
```jsx
useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id); // cleanup
}, []);
```

### Q5. Explain the dependency array options.
- No array → runs after **every** render.
- `[]` → runs once after mount (cleanup on unmount).
- `[a, b]` → runs after mount and whenever `a` or `b` changes (compared with `Object.is`).

### Q6. When does the cleanup function run?
Before the effect runs again (with the previous render's values) and when the component unmounts. In Strict Mode development, React also runs an extra setup → cleanup → setup cycle on mount.

### Q7. Why does my effect run twice in development?
`<StrictMode>` intentionally mounts, unmounts, and remounts components to check that the effect's cleanup correctly undoes its setup. It doesn't happen in production. Fix the cleanup rather than disabling Strict Mode.

### Q8. How do you fetch data in `useEffect` correctly?
Handle race conditions and unmounting:
```jsx
useEffect(() => {
  const controller = new AbortController();
  fetch(`/api/users/${id}`, { signal: controller.signal })
    .then(r => r.json())
    .then(setUser)
    .catch(err => { if (err.name !== "AbortError") setError(err); });
  return () => controller.abort();
}, [id]);
```
In real apps prefer a data library (TanStack Query, SWR) or framework loaders.

### Q9. Why can't the effect callback be `async`?
An async function returns a promise, but React expects the effect to return nothing or a cleanup function. Define an async function inside and call it.

### Q10. `useEffect` vs `useLayoutEffect`?
`useLayoutEffect` runs **synchronously after DOM mutations but before the browser paints**. Use it to measure layout (element size/position) and adjust before the user sees a flicker. It blocks painting, so prefer `useEffect` otherwise.

### Q11. What is `useRef` used for?
1. Accessing DOM nodes: `const inputRef = useRef(null); <input ref={inputRef} />; inputRef.current.focus();`
2. Storing mutable values that persist across renders without causing re-renders (timer IDs, previous values, latest callbacks).

### Q12. `useRef` vs `useState`?
Changing `ref.current` does **not** re-render and is updated synchronously. Changing state re-renders. Don't read or write `ref.current` during render (except lazy initialization); use refs in effects and handlers.

### Q13. What is a stale closure?
A function that captured old state/props from an earlier render.
```jsx
useEffect(() => {
  const id = setInterval(() => setCount(count + 1), 1000); // count is always 0
  return () => clearInterval(id);
}, []);
// Fix: setCount(c => c + 1), or add count to deps
```

### Q14. What is a custom hook?
A function starting with `use` that calls other hooks, to reuse **stateful logic** (not state itself; each call gets its own state).
```jsx
function useWindowWidth() {
  const [w, setW] = useState(window.innerWidth);
  useEffect(() => {
    const onResize = () => setW(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return w;
}
```

### Q15. What is `useContext`?
Reads the nearest value of a Context provided above the component. The component re-renders when that value changes.
```jsx
const ThemeContext = createContext("light");
<ThemeContext value="dark"><App /></ThemeContext>   // React 19 (older: <ThemeContext.Provider>)
const theme = useContext(ThemeContext);
```

---

## More Important Interview Questions

### Q16. When do you NOT need an effect?
- Transforming data for rendering → compute during render (or `useMemo`).
- Responding to a user event → put the logic in the event handler.
- Resetting state when a prop changes → use a `key`.
- Syncing derived state → compute it instead.
Effects are only for syncing with external systems.

### Q17. Why does an object or function in the dependency array cause infinite loops?
Objects and functions are recreated every render, so their reference changes every time and the effect runs every render. If the effect sets state, it loops. Fix: move the object inside the effect, depend on primitive fields, or memoize with `useMemo`/`useCallback`.

### Q18. How do you get the previous value of a prop or state?
```jsx
function usePrevious(value) {
  const ref = useRef();
  useEffect(() => { ref.current = value; });
  return ref.current;
}
```

### Q19. How do you write a `useDebounce` hook?
```jsx
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
```

### Q20. How do you write a `useFetch` hook?
```jsx
function useFetch(url) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  useEffect(() => {
    let ignore = false;
    setState(s => ({ ...s, loading: true }));
    fetch(url).then(r => r.json())
      .then(data => !ignore && setState({ data, loading: false, error: null }))
      .catch(error => !ignore && setState({ data: null, loading: false, error }));
    return () => { ignore = true; };
  }, [url]);
  return state;
}
```

### Q21. How do you write a `useLocalStorage` hook?
```jsx
function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initial;
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue];
}
```

### Q22. What is `useId`?
Generates a unique, stable ID that matches between server and client rendering. Use it for accessibility attributes, not for list keys.
```jsx
const id = useId();
<label htmlFor={id}>Email</label><input id={id} />
```

### Q23. What is `forwardRef`, and is it still needed?
Before React 19, function components couldn't receive `ref` as a prop, so you wrapped them in `forwardRef((props, ref) => ...)`. In **React 19**, `ref` is a normal prop for function components, and `forwardRef` is no longer needed.

### Q24. What is `useImperativeHandle`?
Customizes what a parent gets through a ref, exposing a limited API instead of the raw DOM node.
```jsx
function Input({ ref }) {
  const inner = useRef();
  useImperativeHandle(ref, () => ({ focus: () => inner.current.focus() }));
  return <input ref={inner} />;
}
```

### Q25. What is `useEffectEvent`?
A hook (stable in React 19.2) that creates an "effect event": a function that always sees the latest props/state but isn't a dependency. It separates non-reactive logic from the effect.
```jsx
const onConnected = useEffectEvent(() => showToast(theme));
useEffect(() => {
  const conn = connect(roomId);
  conn.on("connected", onConnected);
  return () => conn.disconnect();
}, [roomId]); // theme changes don't reconnect
```
