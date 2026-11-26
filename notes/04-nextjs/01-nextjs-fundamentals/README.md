# 01 — Next.js Fundamentals

## Important Topics
- What Next.js is and why use it over plain React
- App Router vs Pages Router
- Project structure: `app/`, `public/`, `next.config.ts`
- `create-next-app`, scripts (`dev`, `build`, `start`)
- Turbopack and the build pipeline
- File-system based routing (overview)
- Server Components by default
- Environment variables (`NEXT_PUBLIC_`)
- Versions: Next.js 13 → 14 → 15 → 16 highlights
- TypeScript, ESLint, absolute imports

## Core Concepts
- **Next.js is a React framework**: it adds routing, rendering on the server, data fetching, caching, bundling, and optimizations on top of React.
- Files in `app/` **are** your routes. A folder is a URL segment; a `page.tsx` makes it publicly reachable.
- In the **App Router**, components are **Server Components** by default. Add `"use client"` only where you need interactivity.
- Next.js decides per route whether to render **at build time (static)** or **per request (dynamic)**, and lets you cache at many levels.

---

## Interview Questions

### Q1. What is Next.js?
An open-source **React framework** by Vercel for building full-stack web apps. It provides file-based routing, server-side rendering, static generation, Server Components, Server Actions, API endpoints (Route Handlers), image/font optimization, and a production build system.

### Q2. Why use Next.js instead of plain React (Vite)?
- **SEO and fast first load** through server rendering and static generation.
- **Built-in routing**, layouts, loading and error UI.
- **Backend code in the same project** (Route Handlers, Server Actions).
- **Optimizations**: images, fonts, scripts, code splitting per route, caching.
- **Deployment** flexibility: Node server, static export, Docker, Vercel.
Plain React is fine for pure client apps (dashboards behind login) where SEO doesn't matter.

### Q3. App Router vs Pages Router?
| App Router (`app/`) | Pages Router (`pages/`) |
|---|---|
| Introduced in Next 13, stable in 13.4, the recommended default | Original router, still supported |
| Server Components by default | All components are client components |
| Nested layouts, streaming, `loading.tsx`, `error.tsx` | `_app.tsx`, `_document.tsx` |
| Data fetching with `async` components and `fetch` | `getServerSideProps`, `getStaticProps` |
| Server Actions | API routes only |
Both can live in one project during a migration.

### Q4. What is the basic App Router project structure?
```
app/
  layout.tsx       # root layout (required) — <html> and <body>
  page.tsx         # "/" route
  globals.css
  about/page.tsx   # "/about"
  blog/[slug]/page.tsx  # "/blog/:slug"
  api/users/route.ts    # API endpoint "/api/users"
public/            # static files served at "/"
next.config.ts
proxy.ts           # request interception (was middleware.ts before Next 16)
```

### Q5. How do you create a Next.js app and what are the main scripts?
```bash
npx create-next-app@latest my-app
npm run dev    # next dev   — dev server with Fast Refresh (Turbopack)
npm run build  # next build — production build
npm run start  # next start — run the production server
```

### Q6. What is Turbopack?
A Rust-based bundler built for Next.js, the successor to Webpack. It's stable for `next dev` since Next 15 and the **default for both `dev` and `build` in Next 16**, with much faster startup and Fast Refresh. You can still opt back into Webpack with `--webpack`.

### Q7. What does the root layout do?
`app/layout.tsx` wraps every page. It must render `<html>` and `<body>`, and it's the place for global CSS, fonts, providers, and shared UI like navbars.
```tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

### Q8. What is the `public` folder?
Static assets served from the root URL: `public/logo.png` → `/logo.png`. Files there are not processed by the bundler. Good for favicons, `robots.txt`, and images referenced by path.

### Q9. How do environment variables work in Next.js?
Put them in `.env`, `.env.local`, `.env.development`, `.env.production`. They're available on the server through `process.env`. Only variables prefixed with **`NEXT_PUBLIC_`** are inlined into the browser bundle at build time. Never prefix secrets with `NEXT_PUBLIC_`. `.env.local` should be git-ignored.

### Q10. How do you navigate between pages?
Use the `<Link>` component for client-side navigation with automatic prefetching:
```tsx
import Link from "next/link";
<Link href="/about">About</Link>
<Link href={`/blog/${post.slug}`}>{post.title}</Link>
```
In client components you can also navigate in code with `useRouter()` from `next/navigation`.

### Q11. What is prefetching?
`<Link>` prefetches routes as they enter the viewport (in production). For static routes the whole route is prefetched; for dynamic routes only up to the nearest `loading.tsx`. This makes navigation feel instant. Disable with `prefetch={false}`.

### Q12. What is Fast Refresh?
Next's hot reloading for React: edits to components show up instantly while keeping component state. Errors show an overlay and recover once fixed.

### Q13. How do you set up absolute imports / path aliases?
In `tsconfig.json` (or `jsconfig.json`):
```json
{ "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["./src/*"] } } }
```
Then `import Button from "@/components/Button";`. `create-next-app` sets `@/*` by default.

### Q14. What is `next.config.ts` used for?
Project configuration: image remote patterns, redirects, rewrites, headers, `output: "standalone"` or `"export"`, environment settings, experimental flags, `cacheComponents`, React Compiler, and bundler options.
```ts
import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "cdn.example.com" }] },
};
export default nextConfig;
```

### Q15. Can you use the `src/` directory?
Yes. You can place `app/` (or `pages/`) inside `src/`. Config files (`next.config.ts`, `package.json`, `.env`) and `public/` stay in the project root.

---

## More Important Interview Questions

### Q16. What were the key changes in Next.js 13, 14, and 15?
- **13:** App Router (beta), Server Components, layouts, streaming, `next/font`, Turbopack alpha.
- **14:** Server Actions stable, Partial Prerendering preview, faster local dev.
- **15:** React 19 support, **async request APIs** (`params`, `searchParams`, `cookies()`, `headers()` return promises), `fetch` and GET Route Handlers **no longer cached by default**, Turbopack dev stable, `next/form`, `after()`.

### Q17. What changed in Next.js 16?
Turbopack is the default bundler; **Cache Components** (`cacheComponents: true`, the `"use cache"` directive, `cacheLife`, `cacheTag`) replace the old implicit caching and include Partial Prerendering; `middleware.ts` is renamed to **`proxy.ts`**; new cache APIs `updateTag()` and `refresh()`, and `revalidateTag()` takes a cache profile; React 19.2 and React Compiler support are stable; `next lint` is removed (use ESLint/Biome directly); synchronous access to `params`/`cookies()` is no longer allowed.

### Q18. Is Next.js frontend or backend?
Both. It renders React on the server and in the browser, and it lets you write server-only code (database queries in Server Components, Server Actions, Route Handlers) in the same project. For large or shared backends, a separate API service is still common.

### Q19. Is Next.js tied to Vercel?
No. `next build` + `next start` runs on any Node.js server, `output: "standalone"` produces a minimal folder for Docker, and `output: "export"` creates a static site. Hosting platforms like Netlify, AWS Amplify, Cloudflare, and others support it. Vercel adds managed edge/CDN features with zero config.

### Q20. What are the special files in the `app` directory?
`layout`, `page`, `loading`, `error`, `global-error`, `not-found`, `template`, `default` (parallel routes), `route` (API endpoints), plus metadata files like `favicon.ico`, `opengraph-image`, `sitemap`, and `robots`.

### Q21. How do you add global CSS and other styles?
Import global CSS once in the root layout (`import "./globals.css"`). Other options: **CSS Modules** (`Button.module.css`), **Tailwind CSS** (default choice in `create-next-app`), Sass, and CSS-in-JS libraries that support Server Components (or are used only in client components).

### Q22. What does "colocation" mean in the App Router?
You can put components, tests, and styles inside route folders. Only `page.tsx` and `route.ts` make a segment publicly routable, so other files there are not exposed as routes. Private folders (`_components`) make this explicit.

### Q23. What is `next/dynamic`?
Lazy-loads a component, combining `React.lazy` and `Suspense`. With `ssr: false` (only allowed inside client components) it skips server rendering, which is useful for browser-only libraries.
```tsx
const Chart = dynamic(() => import("./Chart"), { ssr: false, loading: () => <p>Loading…</p> });
```

### Q24. What is the difference between `next dev` and `next build` + `next start`?
`next dev` compiles on demand, re-renders on every request, shows detailed errors, and doesn't cache like production. `next build` creates an optimized build (static pages pre-rendered, code minified and split); `next start` serves it. Always test caching and performance with a production build.

### Q25. What does the build output tell you?
`next build` lists every route with a symbol: **○ Static** (pre-rendered at build time), **● SSG** (static with generated params), **◐ Partial Prerender** (static shell + dynamic holes), and **ƒ Dynamic** (rendered per request). It's the first place to check whether a page accidentally became dynamic.
