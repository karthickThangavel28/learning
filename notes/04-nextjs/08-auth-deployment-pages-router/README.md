# 08 — Auth, Security, Deployment, Testing & Pages Router

## Important Topics
- Authentication: sessions vs JWT, Auth.js (NextAuth), Clerk, Better Auth
- Data Access Layer (DAL) and authorization checks
- Security: Server Action risks, env vars, CSP, data tainting
- Deployment: Vercel, Node server, Docker with `output: "standalone"`, static export
- Self-hosting concerns: caching, ISR storage, image optimization
- Testing: Jest/Vitest, React Testing Library, Playwright
- Pages Router: `getStaticProps`, `getServerSideProps`, `getStaticPaths`, API routes, `_app`, `_document`
- Migrating from Pages Router to App Router
- Common Next.js coding/scenario questions

## Core Concepts
- Authentication has three parts: **sign-in** (verify identity), **session management** (cookie with an encrypted session or a session ID), and **authorization** (checking access on every request to data).
- In Next.js, protect data **where it's read or changed** (DAL, Server Actions, Route Handlers), not just in proxy or layouts.
- The Pages Router is still supported and common in existing codebases, so interviews often compare its data-fetching functions with the App Router.

---

## Interview Questions

### Q1. How do you implement authentication in Next.js?
Typically with a library: **Auth.js (NextAuth)**, **Clerk**, **Better Auth**, Supabase Auth, or Firebase. The flow: user signs in (OAuth, credentials, magic link) → server creates a session stored in an **httpOnly, Secure, SameSite** cookie → Server Components, Server Actions, and Route Handlers read the session to identify the user.

### Q2. Stateless (JWT cookie) vs database sessions?
**Stateless:** session data is encrypted/signed in the cookie (e.g., with `jose`); no DB lookup, but hard to revoke immediately. **Database sessions:** the cookie holds only a session ID; the server looks it up, so you can revoke and see active sessions, at the cost of a DB query per request.

### Q3. What is a Data Access Layer (DAL)?
A server-only module that centralizes data requests and auth checks:
```ts
// lib/dal.ts
import "server-only";
export const verifySession = cache(async () => {
  const session = await decrypt((await cookies()).get("session")?.value);
  if (!session?.userId) redirect("/login");
  return { userId: session.userId };
});
export async function getInvoices() {
  const { userId } = await verifySession();
  return db.invoice.findMany({ where: { userId } });
}
```
Every page, action, and route uses it, so authorization can't be forgotten.

### Q4. Why isn't checking auth in a layout enough?
Layouts don't re-render on client navigation between child pages, so a check there may not run again. Pages, Server Actions, and Route Handlers can also be requested directly. Check auth next to the data (DAL) and in every Server Action.

### Q5. How do you protect secrets in Next.js?
Keep them in non-`NEXT_PUBLIC_` env vars, read them only in server code, mark modules with `import "server-only"`, never pass secret-containing objects to Client Components, and return only the fields the UI needs (DTOs). React's `taintObjectReference`/`taintUniqueValue` (experimental) can block specific values from reaching the client.

### Q6. How do you add security headers (CSP, etc.)?
In `next.config.ts` `headers()` or in `proxy.ts`. For a strict CSP with nonces, generate a nonce per request in proxy, set the `Content-Security-Policy` header, and Next applies the nonce to its scripts (this makes pages dynamic).
```ts
async headers() {
  return [{ source: "/(.*)", headers: [
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  ]}];
}
```

### Q7. How do you deploy a Next.js app?
- **Vercel:** connect the repo, zero config, preview deployments per branch.
- **Node server:** `next build && next start` behind Nginx, with PM2 or systemd.
- **Docker:** `output: "standalone"` copies only needed files and `node_modules` into `.next/standalone`; run `node server.js`.
- **Static hosting:** `output: "export"` for fully static sites.
- **Other platforms:** Netlify, AWS Amplify, Cloudflare (via OpenNext adapters), Render, Railway.

### Q8. What does `output: "standalone"` do?
Traces which files are needed at runtime and creates `.next/standalone` with a minimal server and the required dependencies, making Docker images much smaller. You copy `public/` and `.next/static` into it yourself (or serve them from a CDN).

### Q9. What should you consider when self-hosting?
The cache (ISR, data cache) is stored on the local filesystem by default, so multiple instances need a **shared cache handler** (e.g., Redis); image optimization needs `sharp` and CPU; put a CDN in front for static assets; set `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` so all instances share the same key; and use a consistent build ID across instances.

### Q10. How do you test a Next.js app?
- **Unit/component:** Jest (`next/jest`) or Vitest with React Testing Library for Client Components and utilities.
- **Async Server Components:** not well supported by unit test tools yet; cover them with **E2E** tests.
- **E2E:** Playwright or Cypress against a production build (`next build && next start`).
- **API mocks:** MSW.

### Q11. What is `getStaticProps` (Pages Router)?
Runs at **build time** (and on revalidation) to fetch data for a static page.
```tsx
export async function getStaticProps() {
  const posts = await getPosts();
  return { props: { posts }, revalidate: 60 }; // ISR
}
```
App Router equivalent: an async Server Component with cached data.

### Q12. What is `getServerSideProps`?
Runs on **every request** on the server; its return value becomes page props.
```tsx
export async function getServerSideProps({ params, req, query }) {
  const user = await getUser(req.cookies.session);
  if (!user) return { redirect: { destination: "/login", permanent: false } };
  return { props: { user } };
}
```
App Router equivalent: an async Server Component using dynamic APIs.

### Q13. What is `getStaticPaths`?
Used with `getStaticProps` on dynamic routes to tell Next which paths to pre-render, plus `fallback`:
```tsx
export async function getStaticPaths() {
  return { paths: [{ params: { slug: "hello" } }], fallback: "blocking" };
}
```
`fallback: false` → other paths 404; `true` → show a fallback then load; `"blocking"` → SSR the first request then cache. App Router equivalent: `generateStaticParams` + `dynamicParams`.

### Q14. What are `_app.tsx` and `_document.tsx`?
`_app.tsx` wraps every page (global CSS, providers, persistent layout). `_document.tsx` customizes the server-rendered `<html>`, `<head>`, and `<body>` structure (runs only on the server). In the App Router both are replaced by the root `layout.tsx`.

### Q15. What are API routes in the Pages Router?
Files in `pages/api/` that export a Node-style handler:
```ts
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "POST") return res.status(201).json({ ok: true });
  res.status(405).end();
}
```
App Router equivalent: Route Handlers (`app/api/.../route.ts`) with Web `Request`/`Response`.

---

## More Important Interview Questions

### Q16. How do you migrate from the Pages Router to the App Router?
Incrementally: both routers can coexist. Move `_app`/`_document` into a root `layout.tsx`, move pages one route at a time into `app/`, replace `getServerSideProps`/`getStaticProps` with async Server Components, `next/router` with `next/navigation`, `next/head` with the Metadata API, and API routes with Route Handlers or Server Actions. A route can't exist in both routers at once.

### Q17. What's the difference between `next/router` and `next/navigation`?
`next/router` (Pages Router) has `useRouter()` with `query`, `pathname`, `asPath`, `events`. `next/navigation` (App Router) splits these into `useRouter()` (push/replace/refresh), `usePathname()`, `useSearchParams()`, and `useParams()`; router events don't exist.

### Q18. How do you implement role-based access control (RBAC)?
Store the role (or permissions) in the session or fetch it in the DAL, check it in every Server Action/Route Handler/data function (`if (user.role !== "admin") throw new Error("Forbidden")`), hide UI for unauthorized users (UX only), and optionally redirect early in proxy. Libraries like CASL help for complex permissions.

### Q19. How do you handle CSRF in Next.js?
Server Actions only accept POST and compare the `Origin` header with the host (configure `serverActions.allowedOrigins` behind proxies). Cookies with `SameSite=Lax/Strict` help. For custom Route Handlers that change state, validate origin or use CSRF tokens.

### Q20. How do you handle environment-specific config across deployments?
Server env vars are read at **runtime**, so one Docker image works across environments. `NEXT_PUBLIC_` vars are inlined at **build time**, so they need a separate build per environment, or you expose them through a server-rendered config/API instead.

### Q21. Scenario: a page is slow. How do you debug it?
Check the build output (did it become dynamic?), find slow or sequential data fetches (add `Promise.all`, caching, Suspense), check DB query performance, measure bundle size and client components, verify images use `next/image` with `sizes`, and profile with Lighthouse and tracing (`instrumentation.ts`, OpenTelemetry).

### Q22. Scenario: build a search page with URL-based filters.
Use a client `<SearchInput>` that updates the URL with debounce, and a server page that reads `searchParams` and queries data, wrapped in Suspense keyed by the query:
```tsx
// client
"use client";
const router = useRouter(); const pathname = usePathname(); const sp = useSearchParams();
const onChange = useDebouncedCallback((q: string) => {
  const params = new URLSearchParams(sp); q ? params.set("q", q) : params.delete("q");
  router.replace(`${pathname}?${params}`);
}, 300);
// server page
const { q = "" } = await searchParams;
<Suspense key={q} fallback={<Skeleton />}><Results query={q} /></Suspense>
```

### Q23. Scenario: build a protected dashboard with login.
`app/(auth)/login/page.tsx` with a form using a `login` Server Action (validate with Zod, check password with bcrypt/argon2, create session cookie, `redirect("/dashboard")`); `proxy.ts` redirects users without a session cookie away from `/dashboard`; every dashboard data function calls `verifySession()` from the DAL; a `logout` action deletes the cookie.

### Q24. Common Next.js mistakes?
- Adding `"use client"` to whole pages/layouts.
- Calling your own Route Handlers from Server Components instead of calling the data function.
- Putting `redirect()` inside `try/catch`.
- Forgetting to revalidate after mutations.
- Trusting proxy alone for auth.
- Exposing secrets through `NEXT_PUBLIC_` or by passing whole DB objects to Client Components.
- Using `window` during render (hydration errors).
- Accidentally making pages dynamic by reading cookies at the top level.

### Q25. Next.js vs other React frameworks (Remix / React Router v7, Astro, Gatsby)?
**Next.js:** largest ecosystem, RSC and Server Actions, many rendering modes, Vercel-backed. **React Router v7 (Remix):** web-standards loaders/actions, simpler mental model, nested routing; RSC support is newer. **Astro:** content-first, ships zero JS by default with "islands," supports React components. **Gatsby:** static/GraphQL-based, now largely in maintenance. Choose based on app type: content sites → Astro/Next, app-like products → Next/React Router.
