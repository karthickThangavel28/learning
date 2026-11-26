# 05 — Rendering, Reconciliation & Performance

## Important Topics
- What triggers a re-render
- Render phase vs commit phase
- Reconciliation and the diffing algorithm
- Fiber architecture
- Keys and component identity
- `React.memo`, `useMemo`, `useCallback` (in practice)
- React Compiler
- Code splitting: `React.lazy`, `Suspense`, dynamic `import()`
- List virtualization
- React DevTools Profiler
- Web vitals and bundle size

## Core Concepts
- A component re-renders when **its state changes**, **its parent re-renders**, or a **context it uses changes**. Props changing is not itself a trigger; the parent re-rendering is.
- "Re-render" means React calls the function again; the **DOM is only touched if the output differs**.
- **Reconciliation** compares old and new element trees. Different element type → tear down and rebuild the subtree. Same type → update props and recurse. Keys identify children in lists.
- **Fiber** is React's internal unit of work. It allows rendering to be split up, paused, prioritized, and resumed, which powers concurrent features.
- Optimize in this order: **measure → fix structure (move state down, lift content up) → memoize → virtualize → split code**.

---

## Interview Questions

### Q1. What causes a component to re-render?
1. Its own state changes (`setState` with a different value by `Object.is`).
2. Its parent re-renders.
3. A context it consumes changes value.
4. (A subscribed external store changes, via `useSyncExternalStore`.)

### Q2. Explain the render phase and the commit phase.
**Render phase:** React calls components and diffs the new tree against the old. It is pure, and can be paused, restarted, or thrown away in concurrent mode.
**Commit phase:** React applies DOM changes, attaches refs, runs `useLayoutEffect`, lets the browser paint, then runs `useEffect`. It is synchronous and can't be interrupted.

### Q3. What is reconciliation?
The process of comparing the new element tree with the previous one to work out the minimum set of DOM updates.

### Q4. What are the assumptions of React's diffing algorithm?
A general tree diff is O(n³). React uses an O(n) heuristic based on two assumptions:
1. Elements of **different types** produce different trees, so React replaces the subtree (e.g., `<div>` → `<span>`, or `<A>` → `<B>`).
2. **Keys** identify which children are stable across renders.

### Q5. What is React Fiber?
The reconciliation engine rewritten in React 16. Each component instance has a "fiber" node holding its state, props, and links to parent/child/sibling. Work is done fiber by fiber, so React can **pause, prioritize, and resume** rendering, enabling time-slicing, Suspense, and transitions.

### Q6. Does setting state to the same value re-render?
If the new value is identical by `Object.is`, React bails out and skips rendering the children (it may still call the component once before bailing). Setting a new object with the same contents **does** re-render.

### Q7. What is the React Compiler?
A build-time tool (stable 1.0 in late 2025) that automatically memoizes components and values, so you rarely need `useMemo`, `useCallback`, or `React.memo` by hand. It requires code that follows the Rules of React (pure render, no mutation of props/state).

### Q8. How do you code-split in React?
```jsx
const Settings = React.lazy(() => import("./Settings"));
<Suspense fallback={<Spinner />}>
  <Settings />
</Suspense>
```
Split by route first (largest win), then heavy components (charts, editors, maps).

### Q9. What is `Suspense`?
A component that shows a `fallback` while something inside it is "suspended": waiting for lazy code, data read with `use()`, or a Suspense-enabled data library. Nested boundaries let parts of the UI load independently.

### Q10. What is list virtualization (windowing)?
Rendering only the rows visible in the viewport (plus a small buffer) instead of thousands of DOM nodes. Libraries: `react-window`, `react-virtuoso`, `@tanstack/react-virtual`.

### Q11. How do you find performance problems?
- **React DevTools Profiler**: which components rendered, why, and how long it took; "Highlight updates when components render".
- Chrome Performance panel, Lighthouse, Web Vitals (LCP, INP, CLS).
- `why-did-you-render` for unnecessary renders.
- Bundle analyzers (`vite-bundle-visualizer`, `@next/bundle-analyzer`).

### Q12. What is "moving state down"?
If only a small part of a big component uses some state, extract that part into its own component holding the state. Then updates re-render only that small component, not the whole tree.

### Q13. What is "lifting content up" (children as props)?
```jsx
function ScrollTracker({ children }) {
  const [y, setY] = useState(0);
  // ...updates y on scroll
  return <div>{y}{children}</div>;
}
<ScrollTracker><ExpensiveTree /></ScrollTracker>
```
`ExpensiveTree` was created by the parent, so its element is the same reference and it doesn't re-render when `y` changes.

### Q14. Why is defining a component inside another component bad?
```jsx
function Parent() {
  function Child() { return <input />; } // new function every render
  return <Child />;
}
```
`Child` is a new type on every render, so React unmounts and remounts it each time: state and focus are lost, and it's slow. Define components at module level.

### Q15. How do inline functions and objects affect performance?
On their own, they're cheap. They only matter when passed to a memoized child or used as hook dependencies, because a new reference breaks the equality check. Don't optimize them blindly.

---

## More Important Interview Questions

### Q16. What happens when you change an element's type at the same position?
React unmounts the whole old subtree (destroying its state) and mounts a new one. This also happens when a conditional swaps `<Form />` for `<div><Form /></div>`, because the structure changed.

### Q17. Two components of the same type at the same position — do they share state?
Yes. React keys state by **position in the tree**, not by variable. `{isA ? <Counter /> : <Counter />}` keeps the same state. Give them different `key`s to separate them.

### Q18. How do you optimize a large form or table that lags while typing?
Isolate input state in small components, memoize rows, debounce expensive filtering, use `useDeferredValue` for the filtered list, and virtualize long tables. Consider uncontrolled inputs (React Hook Form).

### Q19. How do you optimize images and assets in React apps?
Use proper sizes and modern formats (WebP/AVIF), `loading="lazy"`, `srcset`, width/height to avoid layout shift, a CDN, and framework helpers like `next/image`. React 19 also supports `preload`/`preinit` resource APIs.

### Q20. How do you reduce bundle size?
Route-based code splitting, tree-shakable imports (`import debounce from "lodash/debounce"` or `lodash-es`), replace heavy libraries (moment → date-fns/dayjs), remove dead code, and analyze the bundle regularly.

### Q21. What is the cost of a re-render?
React calls the component, builds elements, and diffs them. Usually that's very fast. It becomes a problem with very large trees, expensive calculations in render, or frequent updates (typing, scrolling, animation).

### Q22. Does `React.memo` help when the component uses `children`?
Usually not. JSX children create new element objects every render, so the `children` prop is always "different." Memoize the children element with `useMemo` or restructure.

### Q23. What is a "tearing" issue?
In concurrent rendering, different components could read different values of the same external store within one render pass, so the UI shows inconsistent data. `useSyncExternalStore` prevents this.

### Q24. How do you avoid layout thrashing in React?
Read layout (sizes) in `useLayoutEffect` or with `ResizeObserver`, batch reads before writes, and prefer CSS transforms for animations. Avoid reading `offsetHeight` inside loops that also write styles.

### Q25. What is the `<Activity>` component?
A React 19.2 component (`<Activity mode="visible" | "hidden">`) that hides part of the UI while **keeping its state** and DOM, and can pre-render hidden content at low priority. Useful for tabs and back navigation without losing state.
