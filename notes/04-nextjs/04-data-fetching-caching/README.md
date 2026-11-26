# 04 — Data Fetching & Caching

## Important Topics
- Fetching in Server Components (`fetch`, ORM, DB)
- Sequential vs parallel fetching, avoiding waterfalls
- Request memoization and React `cache()`
- `fetch` cache options: `cache`, `next.revalidate`, `next.tags`
- Time-based and on-demand revalidation (`revalidatePath`, `revalidateTag`, `updateTag`)
- Cache Components: `"use cache"`, `cacheLife`, `cacheTag` (Next 16)
- Route segment config: `dynamic`, `revalidate`, `fetchCache`
- Dynamic APIs: `cookies()`, `headers()`, `searchParams`, `connection()`
- Client-side router cache
- Caching defaults changes in Next 15
- Client-side fetching with SWR / TanStack Query

## Core Concepts
- In the App Router you fetch data **in the component that needs it**, on the server, with `async/await`.
- Next.js has several caching layers:
  1. **Request memoization** — duplicate calls in one render pass run once.
  2. **Data cache** — results of `fetch` / `"use cache"` persisted across requests and deployments.
  3. **Full route cache** — static HTML + RSC payload stored at build time or on revalidation.
  4. **Router cache** — RSC payloads kept in the browser for fast back/forward and prefetching.
- **Next 15** made `fetch` uncached by default. **Next 16 Cache Components** make caching explicit: everything is dynamic unless you mark it with `"use cache"`.
- **Revalidation** updates cached data either after a time (`revalidate`) or on demand after a mutation (`revalidateTag`, `updateTag`, `revalidatePath`).

---

## Interview Questions

### Q1. How do you fetch data in the App Router?
Make the Server Component `async` and fetch directly:
```tsx
export default async function Page() {
  const res = await fetch("https://api.example.com/posts");
  const posts = await res.json();
  // or: const posts = await db.post.findMany();
  return <PostList posts={posts} />;
}
```
No `useEffect`, no `getServerSideProps`, and no API route needed for your own database.

### Q2. How do you avoid request waterfalls?
Start independent requests together instead of awaiting each in turn:
```tsx
const [user, posts] = await Promise.all([getUser(id), getPosts(id)]);
```
Or start promises early and stream parts with `<Suspense>` so slow data doesn't block the whole page.

### Q3. What is request memoization?
During a single server render, identical `fetch` calls (same URL and options, GET) are deduplicated automatically, so several components can call `getUser()` without extra requests. For non-`fetch` data (ORMs), wrap the function in React's `cache()`. This only lasts for one request.

### Q4. What are the `fetch` caching options?
```ts
fetch(url, { cache: "force-cache" });           // cache in the Data Cache
fetch(url, { cache: "no-store" });              // always fetch fresh
fetch(url, { next: { revalidate: 3600 } });     // cache, refresh at most hourly
fetch(url, { next: { tags: ["posts"] } });      // tag for on-demand revalidation
```

### Q5. What changed about caching defaults in Next 15?
`fetch` requests, GET Route Handlers, and client-side navigation (router cache for pages) are **no longer cached by default**. You opt in with `cache: "force-cache"`, `revalidate`, or `"use cache"`. Static pages are still pre-rendered at build time if they don't use dynamic APIs.

### Q6. What is time-based revalidation (ISR)?
Cached data is served, and after the time window expires the next request triggers a background regeneration (stale-while-revalidate).
```ts
export const revalidate = 60;  // route segment: page regenerates at most every 60s
fetch(url, { next: { revalidate: 60 } });  // per request
```

### Q7. What is on-demand revalidation?
Clearing cached data right after a change, usually in a Server Action or webhook Route Handler:
```ts
import { revalidatePath, revalidateTag } from "next/cache";
revalidatePath("/blog");          // invalidate a route
revalidateTag("posts", "max");    // invalidate tagged data (Next 16: 2nd arg is a cacheLife profile)
```

### Q8. What is `updateTag` and how is it different from `revalidateTag`?
`updateTag(tag)` (Next 16, Server Actions only) expires the cache **and** makes the same request read fresh data, giving "read-your-own-writes" (user sees their change immediately). `revalidateTag(tag, profile)` marks data stale and refreshes it in the background (stale-while-revalidate), good for content that can be slightly stale.

### Q9. What is the `"use cache"` directive?
Part of **Cache Components** (`cacheComponents: true` in `next.config.ts`, Next 16). It marks a file, component, or function as cacheable; its return value is cached, keyed by its arguments.
```tsx
import { cacheLife, cacheTag } from "next/cache";
export async function getProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return db.product.findMany();
}
```

### Q10. What are `cacheLife` and `cacheTag`?
`cacheLife(profile)` sets how long a `"use cache"` entry is fresh/stale/expired, using built-in profiles (`"seconds"`, `"minutes"`, `"hours"`, `"days"`, `"weeks"`, `"max"`) or custom ones in config. `cacheTag(...tags)` labels the entry so you can invalidate it with `revalidateTag`/`updateTag`.

### Q11. What makes a route dynamic?
Using request-time information: `cookies()`, `headers()`, `connection()`, `searchParams`, `draftMode()`, uncached data (`cache: "no-store"`), or `export const dynamic = "force-dynamic"`. Without these, Next pre-renders the route statically at build time.

### Q12. What are the route segment config options?
Exports in a `page`/`layout`/`route` file:
```ts
export const dynamic = "auto" | "force-dynamic" | "error" | "force-static";
export const revalidate = false | 0 | 60;
export const dynamicParams = true;
export const runtime = "nodejs" | "edge";
export const maxDuration = 30;
```
With Cache Components enabled, `dynamic`/`revalidate`/`fetchCache` are replaced by `"use cache"` and `cacheLife`.

### Q13. What is the client-side router cache?
An in-memory cache in the browser holding RSC payloads of visited and prefetched segments. It makes back/forward instant and preserves layout state. Since Next 15, page segments have a stale time of 0 by default (always refetched on navigation), while layouts and loading states are reused. Configure with `experimental.staleTimes`.

### Q14. How do you read cookies and headers on the server?
```tsx
import { cookies, headers } from "next/headers";
const cookieStore = await cookies();   // async in Next 15+
const theme = cookieStore.get("theme")?.value;
const ua = (await headers()).get("user-agent");
```
Setting/deleting cookies is only allowed in Server Actions, Route Handlers, and `proxy.ts`, not during Server Component rendering.

### Q15. When should you fetch data on the client instead?
For data that depends on user interaction after load (infinite scroll, live search, polling, real-time dashboards), or for highly personalized widgets you don't want to block the page. Use SWR or TanStack Query against a Route Handler or external API.

---

## More Important Interview Questions

### Q16. What is the difference between the Data Cache and the Full Route Cache?
The **Data Cache** stores individual data results (fetch / `"use cache"`) across requests. The **Full Route Cache** stores the rendered HTML + RSC payload of whole static routes. Revalidating data also invalidates the routes that use it.

### Q17. How do you cache a non-`fetch` data source (an ORM) across requests?
With Cache Components: `"use cache"` inside the function. In older versions: `unstable_cache(fn, keyParts, { revalidate, tags })`. React's `cache()` only deduplicates within one request; it doesn't persist.

### Q18. What does `connection()` do?
`await connection()` (from `next/server`) tells Next that what follows must run at request time, making the render dynamic. It replaced `unstable_noStore()` for cases like reading `Math.random()` or `Date.now()` per request.

### Q19. How do you show data that's partly static and partly per-user?
Keep the page mostly static/cached and wrap the personalized part (cart count, user menu) in `<Suspense>` so it streams in at request time. With Cache Components, this is **Partial Prerendering** by default: the static shell is served instantly and dynamic holes stream in.

### Q20. How do you revalidate from an external CMS webhook?
Create a Route Handler that verifies a secret and calls `revalidateTag`/`revalidatePath`:
```ts
// app/api/revalidate/route.ts
export async function POST(req: Request) {
  if (req.headers.get("x-secret") !== process.env.REVALIDATE_SECRET) return new Response("Unauthorized", { status: 401 });
  revalidateTag("posts", "max");
  return Response.json({ revalidated: true });
}
```

### Q21. What is `refresh()` from `next/cache`?
A Next 16 API used inside Server Actions to refresh the client router (re-render uncached dynamic data on the page) without touching cached data. Useful for things like notification counts.

### Q22. Why might your page show stale data after a mutation?
The data or route is cached and wasn't revalidated, or the client router cache is reusing an old payload. Fix: call `updateTag`/`revalidateTag`/`revalidatePath` in the Server Action, or `router.refresh()` after client-side mutations.

### Q23. Can you use `"use cache"` with cookies or headers?
Not inside the cached scope, because cached output must not depend on per-request data. Read `cookies()`/`headers()` outside and pass the needed values (e.g., `userId`) as arguments, which become part of the cache key. `"use cache: private"` allows per-user caching in the browser.

### Q24. How do you cache data per user safely?
Include the user ID in the cache key (function arguments), never cache responses that contain one user's data under a shared key, and prefer short lifetimes. For sensitive data, don't cache on the server at all.

### Q25. What is the difference between `revalidatePath("/blog")` and `revalidatePath("/blog", "layout")`?
The first revalidates the `/blog` page. With `"layout"`, it revalidates the layout and **all pages below it** (e.g., `/blog/a`, `/blog/b`). `revalidatePath("/", "layout")` clears everything.
