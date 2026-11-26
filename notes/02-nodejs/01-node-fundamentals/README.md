# 01 — Node.js Fundamentals

## Important Topics
- What Node.js is: V8 + libuv
- Node.js architecture (single thread, event loop, thread pool)
- Blocking vs non-blocking I/O
- Global objects: `process`, `global`/`globalThis`, `__dirname`, `__filename`, `Buffer`
- `process.argv`, `process.env`, `process.nextTick`
- REPL
- Built-in (core) modules: `fs`, `path`, `http`, `os`, `events`, `crypto`, `url`, `util`
- Error-first callbacks
- EventEmitter

## Core Concepts
- Node.js = **V8** (runs JS) + **libuv** (event loop, async I/O, thread pool) + core modules written in C++ and JS.
- Your code runs on **one main thread**; I/O is **non-blocking**, so one process can serve many concurrent connections.
- `process` gives access to the environment (`argv`, `env`, `exit`, signals); there's no `window` or DOM.
- Older core APIs use **error-first callbacks** `(err, result)`; modern ones have promise versions (`fs/promises`).
- **EventEmitter** is the base of many core objects (streams, servers): `on`, `once`, `emit`, `off`.

---

## Interview Questions

### Q1. What is Node.js?
An open-source, cross-platform JavaScript **runtime** built on Chrome's V8 engine. It runs JS outside the browser and uses an event-driven, non-blocking I/O model, which makes it good for scalable network apps.

### Q2. Is Node.js single-threaded?
Your JS code runs on a single main thread (the event loop). **libuv** has a thread pool (4 threads by default) for file system, DNS, crypto, and zlib work, and you can create more threads with `worker_threads`.

### Q3. What is libuv?
A C library that provides the event loop, the thread pool, and async I/O abstractions across operating systems (epoll, kqueue, IOCP).

### Q4. Blocking vs non-blocking?
Blocking code (`fs.readFileSync`) stops the event loop until it finishes. Non-blocking code (`fs.readFile`, `fs.promises.readFile`) hands the work off and continues, running a callback or resolving a promise when the work is done.

### Q5. Where is Node.js a good fit, and where is it not?
**Good:** REST/GraphQL APIs, real-time apps (chat, sockets), streaming, microservices, BFFs, CLIs.
**Not ideal:** CPU-heavy work (video encoding, heavy computation) unless you use worker threads.

### Q6. What is the `process` object?
A global object with information about and control over the current process: `process.env`, `process.argv`, `process.exit()`, `process.pid`, `process.memoryUsage()`, `process.cwd()`, and events like `exit` and `uncaughtException`.

### Q7. What is an error-first callback?
A Node convention where the callback's first argument is an error (or `null`) and the result comes next.
```js
fs.readFile("a.txt", "utf8", (err, data) => { if (err) return console.error(err); console.log(data); });
```

### Q8. What is EventEmitter?
A core class in the `events` module and the basis of streams, the HTTP server, and other APIs.
```js
const EventEmitter = require("events");
const e = new EventEmitter();
e.on("greet", n => console.log(`Hi ${n}`));
e.emit("greet", "Sam");
```

### Q9. `__dirname` vs `process.cwd()`?
`__dirname` is the directory of the current file. `process.cwd()` is the directory the process was started from. In ESM, use `import.meta.dirname` (Node 20.11+) or `path.dirname(fileURLToPath(import.meta.url))`.

### Q10. How do you read command-line arguments?
`process.argv` is an array: `[nodePath, scriptPath, ...args]`. You can also use `util.parseArgs` or libraries like yargs/commander.

### Q11. What is the REPL?
Read-Eval-Print-Loop, the interactive shell you get by running `node` with no arguments.

### Q12. How do you create a basic HTTP server?
```js
const http = require("http");
http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: true }));
}).listen(3000);
```

### Q13. What is the `path` module used for?
Working with file paths in a cross-platform way: `path.join`, `path.resolve`, `path.extname`, `path.basename`, `path.dirname`.

### Q14. How do you handle environment variables?
Read them with `process.env.VAR`. Load them from a `.env` file with `node --env-file=.env app.js` (Node 20.6+) or the `dotenv` package. Never commit secrets.

### Q15. What is `util.promisify`?
It converts a callback-style function into one that returns a promise: `const readFile = util.promisify(fs.readFile)`.

### Q16. How do you handle uncaught exceptions?
`process.on('uncaughtException')` and `process.on('unhandledRejection')`. Log the error and **exit gracefully**, and let a process manager (PM2, Docker, k8s) restart the process. Don't keep running in an unknown state.

---

## More Important Interview Questions

### Q17. What is V8's role in Node.js?
V8 compiles JS to machine code and manages the heap and GC. Node adds the C++ bindings, libuv, and the core modules on top of it.

### Q18. Node.js vs browser JavaScript?
Node has no DOM or `window`. It has `fs`, `process`, `Buffer`, and network servers, supports both CommonJS and ESM, and you control which version runs.

### Q19. What is `globalThis`?
The standard way to get the global object in any environment: `window` in the browser, `global` in Node.

### Q20. What does the `os` module provide?
`os.cpus()`, `os.totalmem()`, `os.freemem()`, `os.platform()`, `os.hostname()`, `os.EOL`.

### Q21. What is the `crypto` module used for?
Hashing (`createHash('sha256')`), HMAC, random values (`randomUUID`, `randomBytes`), encryption (`createCipheriv`), and key derivation (`scrypt`, `pbkdf2`).

### Q22. What is the `url` / `URL` API?
`new URL(req.url, 'http://localhost')` parses a URL. Use `url.searchParams.get('q')` to read query values.

### Q23. How do you exit a process with an error code?
`process.exitCode = 1` (lets pending work finish) or `process.exit(1)` (exits immediately). 0 means success.

### Q24. What are process signals?
`SIGINT` (Ctrl+C), `SIGTERM` (sent by Docker/k8s to stop), `SIGKILL` (cannot be caught). Handle them with `process.on('SIGTERM', ...)` for graceful shutdown.

### Q25. What are some new built-in features in recent Node versions?
Native `fetch`, the `node:test` runner, `--watch`, `--env-file`, a permission model, `util.parseArgs`, `require(esm)`, and TypeScript type stripping.

### Q26. What is the `node:` prefix?
`require('node:fs')` explicitly imports a core module and can't be confused with an npm package of the same name.

### Q27. How do you debug a Node app?
`node --inspect app.js` and open `chrome://inspect`, the VS Code debugger, the `debugger` statement, and logging.

### Q28. What is LTS?
Long-Term Support. Even-numbered Node versions become LTS, with about 30 months of support. Use LTS in production.
