# 07 — Optimization, SEO & Metadata

## Important Topics
- `next/image`: sizing, `fill`, `sizes`, `priority`/preload, remote images, loaders
- `next/font`: Google and local fonts, self-hosting, CSS variables
- `next/script`: loading strategies
- Metadata API: static `metadata`, `generateMetadata`, templates
- Open Graph images (`opengraph-image`, `ImageResponse`)
- `sitemap.ts`, `robots.ts`, `manifest.ts`
- Code splitting and lazy loading
- Bundle analysis and package import optimization
- React Compiler in Next.js
- Internationalization (i18n)
- Analytics, Web Vitals, instrumentation

## Core Concepts
- Next.js ships **built-in components** for the most common performance problems: images (`next/image`), fonts (`next/font`), and third-party scripts (`next/script`).
- **Metadata** is defined in code per route (static object or async function) and rendered into `<head>` on the server, so it's SEO-friendly.
- **Every route is code-split automatically**; you add more splitting with `next/dynamic` and keep client JS small with Server Components.

---

## Interview Questions

### Q1. What does `next/image` do?
Automatically resizes and serves images in modern formats (WebP/AVIF) per device, lazy-loads them by default, prevents layout shift by requiring dimensions, and caches optimized versions.
```tsx
import Image from "next/image";
<Image src="/hero.jpg" alt="Hero" width={1200} height={600} priority />
```

### Q2. How do you use remote images?
Allow the host in config, then pass a full URL:
```ts
images: { remotePatterns: [{ protocol: "https", hostname: "images.example.com", pathname: "/uploads/**" }] }
```
This prevents your optimizer from being abused to process arbitrary images.

### Q3. What are `fill` and `sizes`?
`fill` makes the image fill its parent (which must be `position: relative`), for when you don't know dimensions. `sizes` tells the browser how wide the image will be at each breakpoint so it downloads the right size:
```tsx
<div className="relative h-64"><Image src={url} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" style={{ objectFit: "cover" }} /></div>
```

### Q4. When should you use `priority` (or `preload`)?
For the **LCP image** (usually the above-the-fold hero). It disables lazy loading and preloads the image, improving LCP. Use it on one or two images per page only. (Next 16 introduces `preload` as the clearer name.)

### Q5. What does `next/font` do?
Downloads fonts at **build time** and self-hosts them with your static assets (no requests to Google at runtime, better privacy), sets `font-display`, and automatically adjusts fallback fonts to avoid layout shift.
```tsx
import { Inter } from "next/font/google";
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
<html className={inter.variable}>
```
Local fonts: `import localFont from "next/font/local"`.

### Q6. What does `next/script` do and what are the strategies?
Loads third-party scripts with control over timing:
- `beforeInteractive`: before hydration (rare; root layout only, e.g. bot detection, consent manager)
- `afterInteractive` (default): after some hydration (analytics, tag managers)
- `lazyOnload`: during browser idle time (chat widgets, social embeds)
- `worker`: off the main thread with Partytown (experimental)
```tsx
<Script src="https://example.com/analytics.js" strategy="lazyOnload" />
```

### Q7. How do you set page metadata?
Export a `metadata` object or a `generateMetadata` function from a `layout` or `page` (Server Components only):
```tsx
export const metadata = { title: "About", description: "About our company" };

export async function generateMetadata({ params }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);   // memoized with the page's own fetch
  return { title: post.title, openGraph: { images: [post.cover] } };
}
```

### Q8. What is a title template?
Set in a layout so child pages only provide their part:
```ts
export const metadata = { title: { template: "%s | Acme", default: "Acme" } };
// child page: title: "Pricing" → "Pricing | Acme"
```

### Q9. How do you generate dynamic Open Graph images?
Add `opengraph-image.tsx` in a route segment and return an `ImageResponse` (JSX + CSS rendered to PNG):
```tsx
import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export default async function OG({ params }) {
  const { slug } = await params;
  return new ImageResponse(<div style={{ fontSize: 64, display: "flex" }}>{slug}</div>, size);
}
```

### Q10. How do you create a sitemap and robots.txt?
```ts
// app/sitemap.ts
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  return [{ url: "https://acme.com", lastModified: new Date() },
          ...posts.map(p => ({ url: `https://acme.com/blog/${p.slug}`, lastModified: p.updatedAt }))];
}
// app/robots.ts
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/admin" }, sitemap: "https://acme.com/sitemap.xml" };
}
```

### Q11. How does Next.js do code splitting?
Automatically per route: each page only loads the JS it needs, and shared code is split into common chunks. Server Components add no client JS. You can lazy-load heavy client components with `next/dynamic` or `React.lazy`.

### Q12. How do you analyze the bundle size?
Use `@next/bundle-analyzer` (Webpack) or the Turbopack bundle analyzer, check `next build` output, and look for big dependencies imported into Client Components. Move heavy logic into Server Components where possible.

### Q13. What is `optimizePackageImports`?
A config option that makes imports from large libraries (icon packs, utility libraries) load only the modules you actually use, even with barrel files (`index.ts` re-exporting everything). Many popular libraries (e.g. `lucide-react`, `date-fns`, `lodash-es`) are optimized by default.

### Q14. How do you enable the React Compiler in Next.js?
Install `babel-plugin-react-compiler` and set `reactCompiler: true` in `next.config.ts` (stable in Next 16). It memoizes components automatically, reducing re-renders without manual `useMemo`/`useCallback`. It increases build time because it uses Babel.

### Q15. How do you handle internationalization (i18n) in the App Router?
Use a `[lang]` dynamic segment (`app/[lang]/page.tsx`), detect the locale in `proxy.ts` from `Accept-Language` or a cookie and redirect, load dictionaries on the server, and pre-render each locale with `generateStaticParams`. Libraries like `next-intl` handle routing, formatting, and messages. Set `alternates.languages` in metadata for SEO.

---

## More Important Interview Questions

### Q16. How do you measure Web Vitals in Next.js?
Use `useReportWebVitals` in a Client Component to send metrics (LCP, INP, CLS, TTFB, FCP) to your analytics, or Vercel Speed Insights. Also use Lighthouse and Chrome DevTools in a **production** build.

### Q17. What is `instrumentation.ts`?
A file whose `register()` function runs once when the server starts, used to set up monitoring and tracing (OpenTelemetry, Sentry). `onRequestError` lets you report server errors to your error tracker.

### Q18. What is `instrumentation-client.ts`?
A file that runs in the browser before the app becomes interactive, used for client-side analytics or error monitoring setup (Next 15.3+).

### Q19. How do you add JSON-LD structured data?
Render a `<script type="application/ld+json">` in the page with `JSON.stringify(data)` (escape `<` to prevent XSS):
```tsx
<script type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
```

### Q20. How do you set canonical URLs and avoid duplicate content?
Set `metadataBase` in the root layout and `alternates: { canonical: "/blog/my-post" }` in each page's metadata. Use redirects to a single host (www vs non-www) and consistent trailing slashes (`trailingSlash` config).

### Q21. How do you prevent layout shift (CLS)?
Use `next/image` with width/height or `fill` in a sized parent, `next/font` to avoid font swap shifts, reserve space for ads/embeds, and make loading skeletons the same size as the real content.

### Q22. What file conventions are there for icons and manifest?
`favicon.ico`, `icon.png`/`icon.tsx`, `apple-icon.png` in `app/`, plus `manifest.ts` returning a `MetadataRoute.Manifest`. Next adds the right `<link>` tags automatically.

### Q23. How do you lazy-load content below the fold?
`next/image` lazy-loads images by default. For heavy components, use `next/dynamic`, optionally combined with an `IntersectionObserver` so the code only loads when the section scrolls into view.

### Q24. How do you reduce client-side JavaScript in Next.js?
Keep components as Server Components, push `"use client"` to leaf components, avoid importing big libraries in client code, use `next/dynamic` for heavy widgets, use `optimizePackageImports`, and load third-party scripts with `lazyOnload`.

### Q25. How does caching of optimized images work?
Optimized images are generated on first request and cached on disk (or by the hosting CDN), keyed by URL, width, and quality. `minimumCacheTTL` and the source image's `Cache-Control` headers control how long they're kept. Static imports get content-hashed URLs that can be cached forever.
