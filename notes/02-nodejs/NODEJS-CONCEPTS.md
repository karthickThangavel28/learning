# Node.js — Overall Concepts (Cheat Sheet)

A one-page map of Node.js's main ideas. Read this first, then work through the topic folders for the 211 interview questions.

---

## 1. The Mental Model
- **Node.js = V8 + libuv + core modules.** V8 runs JavaScript; libuv provides the event loop, async I/O, and a thread pool.
- Your JS runs on **one main thread**. I/O is **non-blocking**, so one process can handle thousands of concurrent connections.
- Great for I/O-heavy work (APIs, real-time apps, streaming); weak for CPU-heavy work unless you offload it.
- No `window` or DOM. Use `globalThis`, `process`, `Buffer`, and the `node:` core modules instead.

## 2. Architecture
```
your JS ─▶ V8 ─▶ Node bindings (C++) ─▶ libuv ─┬─▶ OS async I/O (network sockets)
                                               └─▶ thread pool (fs, dns.lookup, crypto, zlib) — 4 threads by default
```
Change the pool size with `UV_THREADPOOL_SIZE`.

## 3. Event Loop Phases
```
   ┌─▶ timers            setTimeout / setInterval callbacks
   │   pending callbacks  some deferred system errors
   │   poll               get new I/O events, run I/O callbacks (can wait here)
   │   check              setImmediate callbacks
   └── close callbacks    socket.on('close')
between every callback:  process.nextTick queue → promise microtasks
```
```js
setTimeout(() => console.log("timeout"));
setImmediate(() => console.log("immediate"));
Promise.resolve().then(() => console.log("promise"));
process.nextTick(() => console.log("nextTick"));
// nextTick, promise, then timeout/immediate (order varies in the main module; inside an I/O callback immediate always runs first)
```
- **Never block the loop:** sync crypto, huge `JSON.parse`, `*Sync` fs calls, or catastrophic regexes stall every request.

## 4. Modules & npm
| | CommonJS | ES Modules |
|---|---|---|
| Syntax | `require` / `module.exports` | `import` / `export` |
| Loading | synchronous, at runtime | static, async |
| Enabled by | default, `.cjs` | `"type": "module"`, `.mjs` |
| Top-level `await` | ❌ | ✅ |
| `__dirname` | ✅ | `import.meta.dirname` |

- Modules are **cached** after the first load (they behave like singletons).
- Semver `MAJOR.MINOR.PATCH`: `^1.2.3` allows minor and patch updates, `~1.2.3` allows only patches.
- `package-lock.json` pins the exact tree. Use `npm ci` in CI, and `npm audit` for known vulnerabilities.
- `dependencies` vs `devDependencies` vs `peerDependencies`; the `exports` field controls a package's public entry points.

## 5. Async Patterns
- Error-first callbacks `(err, data)` → promises (`util.promisify`, `fs/promises`) → `async/await`.
- **EventEmitter:** `on`, `once`, `emit`, `off`. Always handle `'error'` events, or the process crashes.
- `process.on('unhandledRejection')` and `'uncaughtException'` are for logging before you exit, not for recovering.
- `AbortController` cancels `fetch`, timers, and many core APIs.

## 6. Buffers & Streams
| Stream type | Example |
|---|---|
| Readable | `fs.createReadStream`, `req` |
| Writable | `fs.createWriteStream`, `res` |
| Duplex | TCP socket |
| Transform | `zlib.createGzip()`, crypto ciphers |

```js
const { pipeline } = require("node:stream/promises");
await pipeline(fs.createReadStream("in.log"), zlib.createGzip(), fs.createWriteStream("in.log.gz"));
```
- A **Buffer** is raw binary memory outside the V8 heap (`Buffer.from`, `toString('base64')`).
- **Backpressure:** `write()` returns `false` → wait for `'drain'`. `pipeline()` handles this and cleans up on errors.
- Streams keep memory flat for large files and responses.

## 7. Express & REST
```js
app.use(express.json());                              // middleware runs in order
app.get("/users/:id", auth, async (req, res) => {     // route-level middleware
  res.json(await users.find(req.params.id));          // Express 5 forwards rejected promises
});
app.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.message })); // error handler goes last
```
| Method | Use | Idempotent |
|---|---|---|
| GET | read | ✅ |
| POST | create | ❌ |
| PUT | replace | ✅ |
| PATCH | partial update | usually not |
| DELETE | remove | ✅ |

- Status codes: 200/201/204, 400/401/403/404/409/422/429, 500/503.
- Layering: routes → controllers → services → data access. Validate input at the edge (Zod or Joi).
- Pagination, filtering, versioning (`/v1`), and consistent error shapes.

## 8. Auth & Security
- **Authentication** = who you are; **authorization** = what you can do (RBAC/ABAC; see `projects/rbac-casl`).
- Sessions (server-side state + cookie) vs **JWT** (signed and stateless). Use short-lived access tokens plus rotating refresh tokens in `httpOnly`, `Secure`, `SameSite` cookies.
- Hash passwords with **bcrypt** or **argon2**; never encrypt them or store them in plain text.
- OWASP basics: parameterized queries (SQL/NoSQL injection), output escaping (XSS), CSRF tokens, SSRF allow-lists, rate limiting, Helmet headers, CORS allow-lists, secrets in env vars, `npm audit`.

## 9. Performance & Scaling
| Tool | When |
|---|---|
| `cluster` / PM2 | use every CPU core with multiple processes |
| `worker_threads` | CPU-heavy work inside one process (shared memory possible) |
| `child_process` | run other programs (`spawn` streams, `exec` buffers) |
| Redis cache | cache repeated reads and share state between processes |
| Queues (BullMQ, RabbitMQ, Kafka) | slow, retryable, or scheduled jobs |
| Circuit breaker (opossum) | fail fast when a dependency is down |

- Keep processes **stateless** so they scale horizontally behind a load balancer.
- Measure first: event loop lag (`perf_hooks`), `--inspect` CPU profiles, heap snapshots, clinic.js.
- Common leaks: growing global caches, listeners that are never removed, unclosed timers.

## 10. Databases
- **SQL** (Postgres, MySQL): relations, joins, ACID transactions. **NoSQL** (MongoDB): flexible documents, easy horizontal scaling.
- Indexes speed up reads but slow down writes; check query plans with `EXPLAIN`.
- Use connection pooling, avoid **N+1** queries, use transactions for multi-step writes, and run schema changes as migrations.
- ORMs and ODMs: Prisma, Sequelize, TypeORM, Drizzle, Mongoose.

## 11. Testing
- **Pyramid:** many unit tests → some integration tests → a few E2E tests.
- Tools: `node:test` (built in), Jest, Vitest, Supertest (HTTP), mocks and stubs (Sinon, `jest.fn`), Testcontainers or an in-memory database.
- Test behavior rather than implementation; keep tests deterministic (fake timers, seeded data).

## 12. Deployment & Operations
- Config through **env vars** (12-factor); never commit `.env`.
- Docker: multi-stage builds, `node:<lts>-alpine`, run as a non-root user, `npm ci --omit=dev`.
- **Graceful shutdown:** on `SIGTERM`, stop accepting connections, finish in-flight requests, then close database pools.
- Health and readiness endpoints, structured logs (Pino), metrics and tracing (OpenTelemetry), CI/CD pipelines.

## 13. Common Pitfalls
- Using `*Sync` APIs or heavy loops inside request handlers.
- Forgetting `await` (the error becomes an unhandled rejection).
- Not handling stream or EventEmitter `'error'` events.
- Storing sessions or uploads in process memory and then scaling to many instances.
- Trusting `req.body` without validation, or building queries from user input.
