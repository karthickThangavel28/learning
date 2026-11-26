# 04 — Advanced Hooks & Component Patterns

## Important Topics
- `useReducer` and when to choose it over `useState`
- `useMemo` and `useCallback`
- Context API: providers, performance, splitting contexts
- Higher-Order Components (HOC)
- Render props
- Compound components
- Controlled vs uncontrolled component APIs
- Container / presentational pattern
- Portals
- Error boundaries
- `useSyncExternalStore`

## Core Concepts
- `useReducer` centralizes state transitions in a pure function `(state, action) => newState`, which is useful when updates are complex or related.
- `useMemo` caches a **value**; `useCallback` caches a **function**. Both are optimizations that only help when something depends on referential equality (memoized children, effect dependencies).
- **Context** solves prop drilling but every consumer re-renders when the provided value changes.
- Reusable-logic patterns evolved from **mixins → HOCs → render props → custom hooks**. Hooks are the default today; HOCs and render props still appear in libraries.

---

## Interview Questions

### Q1. What is `useReducer`?
An alternative to `useState` for complex state logic.
```jsx
function reducer(state, action) {
  switch (action.type) {
    case "inc": return { count: state.count + 1 };
    case "reset": return { count: 0 };
    default: throw new Error("Unknown action");
  }
}
const [state, dispatch] = useReducer(reducer, { count: 0 });
dispatch({ type: "inc" });
```

### Q2. `useState` vs `useReducer`?
Use `useState` for independent, simple values. Use `useReducer` when the next state depends on the previous in complex ways, many fields change together, or you want testable update logic separate from the component. `dispatch` is stable, so it's easy to pass down.

### Q3. What does `useMemo` do?
Caches the result of a calculation between renders until a dependency changes.
```jsx
const visible = useMemo(() => todos.filter(t => t.done === showDone), [todos, showDone]);
```

### Q4. What does `useCallback` do?
Caches a function definition so its reference stays the same between renders.
```jsx
const handleClick = useCallback(() => onSelect(id), [onSelect, id]);
```
`useCallback(fn, deps)` is equivalent to `useMemo(() => fn, deps)`.

### Q5. When should you use `useMemo`/`useCallback`, and when not?
Use them when:
- The calculation is noticeably slow (measure first).
- The value/function is passed to a `React.memo` child.
- The value/function is a dependency of another hook.
Don't wrap everything: memoization has its own cost and adds complexity. With the **React Compiler**, most manual memoization becomes unnecessary.

### Q6. What is `React.memo`?
A higher-order component that skips re-rendering when props are shallowly equal to the previous props.
```jsx
const Row = React.memo(function Row({ item, onClick }) { /* ... */ });
```
It breaks if you pass new objects or inline functions every render, which is why it's paired with `useMemo`/`useCallback`.

### Q7. What is the Context API and when should you use it?
A way to pass data through the tree without props. Good for app-wide, rarely changing values: theme, locale, current user, auth. Not ideal for frequently changing global state, because every consumer re-renders on each change.

### Q8. How do you avoid unnecessary re-renders with Context?
- **Memoize** the value: `const value = useMemo(() => ({ user, login }), [user]);`
- **Split** contexts (state context vs dispatch context; separate unrelated data).
- Keep the provider close to where it's needed.
- For high-frequency updates, use a store with selectors (Zustand, Redux, `useSyncExternalStore`).

### Q9. What is a Higher-Order Component (HOC)?
A function that takes a component and returns a new, enhanced component.
```jsx
function withAuth(Component) {
  return function Wrapped(props) {
    const user = useUser();
    if (!user) return <Navigate to="/login" />;
    return <Component {...props} user={user} />;
  };
}
```
Downsides: wrapper hell, prop name collisions, harder typing. Custom hooks usually replace them.

### Q10. What are render props?
A component takes a function prop and calls it to decide what to render.
```jsx
<MouseTracker render={({ x, y }) => <p>{x}, {y}</p>} />
```
Mostly replaced by custom hooks, but still used in some libraries (e.g., Formik, Downshift).

### Q11. What are compound components?
A group of components that share implicit state through context, giving a flexible API.
```jsx
<Tabs defaultValue="a">
  <Tabs.List><Tabs.Trigger value="a">A</Tabs.Trigger></Tabs.List>
  <Tabs.Panel value="a">Content A</Tabs.Panel>
</Tabs>
```
Used heavily in Radix UI, Headless UI, and Reach UI.

### Q12. What are portals?
Render children into a DOM node outside the parent hierarchy while keeping them in the React tree (context and event bubbling still work through React parents).
```jsx
createPortal(<Modal />, document.getElementById("modal-root"));
```
Used for modals, tooltips, and dropdowns that must escape `overflow: hidden` or `z-index` stacking.

### Q13. What is an error boundary?
A class component that catches errors thrown during **rendering**, in lifecycle methods, and in constructors of its children, and shows a fallback UI.
```jsx
class ErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, info) { logError(error, info.componentStack); }
  render() { return this.state.hasError ? <h1>Something went wrong</h1> : this.props.children; }
}
```
In practice, many teams use the `react-error-boundary` package.

### Q14. What do error boundaries NOT catch?
Errors in event handlers, async code (`setTimeout`, promises not tied to rendering), server-side rendering, and errors thrown in the boundary itself. Use `try/catch` in handlers. (Errors thrown by `use(promise)` rejections and by transitions **do** reach boundaries.)

### Q15. Controlled vs uncontrolled component APIs (for your own components)?
A **controlled** component gets its value and onChange from the parent (`<Accordion open={open} onToggle={setOpen} />`). An **uncontrolled** one manages its own state with an optional `defaultOpen`. Good libraries support both.

---

## More Important Interview Questions

### Q16. What is `useSyncExternalStore`?
The correct way to subscribe to an external store (Redux, browser APIs) so reads stay consistent during concurrent rendering (no "tearing").
```jsx
const isOnline = useSyncExternalStore(
  cb => { addEventListener("online", cb); addEventListener("offline", cb);
          return () => { removeEventListener("online", cb); removeEventListener("offline", cb); }; },
  () => navigator.onLine,     // client snapshot
  () => true                  // server snapshot
);
```

### Q17. What is the container / presentational pattern?
Containers handle data and logic; presentational components only render props. Hooks made this less necessary, since a custom hook can play the container role, but the separation still helps testing and reuse.

### Q18. What is the "state reducer" pattern?
A component lets users pass their own reducer to override how its internal state changes, giving full control without making it fully controlled (popularized by Downshift).

### Q19. What is the "props getter" pattern?
A hook returns functions that produce props to spread onto elements, merging the library's handlers with the user's.
```jsx
const { getToggleProps } = useToggle();
<button {...getToggleProps({ onClick: track })}>Toggle</button>
```

### Q20. What is the "slot" or "element as prop" pattern?
Pass JSX elements into named props to control layout without prop drilling:
```jsx
<Page header={<Header user={user} />} footer={<Footer />} />
```
Because `<Header>` is created in the parent, it doesn't re-render when `Page`'s own state changes.

### Q21. How does `useReducer` + Context create a mini-Redux?
```jsx
const StateCtx = createContext(); const DispatchCtx = createContext();
function Provider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial);
  return <DispatchCtx value={dispatch}><StateCtx value={state}>{children}</StateCtx></DispatchCtx>;
}
```
Splitting dispatch into its own context means components that only dispatch don't re-render on state changes.

### Q22. Why must reducers be pure?
React may call them more than once (Strict Mode, concurrent rendering). Side effects inside reducers would run twice or at the wrong time. Do side effects in handlers or effects.

### Q23. What does `React.memo`'s second argument do?
A custom comparison function `(prevProps, nextProps) => boolean`; returning `true` means "equal, skip render." Use carefully—a wrong comparison causes stale UI.

### Q24. What are the downsides of memoizing everything?
Extra memory, extra comparison work every render, more complex code, and dependency arrays that are easy to get wrong. If one dependency changes every render, memoization does nothing.

### Q25. HOC vs render props vs custom hook — which to pick?
Custom hooks for sharing logic in most cases (no extra tree nesting, easy to compose and type). HOCs when you need to wrap a component (e.g., route guards, or third-party APIs that expect components). Render props when the consumer needs to control rendering inline.
