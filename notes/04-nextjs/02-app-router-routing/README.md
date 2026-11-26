# 02 — App Router: Routing, Layouts & Special Files

## Important Topics
- Segments, `page.tsx`, nested routes
- Dynamic routes: `[id]`, catch-all `[...slug]`, optional `[[...slug]]`
- `params` and `searchParams` (async since Next 15)
- Layouts vs templates
- `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx`
- Route groups `(group)` and private folders `_folder`
- Parallel routes `@slot` and intercepting routes `(.)`
- `generateStaticParams`
- Navigation hooks: `useRouter`, `usePathname`, `useSearchParams`, `useParams`
- `redirect`, `permanentRedirect`, `notFound`
- Redirects and rewrites in config

## Core Concepts
- The **route tree** mirrors the folder tree. Each folder is a **segment**; special files in it define the UI for that segment.
- For a segment, Next composes the files in a fixed hierarchy: `layout` → `template` → `error` boundary → `loading` (Suspense) boundary → `not-found` boundary → `page`.
- **Layouts persist** across navigation (they don't re-render or lose state); only the changed segment re-renders.
- Navigation is **client-side and partial**: Next fetches only the segments that changed (as an RSC payload) and keeps the rest.

---

## Interview Questions

### Q1. How do you create routes in the App Router?
Create folders in `app/` and add a `page.tsx`:
```
app/page.tsx                 → /
app/dashboard/page.tsx       → /dashboard
app/dashboard/settings/page.tsx → /dashboard/settings
```

### Q2. How do you create a dynamic route?
Wrap the folder name in brackets. In Next 15+, `params` is a **Promise**:
```tsx
// app/blog/[slug]/page.tsx
export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  return <h1>{post.title}</h1>;
}
```
In client components, read it with `use(params)` or `useParams()`.

### Q3. What are catch-all and optional catch-all routes?
- `[...slug]` matches `/docs/a`, `/docs/a/b` → `params.slug = ["a", "b"]`. Does **not** match `/docs`.
- `[[...slug]]` also matches `/docs` (slug is `undefined`).

### Q4. How do you read query strings?
In a page, through the `searchParams` prop (a Promise in Next 15+); using it makes the page dynamic.
```tsx
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
}
```
In client components: `const searchParams = useSearchParams(); searchParams.get("q")` (wrap the component in `<Suspense>` on static pages).

### Q5. What is a layout?
UI shared by a segment and its children. It receives `children` and **doesn't re-mount** when you navigate between child pages, so state and scroll inside it are preserved.
```tsx
// app/dashboard/layout.tsx
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex"><Sidebar />{children}</div>;
}
```

### Q6. Layout vs template?
A `template.tsx` is like a layout but **re-mounts on every navigation** (new instance, state reset, effects re-run). Use it for enter animations or per-page logging/analytics that must run on each navigation.

### Q7. What does `loading.tsx` do?
It automatically wraps the segment's page in a `<Suspense>` boundary and shows its content while the page's async work streams in. The layout stays interactive during loading.
```tsx
export default function Loading() { return <Skeleton />; }
```

### Q8. What does `error.tsx` do?
Creates an error boundary for the segment. It must be a **client component** and receives `error` and `reset`:
```tsx
"use client";
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div><p>Something went wrong</p><button onClick={() => reset()}>Try again</button></div>;
}
```
It doesn't catch errors in the **same segment's layout**; those go to the parent's `error.tsx`. Use `global-error.tsx` for root layout errors (it must render its own `<html>` and `<body>`).

### Q9. How do you show a 404 page?
Create `not-found.tsx` and call `notFound()` from `next/navigation` when data is missing:
```tsx
const post = await getPost(slug);
if (!post) notFound();
```
`app/not-found.tsx` also handles unmatched URLs for the whole app.

### Q10. What are route groups?
Folders wrapped in parentheses, `(marketing)`, `(shop)`, are left out of the URL. They organize routes and let different sections have **different layouts**, even multiple root layouts.
```
app/(marketing)/about/page.tsx → /about   (uses (marketing)/layout.tsx)
app/(shop)/cart/page.tsx       → /cart    (uses (shop)/layout.tsx)
```

### Q11. What are private folders?
Folders starting with an underscore, `_components`, `_lib`, are excluded from routing entirely. They're for colocating code safely.

### Q12. What does `generateStaticParams` do?
Pre-renders dynamic routes at build time by returning a list of params.
```tsx
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map(p => ({ slug: p.slug }));
}
```
Paths not returned are rendered on demand at first request (then cached) unless you set `export const dynamicParams = false`, which makes them 404.

### Q13. What are the navigation hooks in `next/navigation`?
Client-component hooks:
- `useRouter()` → `push`, `replace`, `back`, `forward`, `refresh`, `prefetch`
- `usePathname()` → current path, e.g. `/blog/hello`
- `useSearchParams()` → read-only `URLSearchParams`
- `useParams()` → dynamic params
- `useSelectedLayoutSegment(s)()` → active child segment(s)
Don't import `useRouter` from `next/router` in the App Router; that's the Pages Router version.

### Q14. How do you redirect?
- Server Components / Server Actions / Route Handlers: `redirect("/login")` (307, or 303 in Server Actions) or `permanentRedirect("/new")` (308) from `next/navigation`. They throw internally, so don't wrap them in `try/catch`.
- Client: `router.push("/login")`.
- Config: `redirects()` in `next.config.ts`.
- Request-level: `NextResponse.redirect()` in `proxy.ts`.

### Q15. Redirects vs rewrites?
A **redirect** changes the URL in the browser (`/old` → `/new`). A **rewrite** keeps the URL but serves content from another path or external URL (acts like a proxy), e.g. `/blog/:path*` → `https://blog.example.com/:path*`.
```ts
async rewrites() { return [{ source: "/api/:path*", destination: "https://backend.example.com/:path*" }]; }
```

---

## More Important Interview Questions

### Q16. What are parallel routes?
Named **slots** (`@team`, `@analytics`) render multiple pages in the same layout at once, each with its own loading/error states. The layout receives them as props.
```tsx
export default function Layout({ children, team, analytics }) {
  return <>{children}{team}{analytics}</>;
}
```
Each slot needs a `default.tsx` as a fallback when the URL doesn't match it (required in Next 16).

### Q17. What are intercepting routes?
They load a route from another part of the app inside the current layout, e.g. opening a photo in a **modal** from a feed while the URL changes to `/photo/123`. Conventions: `(.)` same level, `(..)` one level up, `(..)(..)` two up, `(...)` from the root. Refreshing or sharing the URL shows the full page instead.

### Q18. How do you build a modal with parallel + intercepting routes?
```
app/layout.tsx           → renders {children}{modal}
app/@modal/default.tsx   → return null
app/@modal/(.)photo/[id]/page.tsx → <Modal><Photo /></Modal>
app/photo/[id]/page.tsx  → full photo page
```
Close the modal with `router.back()`.

### Q19. How do you highlight the active link?
In a client component, compare `usePathname()` with the link's `href`:
```tsx
"use client";
const pathname = usePathname();
<Link href="/blog" className={pathname.startsWith("/blog") ? "active" : ""}>Blog</Link>
```

### Q20. Does a layout have access to `searchParams` or the current pathname?
No. Layouts don't re-render on navigation, so they don't receive `searchParams`, and the pathname isn't passed in. Read them in the page, or in a client component inside the layout with `usePathname`/`useSearchParams`.

### Q21. What does `router.refresh()` do?
Re-fetches the current route's Server Components from the server and merges the result, **without** losing client-side state (input values, scroll). Useful after a mutation done outside a Server Action.

### Q22. How are scroll and focus handled on navigation?
By default Next scrolls to the top of the newly rendered segment if it's not visible, and keeps scroll for back/forward navigation. Disable with `<Link scroll={false}>` or `router.push(url, { scroll: false })`. Hash links scroll to the element ID.

### Q23. What is the `default.tsx` file?
The fallback UI for a parallel route slot when Next can't recover the slot's active state after a full page load (hard navigation). Usually returns `null` or `notFound()`.

### Q24. How do you protect a whole section of routes?
Check the session in `proxy.ts` for an optimistic redirect, **and** verify auth close to the data (in the layout/page, Server Actions, and the data access layer). Don't rely only on a layout check, because layouts don't re-run on every navigation and Server Actions can be called directly.

### Q25. What is `next/form`?
A `<Form>` component (Next 15+) that extends HTML `<form>`. With a string `action` (like `/search`) it does client-side navigation and puts the inputs in the URL as search params, with prefetching of the target route's loading UI. With a function action it behaves like a React form action.
```tsx
import Form from "next/form";
<Form action="/search"><input name="q" /><button>Search</button></Form>
```
