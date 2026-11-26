# 05 — Express.js & REST APIs

## Important Topics
- Express app, routing, `Router`
- Middleware (application, router, error-handling, built-in, third-party)
- `req` / `res` objects, params, query, body
- Error handling (sync & async)
- REST principles, HTTP methods, status codes
- Validation (Joi/Zod), pagination, filtering
- API versioning
- File uploads (multer)
- Express vs Fastify vs NestJS
- GraphQL vs REST, WebSockets

## Core Concepts
- Express is a thin layer over `http`: an app is a **stack of middleware** functions `(req, res, next)` run in order.
- Routers group routes; **error-handling middleware** has 4 arguments `(err, req, res, next)` and goes last. Express 5 forwards rejected promises automatically.
- **REST** maps resources to URLs and actions to HTTP methods, with correct status codes and stateless requests.
- Validate input at the edge (Zod/Joi), keep business logic in services, and return consistent error shapes.

---

## Interview Questions

### Q1. What is Express.js?
A minimal, unopinionated web framework for Node.js that provides routing, middleware, and helpers for building APIs and web apps.

### Q2. What is middleware?
A function `(req, res, next)` that runs during the request-response cycle. It can change `req`/`res`, end the response, or call `next()` to pass control on.
```js
app.use((req, res, next) => { console.log(req.method, req.url); next(); });
```

### Q3. Types of middleware?
Application-level (`app.use`), router-level, error-handling (4 arguments), built-in (`express.json()`, `express.static`), and third-party (cors, helmet, morgan).

### Q4. How does error-handling middleware work?
It has 4 parameters, `(err, req, res, next)`, and must be registered **after** the routes.
```js
app.use((err, req, res, next) => res.status(err.status || 500).json({ message: err.message }));
```

### Q5. How do you handle async errors in Express?
Express 5 forwards rejected promises to the error handler automatically. In Express 4, wrap handlers:
```js
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
```

### Q6. `req.params` vs `req.query` vs `req.body`?
- `params`: route segments, `/users/:id` → `req.params.id`
- `query`: the query string, `?page=2` → `req.query.page`
- `body`: the request payload; needs `express.json()`

### Q7. What are REST principles?
Client-server, stateless, cacheable, uniform interface (resources identified by URLs), layered system. Use nouns for resources (`/users/1`) and HTTP verbs for actions.

### Q8. PUT vs PATCH vs POST?
- `POST`: create a resource. Not idempotent.
- `PUT`: replace the whole resource. Idempotent.
- `PATCH`: partially update a resource.

### Q9. Common HTTP status codes?
200 OK, 201 Created, 204 No Content, 301/302 Redirect, 304 Not Modified, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 422 Unprocessable Entity, 429 Too Many Requests, 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable.

### Q10. What is idempotency?
Making the same request many times has the same effect as making it once. GET, PUT, and DELETE are idempotent. POST is not, unless you use an idempotency key.

### Q11. How do you implement pagination?
Offset-based: `?page=2&limit=20` → `skip((page-1)*limit).limit(limit)`. Cursor-based: `?cursor=<lastId>`, which is better for large or frequently changing data.

### Q12. How do you structure an Express project?
```
src/
  routes/  controllers/  services/  models/  middlewares/  utils/  config/
  app.js   server.js
```
Keep the layers separate: route → controller → service → data access.

### Q13. How do you validate request data?
Use Zod, Joi, or express-validator in a middleware, and reject invalid requests with 400/422 before they reach the business logic.

### Q14. How do you version an API?
Through the URL (`/api/v1/...`, the most common), a header (`Accept-Version`), or a query parameter.

### Q15. REST vs GraphQL?
REST has many endpoints and fixed responses, which can over- or under-fetch, but HTTP caching is easy. GraphQL has a single endpoint where the client picks the fields, uses a strong schema, and is harder to cache and protect (query complexity limits).

### Q16. How do you implement real-time communication?
WebSockets (`ws`, Socket.IO) for two-way communication, Server-Sent Events for one-way server push, or long polling as a fallback.

---

## More Important Interview Questions

### Q17. `app.use` vs `app.get`?
`app.use(path, mw)` matches every HTTP method and any path that **starts with** `path`. `app.get` matches only GET requests with an exact route match.

### Q18. What does `next('route')` do?
It skips the remaining handlers of the current route and moves to the next matching route.

### Q19. What is `express.Router()`?
A mini app for modular routes:
```js
const router = express.Router();
router.get("/", list).post("/", create);
app.use("/api/users", router);
```

### Q20. `res.send` vs `res.json` vs `res.end`?
`json` sets the `Content-Type: application/json` header and serializes the data. `send` works out the type from the data. `end` ends the response with no processing.

### Q21. How do you serve static files?
`app.use(express.static("public", { maxAge: "1d" }))`.

### Q22. How do you handle 404s?
Add a catch-all middleware **after** all the routes: `app.use((req, res) => res.status(404).json({ message: "Not found" }))`.

### Q23. How do you enable CORS in Express?
```js
app.use(cors({ origin: ["https://app.com"], credentials: true }));
```
Don't use `*` together with credentials.

### Q24. How do you handle file uploads?
`multer`: `upload.single("avatar")` gives you `req.file`. Validate the size and mimetype, and store files in S3 or cloud storage rather than on the local disk.

### Q25. What is the order of middleware important for?
Middleware runs in the order it is registered. Body parsers, CORS, and auth must come before the routes, and the error handler goes last.

### Q26. How do you set a request timeout or body size limit?
`express.json({ limit: "1mb" })`. For the timeout, set `server.requestTimeout` or use `connect-timeout`.

### Q27. What is HATEOAS?
A REST constraint where responses include links to related actions and resources. It is rarely implemented fully.

### Q28. Express vs Fastify vs NestJS?
Express is minimal and has the largest ecosystem. Fastify is faster and has schema-based validation and serialization. NestJS is an opinionated TypeScript framework with dependency injection, modules, and decorators (it uses Express or Fastify underneath).

### Q29. What is a standard API error response format?
A consistent shape, for example `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }` with the correct status code. You can also use RFC 9457 Problem Details.
