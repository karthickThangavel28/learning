# 07 — Performance & Scaling

## Important Topics
- `cluster` module
- `worker_threads`
- `child_process`: spawn, exec, execFile, fork
- PM2 process manager
- Horizontal vs vertical scaling, load balancing
- Caching: in-memory, Redis, HTTP caching
- Profiling: `--inspect`, `--prof`, clinic.js, heap snapshots
- Memory leaks in Node
- Compression, connection pooling
- Message queues (RabbitMQ, Kafka, BullMQ)
- Microservices vs monolith

## Core Concepts
- One Node process uses one CPU core for JS. Scale **out** with `cluster`/PM2 or more containers behind a load balancer, and keep processes **stateless**.
- Use `worker_threads` for CPU-heavy work inside a process, and `child_process` to run other programs.
- **Cache** at every level (in-memory, Redis, HTTP/CDN) and pool database connections.
- Measure before optimizing: event loop lag, heap snapshots, CPU profiles (`--inspect`, clinic.js).
- Use queues (BullMQ, RabbitMQ, Kafka) for slow or retryable work, and circuit breakers for unreliable dependencies (see `examples/`).

> 🧪 Runnable example: [`examples/circuit-breaker.js`](examples/circuit-breaker.js) (opossum circuit breaker) — run `node examples/circuit-breaker.js`.

---

## Interview Questions

### Q1. How do you use all CPU cores in Node.js?
The **cluster** module (or PM2 in cluster mode) forks one worker process per core, and all of them share the same server port.
```js
const cluster = require("cluster"), os = require("os");
if (cluster.isPrimary) os.cpus().forEach(() => cluster.fork());
else require("./server");
```

### Q2. Cluster vs worker threads?
| Cluster | Worker Threads |
|---|---|
| Separate processes | Threads inside one process |
| Separate memory | Can share memory (`SharedArrayBuffer`) |
| Scales HTTP servers | Offloads CPU-heavy work |

### Q3. Worker threads example?
```js
const { Worker } = require("worker_threads");
const w = new Worker("./heavy.js", { workerData: 1e9 });
w.on("message", r => console.log(r));
// heavy.js: parentPort.postMessage(compute(workerData));
```

### Q4. `spawn` vs `exec` vs `fork`?
- `spawn`: streams output; good for large output and long-running processes.
- `exec`: runs through a shell and buffers output (default limit 1MB); vulnerable to shell injection.
- `execFile`: like exec but without a shell.
- `fork`: spawns a new Node process with an IPC channel (`process.send`).

### Q5. What is PM2?
A production process manager. It handles auto-restart, cluster mode, zero-downtime reloads, logs, monitoring, and startup scripts.

### Q6. Horizontal vs vertical scaling?
Vertical means a bigger machine (more CPU/RAM). Horizontal means more instances behind a load balancer, which requires a **stateless** app (sessions in Redis).

### Q7. How do you implement caching?
- In-memory (an LRU cache) for a single instance.
- **Redis** for a cache shared across instances (cache-aside pattern with a TTL).
- HTTP caching: `Cache-Control`, `ETag`, CDN.

### Q8. Cache-aside pattern?
```js
let data = await redis.get(key);
if (!data) { data = await db.find(); await redis.set(key, JSON.stringify(data), "EX", 60); }
```
Invalidate the cache entry when the data is written.

### Q9. How do you find memory leaks in Node?
Watch `process.memoryUsage()`, run with `--inspect` and take Chrome DevTools heap snapshots, compare them, use `clinic heapprofiler`, and look for growing arrays, maps, listeners, and closures.

### Q10. How do you profile CPU usage?
`node --prof` + `--prof-process`, `--cpu-prof`, Chrome DevTools via `--inspect`, or flame graphs with clinic.js / 0x.

### Q11. Why use message queues?
To decouple services, handle background jobs (email, image processing), smooth out traffic spikes, and get retries. Examples: BullMQ (Redis), RabbitMQ, Kafka, SQS.

### Q12. What is graceful shutdown?
On SIGTERM: stop accepting connections, finish in-flight requests, close DB connections, then exit.
```js
process.on("SIGTERM", () => server.close(async () => { await db.close(); process.exit(0); }));
```

### Q13. How do you improve API performance?
DB indexes, avoiding N+1 queries, pagination, caching, compression (gzip/brotli), connection pooling, async I/O, streaming large responses, a CDN for static assets, and keeping the event loop free.

### Q14. Monolith vs microservices?
A monolith is simpler to develop, deploy, and debug. Microservices let services scale and deploy independently and isolate failures, but they add network overhead, distributed transactions, and observability work. Start with a modular monolith.

---

## More Important Interview Questions

### Q15. How does the cluster module distribute connections?
The primary process accepts connections and hands them out round-robin (the default on everything except Windows), or the workers accept them directly from a shared handle.

### Q16. How do you share state between cluster workers?
Workers don't share memory. Use Redis or a DB for shared state, IPC messages for coordination, and sticky sessions for WebSockets (or a Socket.IO Redis adapter).

### Q17. How do you achieve zero-downtime deployment?
`pm2 reload` (restarts workers one at a time), rolling updates in Kubernetes, blue-green or canary deployments, plus graceful shutdown and readiness probes.

### Q18. What is a reverse proxy, and why put Nginx in front of Node?
It handles TLS termination, load balancing, gzip, static files, caching, rate limiting, and buffering slow clients.

### Q19. What is the circuit breaker pattern?
Stop calling a failing downstream service for a while and fail fast instead, then try again later (states: closed → open → half-open). Library: `opossum`.

### Q20. What is a CDN?
A network of edge servers that cache static and dynamic content close to users, which reduces latency and load on your servers.

### Q21. How do you handle long-running jobs in an API?
Accept the request, put the job in a queue (BullMQ), and return 202 with a job ID. A worker processes it, and the client polls or gets notified through a webhook or WebSocket.

### Q22. What is database read replication / sharding?
Replicas scale reads (writes go to the primary). Sharding splits data across nodes by a key so writes and storage scale too.

### Q23. How do you increase Node's heap memory limit?
`node --max-old-space-size=4096 app.js` (in MB). Fix leaks before raising the limit.

### Q24. What is HTTP keep-alive and connection reuse?
Reusing TCP connections for several requests. For outgoing calls, use a keep-alive agent or undici's pool to avoid paying for the handshake every time.

### Q25. What are observability's three pillars?
Logs, metrics (Prometheus), and traces (OpenTelemetry). Add APM tools like Datadog or New Relic for production visibility.

### Q26. Rate limiting algorithms?
Fixed window, sliding window, token bucket (allows bursts), leaky bucket (smooth output rate). Implement them with Redis for distributed systems.
