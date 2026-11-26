# 06 — Rendering Strategies

## Important Topics
- Static rendering (SSG) vs dynamic rendering (SSR)
- Incremental Static Regeneration (ISR)
- Client-side rendering (CSR) inside Next.js
- Streaming with `loading.tsx` and `<Suspense>`
- Partial Prerendering (PPR) / Cache Components
- How Next decides static vs dynamic
- Static export (`output: "export"`)
- Draft mode (CMS previews)
- Hydration and selective hydration
- Choosing the right strategy

## Core Concepts
- **Static:** HTML generated at build time (or after revalidation) and served from a CDN. Fastest and cheapest.
- **Dynamic:** HTML generated for each request. Needed for personalized or real-time data.
- **Streaming** sends the page in pieces, so users see the shell and fast parts first.
- **Partial Prerendering** combines both in one route: a static shell prerendered at build time, with dynamic "holes" wrapped in `<Suspense>` streamed per request. In Next 16 it's part of Cache Components.

---

## Interview Questions

### Q1. What is static rendering (SSG) in the App Router?
Routes are rendered at **build time** (or in the background after revalidation) and the result is cached and served from the CDN. It's the default when a route doesn't use dynamic APIs or uncached data.

### Q2. What is dynamic rendering (SSR)?
Routes are rendered on the server **for each request**. Next switches to it automatically when you use `cookies()`, `headers()`, `searchParams`, `connection()`, or uncached fetches, or when you set `dynamic = "force-dynamic"`.

### Q3. What is ISR?
Incremental Static Regeneration: static pages that are **regenerated after deployment**, either on a timer (`revalidate = 60`) or on demand (`revalidateTag`/`revalidatePath`). Visitors get the cached page instantly; regeneration happens in the background (stale-while-revalidate).

### Q4. What is CSR in a Next.js app?
Rendering in the browser after JS loads: Client Components that fetch data in effects or with SWR/TanStack Query, or components loaded with `dynamic(..., { ssr: false })`. Useful for highly interactive, private, or browser-only parts.

### Q5. SSG vs SSR vs ISR vs CSR — when to use each?
| Strategy | Use for |
|---|---|
| SSG | Marketing pages, docs, blogs that rarely change |
| ISR | Product pages, news, large catalogs that change sometimes |
| SSR | Personalized dashboards, search results, data that must be fresh per request |
| CSR | Highly interactive widgets, private data after load, browser-only libraries |
| PPR | Pages that are mostly static with a few personalized parts (e-commerce product page with cart) |

### Q6. What is streaming?
Sending HTML to the browser in chunks as each part is ready. The static shell and fast parts appear first; slow parts (wrapped in Suspense) show a fallback and stream in later. It improves Time to First Byte and First Contentful Paint.

### Q7. How do you stream a part of a page?
```tsx
export default function Page() {
  return (
    <>
      <Header />                       {/* sent immediately */}
      <Suspense fallback={<ReviewsSkeleton />}>
        <Reviews />                    {/* async, streams when ready */}
      </Suspense>
    </>
  );
}
```
`loading.tsx` does the same for the whole page segment.

### Q8. What is Partial Prerendering (PPR)?
A rendering model where one route has a **static shell** (prerendered, served from the CDN) and **dynamic holes** (Suspense boundaries using request data) that stream in during the same HTTP response. It removes the "whole page static or whole page dynamic" choice. In Next 16, enable `cacheComponents: true` and it's the default behavior.

### Q9. How does Cache Components change rendering?
With `cacheComponents: true`, data access is **dynamic by default** and must be either wrapped in `<Suspense>` (streamed at request time) or marked with `"use cache"` (included in the static shell). Next shows an error if uncached data is accessed outside a Suspense boundary, so you always choose explicitly.

### Q10. What is `output: "export"`?
Generates a fully static site (HTML/CSS/JS in `out/`) that can be hosted anywhere (S3, GitHub Pages). Features needing a server don't work: dynamic rendering, Server Actions, ISR, proxy, cookies/headers, and default image optimization (use a custom loader or `unoptimized`).

### Q11. What is Draft Mode?
Lets editors preview unpublished CMS content on a static page. A Route Handler enables it with `(await draftMode()).enable()`, setting a cookie; pages check `(await draftMode()).isEnabled` and fetch draft content dynamically for that user only.

### Q12. How does Next.js decide if a route is static or dynamic?
During `next build` it renders each route. If rendering touches a dynamic API or uncached data, the route (or, with PPR, just that Suspense boundary) becomes dynamic. Otherwise the output is cached as static. Check the build output symbols (○, ●, ◐, ƒ).

### Q13. What does `dynamic = "force-static"` do?
Forces static rendering: `cookies()`, `headers()`, and `searchParams` return empty values. Use for routes you know are safe to cache. `dynamic = "error"` instead makes the build fail if anything dynamic is used.

### Q14. What is selective hydration?
With streaming + Suspense, React hydrates parts of the page independently as their code and HTML arrive, and prioritizes the part the user is interacting with. A slow component no longer blocks hydration of the rest.

### Q15. How does streaming affect SEO?
Streamed content is still part of the same HTML response, so crawlers see it. Next.js also waits for metadata from `generateMetadata` and sends it in the `<head>`. For known bots it can wait for the full response before sending.

---

## More Important Interview Questions

### Q16. What are the trade-offs of SSR?
Pros: always fresh, personalized, good SEO. Cons: higher server cost, slower TTFB than CDN-served static pages (waits on data), and it needs a running server. Mitigate with streaming, caching data, and PPR.

### Q17. What happens if you build 100,000 product pages with `generateStaticParams`?
Builds become very slow. Instead, pre-render only the most popular pages and let the rest render on first request (`dynamicParams = true`) and get cached with ISR. You can even return `[]` to generate everything on demand.

### Q18. How do you render a page that's static except for a "logged in as" bar?
Keep the page static and either (a) put the user bar in a Suspense boundary (PPR), or (b) make the user bar a Client Component that fetches the session on the client. Reading `cookies()` at the top of the page would make the whole page dynamic (without PPR).

### Q19. Why does using `searchParams` in a page make it dynamic?
Query strings are only known at request time, and there are infinitely many combinations, so the page can't be fully prerendered. With PPR, only the part that reads them needs to be dynamic.

### Q20. What is the difference between `loading.tsx` and a manual `<Suspense>`?
`loading.tsx` wraps the **whole page** of a segment (and is shown immediately during navigation, also prefetched). Manual `<Suspense>` gives finer control, letting several sections stream independently.

### Q21. What is "time to first byte" and how does Next improve it?
TTFB is how long the server takes to start responding. Static and PPR shells come from the CDN almost instantly; streaming lets the server send the first bytes before all data is ready.

### Q22. What is the `template` used for in relation to rendering?
Not a rendering strategy itself: `template.tsx` re-mounts on navigation, so its children re-render and effects re-run each time. It's used for per-navigation animations or logic that layouts (which persist) can't do.

### Q23. How do you render something only on the client to avoid hydration issues?
```tsx
const Map = dynamic(() => import("./Map"), { ssr: false }); // in a Client Component
// or
const [mounted, setMounted] = useState(false);
useEffect(() => setMounted(true), []);
if (!mounted) return null;
```

### Q24. How do you handle real-time data (chat, live prices) in Next.js?
Render the initial state on the server, then subscribe on the client with WebSockets, Server-Sent Events (from a Route Handler stream), or a service (Pusher, Ably, Supabase Realtime). Serverless platforms often need an external service for long-lived WebSocket connections.

### Q25. What are the Core Web Vitals and how do rendering choices affect them?
**LCP** (largest content paint) improves with static/PPR, image optimization, and streaming. **INP** (interaction responsiveness) improves with less client JS (Server Components) and transitions. **CLS** (layout shift) improves with sized images, `next/font`, and skeletons matching final layout.
