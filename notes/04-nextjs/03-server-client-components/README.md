# 03 — Server & Client Components

## Important Topics
- React Server Components (RSC) in Next.js
- `"use client"` boundary and how it spreads through imports
- What each kind of component can and can't do
- Composition: passing Server Components as `children` to Client Components
- Serializable props
- `server-only` and `client-only` packages
- Context providers in the App Router
- Third-party libraries without `"use client"`
- The RSC payload and how navigation uses it
- Hydration errors

## Core Concepts
- **Server Components** render only on the server. They can be `async`, access databases and secrets, and ship **no JS** to the browser.
- **Client Components** are pre-rendered to HTML on the server too, then **hydrated** in the browser so they can use state, effects, and event handlers.
- `"use client"` marks an **entry point** into the client bundle: that file and everything it imports become client code.
- Push the client boundary **as far down the tree as possible** (leaf components like buttons, forms, charts) to keep bundles small.

---

## Interview Questions

### Q1. What are Server Components in Next.js?
The default component type in the App Router. They run on the server at request time or build time, can fetch data directly with `async/await`, keep secrets and heavy dependencies off the client, and send the browser only the rendered result (the RSC payload + HTML).

### Q2. What are Client Components?
Components in a file marked with `"use client"` at the top. They can use `useState`, `useEffect`, event handlers, browser APIs (`window`, `localStorage`), and custom hooks that rely on them. They're still server-rendered to HTML for the first load, then hydrated.

### Q3. Server vs Client Components: what can each do?
| Need | Server | Client |
|---|---|---|
| Fetch data / query DB directly | ✅ | ❌ (via API or Server Action) |
| Use secrets / API keys | ✅ | ❌ |
| Keep large dependencies off the client | ✅ | ❌ |
| `useState`, `useEffect`, `useReducer` | ❌ | ✅ |
| `onClick`, `onChange` | ❌ | ✅ |
| Browser APIs | ❌ | ✅ |
| `async` component | ✅ | ❌ |

### Q4. Do you need `"use client"` in every interactive file?
No. Only at the **boundary**. Once a file is marked, every component it imports is treated as a client component too. Children passed in as props (`children`) are not affected.

### Q5. Can a Client Component import a Server Component?
Not by import: an imported module becomes client code. But you can **pass** a Server Component as `children` or another prop:
```tsx
// app/page.tsx (server)
<ClientTabs>
  <ServerStats />   {/* still rendered on the server */}
</ClientTabs>
```

### Q6. What props can you pass from a Server to a Client Component?
Only **serializable** values: strings, numbers, booleans, plain objects/arrays, `Date`, `Map`, `Set`, promises, JSX, and Server Actions. Not regular functions, class instances, or symbols.

### Q7. Why does passing a function prop to a Client Component fail?
Functions can't be serialized across the network. Either define the handler inside the Client Component or pass a **Server Action** (a function marked `"use server"`), which is turned into a reference the client can call.

### Q8. How do you use Context in the App Router?
Context only works in Client Components. Create a client provider and use it in a (server) layout:
```tsx
// app/providers.tsx
"use client";
export function Providers({ children }) {
  return <ThemeProvider><QueryClientProvider client={qc}>{children}</QueryClientProvider></ThemeProvider>;
}
// app/layout.tsx
<body><Providers>{children}</Providers></body>
```
Wrapping `children` keeps the rest of the tree as Server Components.

### Q9. What is the `server-only` package?
`import "server-only"` at the top of a module causes a **build error** if a Client Component imports it. Use it on modules with database access or secrets to prevent leaking them to the browser. (`client-only` does the reverse.)

### Q10. How do you use a third-party library that uses hooks but lacks `"use client"`?
Re-export it from your own client file:
```tsx
// components/carousel.tsx
"use client";
export { Carousel } from "some-carousel-lib";
```
Then import from `@/components/carousel` in Server Components.

### Q11. What is the RSC payload?
A compact binary/text format describing the rendered Server Component tree: rendered output, placeholders for Client Components with references to their JS files, and props passed to them. It's used to build the initial page and to update the UI on client-side navigation without a full reload.

### Q12. What happens on the first load vs. a client-side navigation?
**First load:** the server renders HTML (fast non-interactive preview) + RSC payload + client JS; the browser hydrates Client Components. **Navigation:** the browser requests only the RSC payload for changed segments and React merges it; no full HTML.

### Q13. Can Server Components use hooks?
They can't use state or effect hooks (`useState`, `useEffect`, `useContext` for client context). They can call regular functions, `async` functions, and React's `cache()`. Hooks like `useRouter` and `usePathname` are client-only.

### Q14. Why keep the client boundary low in the tree?
Everything below a `"use client"` boundary ships to the browser. If you mark a whole layout as a client component because of one search box, you send far more JS. Instead, make just `<SearchBox />` a client component.

### Q15. What causes hydration errors in Next.js, and how do you fix them?
The server-rendered HTML differs from the first client render: using `window`/`localStorage`, `Date.now()`, `Math.random()`, or locale formatting during render; invalid HTML nesting; or browser extensions changing the DOM. Fix with `useEffect` for client-only values, `dynamic(..., { ssr: false })`, or `suppressHydrationWarning` for unavoidable text like timestamps.

---

## More Important Interview Questions

### Q16. Are Client Components rendered on the server?
Yes, for the initial HTML (pre-rendering). "Client" means "also runs in the browser and is hydrated," not "only runs in the browser." That's why browser-only code must be in effects or event handlers.

### Q17. How do you fetch data for a Client Component?
Preferably fetch in a Server Component parent and pass data as props. Other options: pass a **promise** from the server and read it with `use()`, call a Server Action, call a Route Handler, or use SWR/TanStack Query on the client.
```tsx
// server
const postsPromise = getPosts();
<Suspense fallback={<Spinner />}><Posts postsPromise={postsPromise} /></Suspense>
// client
"use client";
function Posts({ postsPromise }) { const posts = use(postsPromise); /* ... */ }
```

### Q18. Can a Server Component be `async`, and can a Client one?
Server Components can be `async` and `await` data. Client Components can't be `async`; use `use()`, effects, or a data library.

### Q19. How do you share data between Server Components without prop drilling?
Call the same fetching function wherever you need it. Wrap it in React's `cache()` (or rely on `fetch` request memoization) so it runs only once per request.
```ts
import { cache } from "react";
export const getUser = cache(async (id: string) => db.user.findUnique({ where: { id } }));
```

### Q20. How do environment variables behave in Server vs Client Components?
Server Components can read any `process.env.X`. In Client Components, only `NEXT_PUBLIC_` variables exist (inlined at build time); others are `undefined`.

### Q21. Can you put `"use client"` in a layout or page?
Yes, but then that whole route segment becomes client-rendered and can't fetch data as an async Server Component or export `metadata`. Usually better to keep the page as a server component and extract the interactive part.

### Q22. What are the benefits of Server Components for performance?
Smaller JS bundles (server-only code and libraries like markdown parsers or date libraries aren't shipped), data fetching close to the data source, no client-side fetch waterfalls, and streaming of HTML in chunks.

### Q23. How do Server Components handle errors and loading?
Wrap slow parts in `<Suspense>` (or add `loading.tsx`) so the rest streams first. Throwing an error goes to the nearest `error.tsx` boundary. In production, server error messages are hidden from the client, which only gets a `digest` to match with server logs.

### Q24. Can a component be used both as a Server and Client Component?
Yes. A "shared" component with no server-only code and no client-only hooks (e.g., a presentational `Card`) renders as a Server Component when imported from server code and as a Client Component when imported from client code.

### Q25. What is the "interleaving" of Server and Client Components?
The tree can alternate: Server → Client → (Server passed as children) → Client. React handles it by rendering Server Components on the server, leaving slots for Client Components, and filling those slots in the browser.
