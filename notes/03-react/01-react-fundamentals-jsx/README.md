# 01 — React Fundamentals & JSX

## Important Topics
- What React is: a library for building UIs from components
- Declarative vs imperative UI
- Virtual DOM and reconciliation (overview)
- JSX: syntax, expressions, attributes, how it compiles (`react/jsx-runtime`)
- Elements vs components vs instances
- Fragments, keys, conditional rendering, list rendering
- One-way data flow
- `react` vs `react-dom` (renderers)
- Project setup: Vite, Next.js, Create React App (deprecated)
- Strict Mode

## Core Concepts
- **UI = f(state)**: you describe what the screen should look like for a given state; React works out the DOM changes.
- **Components** are functions that return React elements. They must be **pure** during render: same props/state → same output, no side effects.
- **JSX** is syntax sugar for `jsx()` / `React.createElement()` calls. It produces plain objects (elements) that describe the UI.
- **Rendering** happens in two phases: **render** (call components, build the new tree, diff it) and **commit** (apply DOM changes, run effects).
- **Data flows down** through props; **events flow up** through callback props.

---

## Interview Questions

### Q1. What is React?
An open-source JavaScript **library** (by Meta) for building user interfaces out of reusable **components**. It is declarative, component-based, and renders to different targets through renderers (`react-dom` for the web, React Native for mobile).

### Q2. Library or framework?
A library. It only handles the view layer. Routing, data fetching, and state management come from other packages or from a framework built on React (Next.js, Remix/React Router).

### Q3. What does "declarative" mean in React?
You describe **what** the UI should look like for the current state, not **how** to change the DOM step by step.
```jsx
// Declarative
return <button disabled={loading}>{loading ? "Saving..." : "Save"}</button>;
// Imperative equivalent: btn.disabled = true; btn.textContent = "Saving...";
```

### Q4. What is the Virtual DOM?
A lightweight in-memory tree of JS objects describing the UI. On every update React builds a new tree, **diffs** it against the previous one, and applies only the minimal changes to the real DOM. The benefit is mainly a simple programming model with good-enough performance, not raw speed over hand-written DOM code.

### Q5. What is JSX?
A syntax extension that lets you write HTML-like markup in JavaScript. It is compiled by Babel/SWC/esbuild:
```jsx
const el = <h1 className="title">Hi {name}</h1>;
// compiles to (React 17+ automatic runtime)
import { jsx as _jsx } from "react/jsx-runtime";
const el = _jsx("h1", { className: "title", children: ["Hi ", name] });
```

### Q6. Why do you no longer need `import React from 'react'` in every file?
React 17 introduced the **new JSX transform**, which auto-imports `jsx` from `react/jsx-runtime`. You only import React for hooks or APIs.

### Q7. What are the JSX rules?
- Return a **single root** element (or a Fragment).
- Close every tag (`<img />`, `<br />`).
- Use **camelCase** attributes: `className`, `htmlFor`, `onClick`, `tabIndex`.
- `style` takes an object: `style={{ color: "red" }}`.
- Embed **expressions** (not statements) inside `{}`.

### Q8. What is a React element vs a component?
An **element** is a plain immutable object describing what to render (`{ type: 'h1', props: {...} }`). A **component** is a function (or class) that takes props and returns elements. `<Button />` creates an element whose `type` is the `Button` function.

### Q9. What is a Fragment?
A wrapper that groups children without adding a DOM node.
```jsx
<>
  <td>A</td>
  <td>B</td>
</>
// Long form is needed when you pass a key:
<React.Fragment key={item.id}>...</React.Fragment>
```

### Q10. How do you render conditionally?
```jsx
{isLoggedIn ? <Dashboard /> : <Login />}
{error && <Error msg={error} />}
if (!user) return null; // early return
```
Careful with `&&` and numbers: `{count && <List />}` renders `0` when count is 0. Use `{count > 0 && <List />}`.

### Q11. How do you render a list?
```jsx
<ul>
  {todos.map(todo => <li key={todo.id}>{todo.text}</li>)}
</ul>
```

### Q12. Why are keys important?
Keys tell React which item is which between renders, so it can match, move, insert, or remove elements correctly and keep each item's state. Keys must be **stable and unique among siblings**.

### Q13. Why is using the array index as a key a problem?
If the list is reordered, filtered, or items are inserted at the start, indexes shift. React then reuses the wrong component instance, which leads to wrong input values, lost state, and extra re-renders. Index keys are only fine for static lists that never reorder.

### Q14. What is one-way data flow?
Data moves from parent to child through props. A child cannot modify its props; it asks the parent to change state by calling a callback the parent passed down. This makes data changes easy to trace.

### Q15. What is `React.StrictMode`?
A development-only wrapper that helps find bugs: it **double-invokes** component functions, initializers, and reducers, and **mounts → unmounts → remounts** components to expose missing effect cleanups. It also warns about deprecated APIs. It has no effect in production.

---

## More Important Interview Questions

### Q16. What is the difference between `react` and `react-dom`?
`react` contains the core (components, hooks, elements). `react-dom` is the **renderer** for browsers (`createRoot`, `createPortal`, `flushSync`); `react-dom/server` renders to HTML. React Native is a different renderer using the same core.

### Q17. How do you mount a React 18+ app?
```jsx
import { createRoot } from "react-dom/client";
createRoot(document.getElementById("root")).render(<App />);
```
`ReactDOM.render` is legacy and was removed in React 19.

### Q18. Why must component names start with a capital letter?
JSX treats lowercase tags as built-in DOM elements (`<div>` → string `"div"`) and capitalized tags as component references (`<Card>` → the `Card` variable).

### Q19. Can you put `if` statements or `for` loops inside JSX?
Not directly, since JSX only accepts expressions. Use ternaries, `&&`, `.map()`, or compute values above the `return`.

### Q20. How do you prevent XSS in React?
React **escapes** all values embedded in JSX by default. The risk comes from `dangerouslySetInnerHTML` (sanitize with DOMPurify first) and from `href={userInput}` with `javascript:` URLs (validate URLs).

### Q21. What is `dangerouslySetInnerHTML`?
React's replacement for `innerHTML`: `<div dangerouslySetInnerHTML={{ __html: html }} />`. The name is a warning that it bypasses escaping.

### Q22. What values does React render and skip?
Strings and numbers are rendered. `null`, `undefined`, `true`, and `false` render nothing. Arrays are rendered item by item. Plain objects throw an error ("Objects are not valid as a React child").

### Q23. What is the difference between React and Angular/Vue?
React is a UI library with JSX and one-way data flow; you choose the router and state tools. Angular is a full framework (TypeScript, DI, RxJS, templates). Vue uses templates with fine-grained reactivity and official router/store packages.

### Q24. Why is Create React App no longer recommended?
It was deprecated in 2025: slow Webpack-based builds and no maintenance. The React docs recommend a framework (Next.js, React Router v7) or a build tool like **Vite**.

### Q25. What are the advantages and disadvantages of React?
**Pros:** reusable components, huge ecosystem, declarative model, React Native for mobile, strong tooling and hiring market.
**Cons:** only the view layer (many choices to make), JSX learning curve, performance pitfalls from unnecessary re-renders, fast-changing best practices.
