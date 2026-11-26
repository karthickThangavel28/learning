# 05 — Server Actions, Route Handlers & Proxy (Middleware)

## Important Topics
- Server Actions / Server Functions (`"use server"`)
- Calling actions from forms, buttons, and event handlers
- `useActionState`, `useFormStatus`, `useOptimistic` with actions
- Validation (Zod) and error handling in actions
- Security of Server Actions
- Route Handlers (`route.ts`): methods, requests, responses, caching
- `NextRequest` / `NextResponse`
- `proxy.ts` (formerly `middleware.ts`): matchers, redirects, rewrites, headers
- Edge vs Node.js runtime
- `after()` for work after the response
- Server Actions vs Route Handlers

## Core Concepts
- **Server Actions** are async functions that run on the server and can be called from the client like normal functions. Next.js creates a POST endpoint for each, so you don't write fetch calls or API routes for your own mutations.
- **Route Handlers** are classic HTTP endpoints (`GET`, `POST`, …) using the Web `Request`/`Response` APIs — for webhooks, public APIs, and third-party callers.
- **Proxy** (`proxy.ts`, called middleware before Next 16) runs **before** a request is matched to a route, for redirects, rewrites, headers, and lightweight auth checks.

---

## Interview Questions

### Q1. What is a Server Action?
An async function marked with `"use server"` that runs on the server. It can be used as a form `action` or called from Client Components.
```tsx
// app/actions.ts
"use server";
export async function createTodo(formData: FormData) {
  await db.todo.create({ data: { title: String(formData.get("title")) } });
  revalidatePath("/todos");
}
// app/todos/page.tsx
<form action={createTodo}><input name="title" /><button>Add</button></form>
```

### Q2. Where can `"use server"` be placed?
At the top of a **file** (every export becomes a Server Action, usable from Client Components) or at the top of an **async function inside a Server Component** (inline action). Client Components can't define inline actions; they import them from a `"use server"` file.

### Q3. How do Server Actions work under the hood?
At build time Next assigns each action an ID. The client gets a reference; calling it sends a **POST** request with the action ID and serialized arguments to the current route. The server runs the function and returns the result plus an updated RSC payload (if paths/tags were revalidated) in one round trip.

### Q4. Do forms with Server Actions work without JavaScript?
Yes, for forms in Server Components: `<form action={serverAction}>` submits as a normal HTML form before hydration (progressive enhancement). After hydration, React submits without a full page reload.

### Q5. How do you show pending state and errors?
```tsx
"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

const [state, formAction, isPending] = useActionState(createUser, { error: null });
<form action={formAction}>
  <input name="email" />
  {state.error && <p>{state.error}</p>}
  <SubmitButton />
</form>

function SubmitButton() { const { pending } = useFormStatus(); return <button disabled={pending}>Save</button>; }
```
The action signature becomes `(prevState, formData) => newState`.

### Q6. How do you validate input in a Server Action?
Always on the server, usually with Zod, and return errors instead of throwing for expected failures:
```ts
"use server";
const Schema = z.object({ email: z.string().email() });
export async function signup(prev: State, formData: FormData) {
  const parsed = Schema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };
  // ...create user
  redirect("/welcome");
}
```

### Q7. Are Server Actions secure by default?
Partly. Next encrypts closed-over variables, uses unguessable action IDs, removes unused actions, and checks the `Origin` header against the host to block CSRF. But **each action is a public HTTP endpoint**: you must authenticate the user, authorize the operation, and validate input inside every action.

### Q8. How do you call a Server Action outside a form?
From an event handler or effect in a Client Component, often inside a transition:
```tsx
"use client";
const [isPending, startTransition] = useTransition();
<button onClick={() => startTransition(() => likePost(postId))}>Like</button>
```
Pass extra arguments with `.bind`: `<form action={updateUser.bind(null, userId)}>`.

### Q9. What is a Route Handler?
A `route.ts` file that exports functions named after HTTP methods:
```ts
// app/api/posts/route.ts
export async function GET(request: Request) {
  const posts = await db.post.findMany();
  return Response.json(posts);
}
export async function POST(request: Request) {
  const body = await request.json();
  const post = await db.post.create({ data: body });
  return Response.json(post, { status: 201 });
}
```
Supported: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`. A `route.ts` can't be in the same segment as a `page.tsx`.

### Q10. How do you read params, query strings, and bodies in a Route Handler?
```ts
// app/api/users/[id]/route.ts
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const page = req.nextUrl.searchParams.get("page");
  return NextResponse.json({ id, page });
}
// body: await req.json(), await req.formData(), await req.text()
```

### Q11. Are Route Handlers cached?
Since Next 15, **no** by default. A `GET` handler can be made static with `export const dynamic = "force-static"` (or `"use cache"` in a helper with Cache Components). Other methods are never cached.

### Q12. Server Actions vs Route Handlers — when to use each?
**Server Actions:** mutations from your own UI (forms, buttons), with built-in revalidation and progressive enhancement. **Route Handlers:** endpoints for external callers (webhooks, mobile apps, third parties), non-POST methods, file downloads, streaming responses, and public REST APIs. Don't call your own Route Handlers from Server Components; call the data function directly.

### Q13. What is `proxy.ts` (middleware)?
A file at the project root (or `src/`) that runs before routes render, for every matching request. Next 16 renamed `middleware.ts` to `proxy.ts` (and the export to `proxy`) to make its role clear; it runs on the Node.js runtime.
```ts
// proxy.ts
import { NextResponse, type NextRequest } from "next/server";
export function proxy(request: NextRequest) {
  if (!request.cookies.get("session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}
export const config = { matcher: ["/dashboard/:path*", "/settings/:path*"] };
```

### Q14. What are common uses for proxy/middleware?
Optimistic auth redirects, A/B testing and feature flags via rewrites, locale detection and redirects (i18n), setting security headers, bot filtering, and redirects for old URLs. Keep it **fast and light**: it runs on every matched request.

### Q15. What should you NOT do in proxy/middleware?
Slow database queries, full session/permission checks as the only security layer, or heavy data fetching. Proxy is for routing decisions. Real authorization belongs in the data access layer, Server Actions, and Route Handlers. (A 2025 CVE that bypassed middleware with a crafted header showed why middleware must not be the only auth check.)

---

## More Important Interview Questions

### Q16. What does the `matcher` config do?
Limits which paths run the proxy. Supports path patterns and regex, and can exclude static files:
```ts
export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"] };
```

### Q17. How do you set headers or cookies in proxy?
```ts
const res = NextResponse.next();
res.headers.set("x-request-id", crypto.randomUUID());
res.cookies.set("visited", "true", { httpOnly: true });
return res;
```
To pass data to the route, set request headers: `NextResponse.next({ request: { headers: newHeaders } })`.

### Q18. Edge runtime vs Node.js runtime?
**Edge:** lightweight V8 isolates, fast cold starts, runs near users, but limited APIs (no `fs`, many Node modules unsupported). **Node.js:** full Node API and npm compatibility; the default for pages, Route Handlers, and (since Next 16) proxy. Choose per segment with `export const runtime`.

### Q19. What does `after()` do?
Schedules work to run **after** the response is sent (logging, analytics, cache warming) without delaying the user. Stable since Next 15.1.
```ts
import { after } from "next/server";
after(() => logView(slug));
```

### Q20. How do you redirect after a Server Action?
Call `redirect("/path")` from `next/navigation` after the mutation (and after revalidation). It throws a special error, so call it **outside** `try/catch` blocks.

### Q21. How do you handle errors in Server Actions?
Return expected errors as values (`{ error: "Email taken" }`) and display them with `useActionState`. Unexpected errors can be thrown; they're caught by the nearest `error.tsx`. Production hides the message; log details on the server.

### Q22. How do you do optimistic updates with Server Actions?
```tsx
"use client";
const [optimisticLikes, addLike] = useOptimistic(likes, (n: number) => n + 1);
async function handleLike() {
  startTransition(async () => { addLike(null); await likePost(id); });
}
```
When the action finishes and the server data updates, the optimistic value is replaced.

### Q23. How do you stream a response from a Route Handler?
Return a `ReadableStream` (used for AI text streaming, large exports):
```ts
export async function GET() {
  const stream = new ReadableStream({
    async start(controller) {
      for (const chunk of ["Hello", " ", "world"]) controller.enqueue(new TextEncoder().encode(chunk));
      controller.close();
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
```

### Q24. How do you handle CORS in Route Handlers?
Set the headers on the response, and export an `OPTIONS` handler for preflight requests (or set headers in `next.config.ts` `headers()` or in proxy):
```ts
export async function OPTIONS() {
  return new Response(null, { headers: {
    "Access-Control-Allow-Origin": "https://app.example.com",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  }});
}
```

### Q25. How do you upload files with a Server Action?
Use `<input type="file" name="file" />` in a form; in the action read `formData.get("file") as File`, check its size and type, then stream it to storage (S3, Blob). For large files, prefer presigned URLs so the browser uploads directly. The default Server Action body limit is 1 MB (`serverActions.bodySizeLimit` in config).
