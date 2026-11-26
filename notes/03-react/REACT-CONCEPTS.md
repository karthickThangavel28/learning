# React — Overall Concepts (Cheat Sheet)

A one-page map of React's main ideas. Read this first, then work through the topic folders for the 200 interview questions.

---

## 1. The Mental Model
- **UI = f(state).** You write components that describe the UI for the current data; React updates the DOM to match.
- **Components** are JavaScript functions that return JSX. They must be **pure** while rendering.
- **Data flows down** (props), **events flow up** (callbacks).
- **State is a snapshot.** Each render sees its own fixed values of props and state.

## 2. JSX
| Concept | Example |
|---|---|
| Expression | `<p>{user.name}</p>` |
| Attribute | `<img src={url} alt="" className="avatar" />` |
| Style | `<div style={{ marginTop: 8 }} />` |
| Conditional | `{ok ? <A /> : <B />}`, `{list.length > 0 && <List />}` |
| List | `{items.map(i => <Item key={i.id} {...i} />)}` |
| Fragment | `<>...</>` |
| Children | `<Card><h2>Title</h2></Card>` |

JSX compiles to `jsx(type, props)` calls that return plain **element** objects.

## 3. Components, Props & State
```jsx
function Counter({ initial = 0, onChange }) {          // props
  const [count, setCount] = useState(initial);         // state
  const handleClick = () => {
    setCount(c => c + 1);                              // functional update
    onChange?.(count + 1);                             // event goes up
  };
  return <button onClick={handleClick}>{count}</button>;
}
```
- Props are **read-only**; state is updated with its setter and must be replaced **immutably**.
- Updates are **batched** and applied on the next render.
- **Lift state up** to share it; **compute derived values** during render instead of storing them.
- A component's state is tied to its **position** in the tree; change its `key` to reset it.

## 4. Rendering Lifecycle
```
trigger (setState / parent render / context change)
   ↓
render phase   → call components, build new element tree, diff (reconcile)   [pure, interruptible]
   ↓
commit phase   → update DOM → refs → useLayoutEffect → browser paint → useEffect
```
| Class lifecycle | Hook equivalent |
|---|---|
| `componentDidMount` | `useEffect(fn, [])` |
| `componentDidUpdate` | `useEffect(fn, [deps])` |
| `componentWillUnmount` | cleanup returned from `useEffect` |
| `shouldComponentUpdate` | `React.memo` |
| `getDerivedStateFromError` / `componentDidCatch` | (class-only) error boundary |

## 5. Hooks at a Glance
| Hook | Purpose |
|---|---|
| `useState` | Local state |
| `useReducer` | Complex state transitions via a reducer |
| `useEffect` | Sync with external systems after paint |
| `useLayoutEffect` | Measure/adjust DOM before paint |
| `useRef` | DOM access, mutable value without re-render |
| `useContext` | Read context |
| `useMemo` / `useCallback` | Cache a value / function |
| `useId` | Stable unique IDs (SSR-safe) |
| `useTransition` / `useDeferredValue` | Mark work as non-urgent |
| `useSyncExternalStore` | Subscribe to external stores safely |
| `useImperativeHandle` | Customize what a ref exposes |
| `useActionState` / `useFormStatus` / `useOptimistic` | React 19 form actions |
| `useEffectEvent` | Non-reactive logic used inside effects (19.2) |
| `use` | Read a promise or context during render (can be conditional) |

**Rules of Hooks:** call them at the top level, only from components or custom hooks.

## 6. Effects — Use Them Sparingly
- Use effects only to **synchronize with something outside React**: network, subscriptions, timers, DOM APIs, third-party widgets.
- Always **clean up** what you set up (unsubscribe, clear timers, abort fetches).
- You **don't** need an effect to: derive data, handle a user event, reset state on prop change (use `key`), or notify a parent.
- Strict Mode runs setup → cleanup → setup in dev to catch missing cleanups.

## 7. Reconciliation, Keys & Fiber
- Different element **type** at the same spot → old subtree is destroyed, new one is created.
- Same type → props are updated and children are compared.
- **Keys** identify list items; use stable IDs, not indexes, for dynamic lists.
- **Fiber** splits rendering into units of work that can be paused and prioritized (concurrent rendering).

## 8. Sharing Logic & Composition Patterns
- **Custom hooks** (`useXxx`) — the default way to reuse stateful logic.
- **Composition** — `children` and element props (`header={<Header />}`).
- **Compound components** — `<Tabs><Tabs.List/><Tabs.Panel/></Tabs>` sharing state through context.
- **HOCs** (`withAuth(Component)`) and **render props** — older patterns, still seen in libraries.
- **Portals** — render outside the parent DOM node (modals, tooltips).
- **Error boundaries** — catch render errors and show a fallback.

## 9. State Management Map
| State kind | Recommended tool |
|---|---|
| Local UI | `useState`, `useReducer` |
| Shared, low-frequency (theme, auth, locale) | Context |
| Shared, high-frequency client state | Zustand, Redux Toolkit, Jotai |
| Server data | TanStack Query, SWR, RTK Query, framework loaders, Server Components |
| URL-shareable (filters, page) | Router search params |
| Forms | React Hook Form, React 19 Actions |

## 10. Performance Toolkit
1. **Measure** with React DevTools Profiler.
2. **Restructure:** move state down, pass content as `children`, don't define components inside components.
3. **Memoize:** `React.memo`, `useMemo`, `useCallback` (or let the **React Compiler** do it).
4. **Defer:** `useTransition`, `useDeferredValue`.
5. **Virtualize** long lists.
6. **Split code:** `React.lazy` + `Suspense`, route-based splitting.

## 11. Modern React (18 → 19)
- **React 18:** `createRoot`, automatic batching, concurrent features, transitions, streaming SSR with Suspense, `useId`, `useSyncExternalStore`.
- **React 19:** Actions and form hooks, `use`, `ref` as a prop (no `forwardRef`), `<Context>` as provider, document metadata in components, resource preloading, Server Components & Server Functions stable, removal of legacy APIs (`ReactDOM.render`, string refs, `propTypes`/`defaultProps` on functions).
- **React 19.2:** `<Activity>`, `useEffectEvent`, partial pre-rendering APIs. **React Compiler 1.0** for automatic memoization.

## 12. Rendering Strategies
| Strategy | When HTML is made | Good for |
|---|---|---|
| CSR | In the browser | Dashboards, apps behind login |
| SSR | Per request on the server | SEO + dynamic data |
| SSG | At build time | Docs, blogs, marketing |
| ISR | Build time + background regeneration | Large mostly-static sites |
| Streaming + RSC | Server, sent in chunks | Modern frameworks (Next.js App Router) |

**Hydration** makes server HTML interactive; server and client output must match.

## 13. Server vs Client Components
| Server Component (default in App Router) | Client Component (`"use client"`) |
|---|---|
| Can be `async`, read DB/files, use secrets | Can use state, effects, event handlers, browser APIs |
| Sends no JS to the browser | Ships JS to the browser |
| Can't use hooks like `useState`/`useEffect` | Can't directly access server-only resources |

## 14. Testing
- **React Testing Library** + **Vitest/Jest** for components; **MSW** to mock the network; **Playwright/Cypress** for E2E.
- Query like a user: `getByRole`, `getByLabelText`, `getByText`; interact with `userEvent`.
- `getBy` (must exist) · `queryBy` (may not exist) · `findBy` (async).

## 15. Ecosystem Quick List
- **Frameworks / build:** Next.js, React Router v7 (Remix), Vite, Astro, Expo/React Native.
- **Routing:** React Router, TanStack Router.
- **Data:** TanStack Query, SWR, RTK Query, Apollo (GraphQL).
- **State:** Redux Toolkit, Zustand, Jotai, MobX.
- **Forms/validation:** React Hook Form, Zod, Yup.
- **Styling/UI:** Tailwind, CSS Modules, shadcn/ui, Radix, MUI, Chakra.
- **Animation:** Motion (Framer Motion), React Spring.

## 16. Common Pitfalls
- Mutating state (`arr.push`, `obj.x = 1`) → UI doesn't update.
- `{count && <X />}` rendering `0`.
- Index as key in dynamic lists.
- Missing effect dependencies → stale closures.
- Objects/functions in deps → infinite effect loops.
- Copying props into state and expecting it to stay in sync.
- Calling a handler during render: `onClick={fn()}` instead of `onClick={fn}`.
- Defining components inside components.
- Reading `window`/`localStorage` during SSR render → hydration errors.
