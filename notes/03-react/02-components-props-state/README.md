# 02 — Components, Props & State

## Important Topics
- Function components vs class components
- Props: passing data, `children`, default values, destructuring
- State: local, immutable updates, batching
- Lifting state up, single source of truth
- Controlled vs uncontrolled components (overview)
- Composition vs inheritance
- Class component lifecycle (for legacy code)
- Pure components and purity rules
- Prop drilling
- Prop types and TypeScript

## Core Concepts
- **Props** are read-only inputs passed from a parent. **State** is private, mutable-over-time data owned by a component.
- Calling a state setter **schedules** a re-render; the new value is visible on the next render, not immediately.
- State must be treated as **immutable**: create new objects/arrays instead of mutating, because React compares by reference (`Object.is`).
- When two components need the same data, **lift state up** to their closest common parent.
- Prefer **composition** (`children`, props that take elements) over inheritance.

---

## Interview Questions

### Q1. What are props?
Arguments passed into a component, like function parameters. They are **read-only**.
```jsx
function Greeting({ name, age = 18 }) {
  return <p>{name} is {age}</p>;
}
<Greeting name="Asha" age={25} />
```

### Q2. What is state?
Data that a component owns and that changes over time. Changing it with the setter triggers a re-render.
```jsx
const [count, setCount] = useState(0);
```

### Q3. Props vs state?
| Props | State |
|---|---|
| Passed from parent | Owned by the component |
| Read-only for the child | Updated via setter |
| Changes when parent re-renders with new values | Changes when the component calls `setState` |

### Q4. What is the `children` prop?
Whatever is placed between a component's opening and closing tags.
```jsx
function Card({ children }) { return <div className="card">{children}</div>; }
<Card><h2>Title</h2></Card>
```

### Q5. Why can't you mutate state directly?
`state.items.push(x)` keeps the same reference, so React's `Object.is` check sees no change and may skip the re-render. Mutation also breaks memoization and concurrent rendering. Always create a new value:
```jsx
setItems(prev => [...prev, x]);
setUser(prev => ({ ...prev, name: "New" }));
```

### Q6. Is `setState` synchronous?
No. It schedules an update. Reading the state right after calling the setter gives the **old** value from the current render.
```jsx
setCount(count + 1);
console.log(count); // still old value
```

### Q7. What is the functional update form and when do you need it?
Pass a function that receives the latest state. Use it when the new state depends on the previous one, especially with multiple updates or in async callbacks.
```jsx
setCount(c => c + 1);
setCount(c => c + 1); // +2 total
// vs setCount(count + 1) twice → +1 total
```

### Q8. What is batching?
React groups multiple state updates into a **single re-render**. Since React 18 (with `createRoot`), batching is **automatic** everywhere: event handlers, promises, `setTimeout`, native events. Use `flushSync` to opt out.

### Q9. What is "lifting state up"?
Moving state to the nearest common parent so sibling components can share it. The parent passes the value and a setter callback down as props.

### Q10. Function vs class components?
Function components use hooks, are shorter, and are the modern standard. Class components use `this.state`, `this.setState`, and lifecycle methods. Only class components can be **error boundaries** (still true in React 19).

### Q11. What are the main class lifecycle methods?
- **Mounting:** `constructor` → `render` → `componentDidMount`
- **Updating:** `shouldComponentUpdate` → `render` → `getSnapshotBeforeUpdate` → `componentDidUpdate`
- **Unmounting:** `componentWillUnmount`
- **Errors:** `getDerivedStateFromError`, `componentDidCatch`

### Q12. How do lifecycle methods map to hooks?
```jsx
useEffect(() => { /* componentDidMount */ return () => { /* componentWillUnmount */ }; }, []);
useEffect(() => { /* componentDidUpdate for dep */ }, [dep]);
// shouldComponentUpdate → React.memo
```

### Q13. What is prop drilling and how do you avoid it?
Passing props through many layers of components that don't use them, just to reach a deep child. Avoid with **composition** (pass the element down via `children`), **Context**, or a state library.

### Q14. Composition vs inheritance in React?
React recommends composition. Instead of `class SpecialButton extends Button`, build `<Button variant="special">` or pass content through `children`/slot props:
```jsx
<Layout sidebar={<Nav />} content={<Feed />} />
```

### Q15. What does it mean for a component to be pure?
Given the same props, state, and context, it returns the same JSX and does not cause side effects during render (no mutations of outside variables, no API calls, no DOM writes). Side effects belong in event handlers or effects.

---

## More Important Interview Questions

### Q16. How do you pass data from child to parent?
The parent passes a callback; the child calls it.
```jsx
function Parent() { const [v, setV] = useState(""); return <Child onChange={setV} />; }
function Child({ onChange }) { return <input onChange={e => onChange(e.target.value)} />; }
```

### Q17. How do you set default props in function components?
Use default parameter values in destructuring: `function Btn({ size = "md" })`. `defaultProps` on function components was removed in React 19.

### Q18. How do you validate props?
Use **TypeScript** (the standard today). `prop-types` runtime checks were removed from React 19's core; the package still works but is rarely used.
```tsx
type Props = { title: string; onClose?: () => void };
function Modal({ title, onClose }: Props) { /* ... */ }
```

### Q19. Can you copy props into state?
You can, but the state won't update when the prop changes, which is a common bug. Use the prop directly or compute from it. Only copy it if you intentionally want an "initial value" (name it `initialX`), or reset the component with a `key`.

### Q20. What is derived state, and why avoid storing it?
Values that can be computed from existing props/state (e.g., `fullName` from `first` + `last`, `filteredList` from `list` + `query`). Compute them during render instead of storing them in state, to avoid getting out of sync.

### Q21. How do you update nested state?
Copy each level you change:
```jsx
setForm(prev => ({ ...prev, address: { ...prev.address, city: "Pune" } }));
```
For deep updates, consider **Immer** (`useImmer`) or flattening the state.

### Q22. How do you add, remove, and update items in array state?
```jsx
setList(l => [...l, item]);                              // add
setList(l => l.filter(x => x.id !== id));                // remove
setList(l => l.map(x => x.id === id ? { ...x, done: true } : x)); // update
```
Avoid `push`, `splice`, `sort`, and `reverse` on state directly (use `toSorted`, `toReversed`, or copy first).

### Q23. What happens when a parent re-renders?
By default, **all its children re-render** too, even if their props didn't change. Wrap children in `React.memo` to skip this when props are equal.

### Q24. How do you reset a component's state?
Change its `key`. React treats it as a new component, unmounts the old one, and mounts a fresh one with initial state.
```jsx
<Profile key={userId} userId={userId} />
```

### Q25. What is the difference between a stateful and a stateless component?
A stateful (container/smart) component manages state and logic. A stateless (presentational/dumb) component only renders from props. With hooks the line is blurrier, but separating logic (custom hooks) from presentation is still good practice.
