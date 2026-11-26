# Next.js — Overall Concepts (Cheat Sheet)

A one-page map of Next.js (App Router, up to Next 16). Read this first, then work through the topic folders for the 200 interview questions.

---

## 1. What Next.js Adds to React
| React gives you | Next.js adds |
|---|---|
| Components, hooks, Server Components spec | File-based routing, layouts, special files |
| `renderToString` / streaming APIs | SSR, SSG, ISR, streaming, Partial Prerendering |
| `"use server"` spec | Server Actions wired to HTTP endpoints |
| — | Route Handlers (API), proxy (middleware) |
| — | Caching + revalidation, image/font/script optimization, Metadata API |
| — | Bundling (Turbopack), deployment outputs |

## 2. Project Structure
```
app/
  layout.tsx            root layout (<html>, <body>) — required
  page.tsx              "/"
  loading.tsx           Suspense fallback for the segment
  error.tsx             error boundary ("use client")
  not-found.tsx         404 UI
  (marketing)/about/page.tsx   route group → "/about"
  blog/[slug]/page.tsx  dynamic route
  docs/[...slug]/page.tsx       catch-all
  @modal/(.)photo/[id]/page.tsx parallel + intercepting route
  api/posts/route.ts    Route Handler
  sitemap.ts  robots.ts  opengraph-image.tsx
public/                 static files at "/"
proxy.ts                request interception (middleware.ts before Next 16)
next.config.ts
instrumentation.ts
```

## 3. Special Files Hierarchy (per segment)
```
<Layout>
  <Template>
    <ErrorBoundary fallback={<Error />}>
      <Suspense fallback={<Loading />}>
        <NotFoundBoundary fallback={<NotFound />}>
          <Page />
```
- **Layouts persist** across navigation; **templates re-mount**.
- `error.tsx` doesn't catch errors from the layout in the same segment.

## 4. Server vs Client Components
| Server Component (default) | Client Component (`"use client"`) |
|---|---|
| `async`, fetch data, DB, secrets | `useState`, `useEffect`, event handlers |
| No JS sent to the browser | JS shipped + hydrated |
| Can render Client Components | Can receive Server Components as `children` |
| Props to clients must be serializable | Can't import Server Components directly |

**Rule of thumb:** keep pages/layouts on the server; push `"use client"` down to interactive leaves. Use `import "server-only"` to protect server modules.

## 5. Data Fetching
```tsx
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;                              // async since Next 15
  const [user, posts] = await Promise.all([getUser(id), getPosts(id)]); // parallel
  return <Profile user={user} posts={posts} />;
}
```
- Fetch where the data is needed; duplicates are **memoized** per request (`fetch` automatically, others via React `cache()`).
- Stream slow parts with `<Suspense>` / `loading.tsx`.
- Client-side fetching (SWR, TanStack Query) for interactive or real-time data.

## 6. Caching Layers
| Layer | What | Where | Lifetime |
|---|---|---|---|
| Request memoization | Duplicate calls in one render | Server memory | One request |
| Data Cache | `fetch` / `"use cache"` results | Server (persistent) | Until revalidated |
| Full Route Cache | HTML + RSC payload of static routes | Server/CDN | Until revalidated/redeployed |
| Router Cache | RSC payloads of visited/prefetched segments | Browser memory | Session / stale times |

**Defaults over time:** Next 14 cached `fetch` by default → **Next 15** uncached by default → **Next 16 Cache Components**: dynamic by default, opt in with `"use cache"`.

```tsx
async function getProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return db.product.findMany();
}
```

## 7. Revalidation
| API | Use |
|---|---|
| `export const revalidate = 60` / `next: { revalidate: 60 }` | Time-based (ISR) |
| `revalidatePath("/blog")` | Invalidate a route (or `"layout"` for a subtree) |
| `revalidateTag("posts", "max")` | Stale-while-revalidate by tag |
| `updateTag("posts")` | Expire + read fresh immediately (Server Actions, Next 16) |
| `refresh()` | Refresh uncached data on the client router (Server Actions, Next 16) |
| `router.refresh()` | Client-side re-fetch of the current route |

## 8. Rendering Strategies
| Strategy | How you get it |
|---|---|
| Static (SSG) | Default when no dynamic APIs; `generateStaticParams` for dynamic routes |
| ISR | `revalidate` or on-demand revalidation |
| Dynamic (SSR) | `cookies()`, `headers()`, `searchParams`, `connection()`, uncached data |
| Streaming | `loading.tsx`, `<Suspense>` |
| Partial Prerendering | `cacheComponents: true` — static shell + Suspense holes |
| CSR | Client Components, `dynamic(..., { ssr: false })` |
| Static export | `output: "export"` |

Build output symbols: **○** static · **●** SSG · **◐** partial prerender · **ƒ** dynamic.

## 9. Mutations: Server Actions
```tsx
"use server";
export async function addTodo(prev: State, formData: FormData) {
  const session = await verifySession();          // auth
  const data = Schema.safeParse(Object.fromEntries(formData)); // validate
  if (!data.success) return { errors: data.error.flatten().fieldErrors };
  await db.todo.create({ data: { ...data.data, userId: session.userId } });
  updateTag("todos");                              // revalidate
  redirect("/todos");                              // outside try/catch
}
```
Client: `useActionState`, `useFormStatus`, `useOptimistic`, `useTransition`. Every action is a **public endpoint** — always authenticate, authorize, and validate.

## 10. Route Handlers & Proxy
- `app/api/x/route.ts` exports `GET`, `POST`, … using Web `Request`/`Response`; not cached by default (Next 15+). Use for webhooks, external clients, streaming, file downloads.
- `proxy.ts` (Next 16 name for middleware) runs before routing: redirects, rewrites, headers, locale detection, optimistic auth. Limit with `config.matcher`. Keep it light; it's **not** your only security layer.

## 11. Navigation
| API | Where | Purpose |
|---|---|---|
| `<Link href>` | Anywhere | Client navigation + prefetch |
| `useRouter()` | Client | `push`, `replace`, `back`, `refresh`, `prefetch` |
| `usePathname()`, `useSearchParams()`, `useParams()` | Client | Read URL |
| `redirect()`, `permanentRedirect()`, `notFound()` | Server | Control flow |
| `redirects()` / `rewrites()` | `next.config.ts` | Static rules |

## 12. Optimization & SEO
- **`next/image`** — resizing, WebP/AVIF, lazy loading, `sizes`, `fill`, `priority`/`preload` for the LCP image, `remotePatterns`.
- **`next/font`** — self-hosted fonts at build time, no layout shift.
- **`next/script`** — `beforeInteractive`, `afterInteractive`, `lazyOnload`, `worker`.
- **Metadata API** — `metadata` / `generateMetadata`, title templates, `metadataBase`, `alternates.canonical`, `openGraph`.
- **File-based metadata** — `opengraph-image.tsx` (`ImageResponse`), `sitemap.ts`, `robots.ts`, `manifest.ts`, icons.
- **Bundle** — automatic route splitting, `next/dynamic`, `optimizePackageImports`, bundle analyzer, React Compiler (`reactCompiler: true`).

## 13. Auth & Security Checklist
1. Session in an **httpOnly, Secure, SameSite** cookie (Auth.js, Clerk, Better Auth, or custom with `jose`).
2. **Data Access Layer** with `import "server-only"` + `verifySession()` in every data function.
3. Check auth in **every Server Action and Route Handler**.
4. Proxy for optimistic redirects only.
5. Never use `NEXT_PUBLIC_` for secrets; return DTOs, not raw DB rows, to Client Components.
6. Security headers / CSP via `headers()` or proxy.
7. Validate all input with a schema (Zod).

## 14. Deployment
| Option | Notes |
|---|---|
| Vercel | Zero config, previews, edge network |
| `next start` on Node | Behind Nginx/PM2; full features |
| Docker + `output: "standalone"` | Small images; copy `public` + `.next/static` |
| Static export | No server features |
| Multi-instance self-hosting | Shared cache handler (Redis), same Server Action encryption key, CDN for assets |

## 15. Pages Router ↔ App Router Mapping
| Pages Router | App Router |
|---|---|
| `pages/index.tsx` | `app/page.tsx` |
| `_app.tsx`, `_document.tsx` | `app/layout.tsx` |
| `getStaticProps` | async Server Component + cached data |
| `getServerSideProps` | async Server Component using dynamic APIs |
| `getStaticPaths` + `fallback` | `generateStaticParams` + `dynamicParams` |
| `pages/api/*.ts` | `app/api/*/route.ts` or Server Actions |
| `next/head` | Metadata API |
| `next/router` | `next/navigation` |
| `pages/404.tsx`, `_error.tsx` | `not-found.tsx`, `error.tsx` |

## 16. Version Highlights
- **13:** App Router, Server Components, layouts, streaming, `next/font`.
- **14:** Server Actions stable, PPR preview.
- **15:** React 19, async `params`/`searchParams`/`cookies()`/`headers()`, uncached-by-default `fetch` and GET handlers, Turbopack dev stable, `next/form`, `after()`.
- **16:** Turbopack default, Cache Components (`"use cache"`, `cacheLife`, `cacheTag`, PPR), `proxy.ts`, `updateTag`/`refresh`, `revalidateTag(tag, profile)`, React 19.2, React Compiler stable, `next lint` removed.

## 17. Common Pitfalls
- `"use client"` on whole pages/layouts → large bundles.
- Fetching your own Route Handler from a Server Component (extra network hop).
- `redirect()` inside `try/catch`.
- No revalidation after a mutation → stale UI.
- Reading `cookies()` high in the tree → whole page dynamic.
- Using `window`/`localStorage` during render → hydration errors.
- Relying only on proxy/layout for auth.
- Forgetting `params` and `searchParams` are Promises in Next 15+.
- Testing performance in `next dev` instead of a production build.
