# 02 — Node.js Event Loop & Async

## Important Topics
- Event loop phases (libuv)
- `process.nextTick` vs `setImmediate` vs `setTimeout`
- Microtask queue (promises) vs nextTick queue
- libuv thread pool & `UV_THREADPOOL_SIZE`
- Blocking the event loop & how to avoid it
- Callbacks → Promises → async/await
- `events.once`, async iterators

## Core Concepts
- The libuv event loop runs in **phases**: timers → pending callbacks → poll (I/O) → check (`setImmediate`) → close callbacks.
- Between callbacks Node drains the **`process.nextTick` queue first**, then the **promise microtask queue**.
- File system, DNS lookup, crypto, and zlib use the **libuv thread pool** (4 threads by default); network I/O uses OS async mechanisms instead.
- CPU-heavy synchronous code **blocks the loop** for every request; move it to `worker_threads`, chunk it, or offload it.

---

## Interview Questions

### Q1. What are the phases of the Node.js event loop?
1. **Timers**: `setTimeout`, `setInterval` callbacks
2. **Pending callbacks**: some deferred system I/O callbacks
3. **Idle/Prepare**: internal use
4. **Poll**: retrieve new I/O events and run I/O callbacks
5. **Check**: `setImmediate` callbacks
6. **Close callbacks**: `socket.on('close')`

Between every phase (and in practice after each callback), Node drains the **nextTick queue** and then the **promise microtask queue**.

### Q2. `process.nextTick` vs `setImmediate`?
`nextTick` runs right after the current operation, before promises and before the loop continues. `setImmediate` runs in the **check** phase of the next loop iteration. Calling `nextTick` recursively can starve I/O.

### Q3. Predict the output.
```js
setTimeout(() => console.log("timeout"), 0);
setImmediate(() => console.log("immediate"));
process.nextTick(() => console.log("nextTick"));
Promise.resolve().then(() => console.log("promise"));
console.log("sync");
```
**Output:** `sync, nextTick, promise, timeout/immediate`. The order of timeout vs immediate is **not guaranteed** in the main module.

### Q4. When is `setImmediate` guaranteed to run before `setTimeout`?
Inside an I/O callback (for example inside `fs.readFile`). After the poll phase, the loop goes to the check phase before it returns to the timers phase.

### Q5. Which operations use the libuv thread pool?
`fs` (most of it), `dns.lookup`, `crypto` (pbkdf2, scrypt, randomBytes), `zlib`. Network I/O does **not** use it; it uses OS async mechanisms. Change the pool size with `UV_THREADPOOL_SIZE` (up to 1024).

### Q6. What does "blocking the event loop" mean?
Long synchronous work (big loops, `JSON.parse` on huge data, sync crypto, catastrophic regex backtracking) stops every other request from being handled.

### Q7. How do you avoid blocking the event loop?
Use async APIs, move CPU work to `worker_threads` or a separate service, split work into chunks with `setImmediate`, stream large data, and avoid `*Sync` functions in request handlers.

### Q8. How do you measure event loop lag?
`perf_hooks.monitorEventLoopDelay()`, the `clinic.js` doctor, or by checking how late a `setTimeout` callback fires compared with when it was scheduled.

### Q9. What is the difference between the microtask queue and the nextTick queue?
Both run between phases. The nextTick queue is drained **first**, then the promise microtask queue.

### Q10. How do you convert a callback API to promises?
Use `util.promisify`, the built-in promise APIs (`fs/promises`, `timers/promises`, `stream/promises`), or wrap it in `new Promise` manually.

### Q11. What is `events.once`?
`await once(emitter, 'event')` returns a promise that resolves the next time the event fires.

### Q12. How do async iterators work with streams?
```js
for await (const chunk of fs.createReadStream("big.txt")) { /* process */ }
```

### Q13. What happens with an unhandled promise rejection in Node?
Since Node 15, the process **crashes** by default (`--unhandled-rejections=throw`). Always handle rejections.

### Q14. What is `AsyncLocalStorage`?
It stores context (a request ID, a user) across async calls without passing it through every function. It is used for logging and tracing.

---

## More Important Interview Questions

### Q15. Output?
```js
const fs = require("fs");
fs.readFile(__filename, () => {
  setTimeout(() => console.log("timeout"));
  setImmediate(() => console.log("immediate"));
});
```
**Output:** `immediate` then `timeout`. Inside an I/O callback, the check phase comes first.

### Q16. Output?
```js
Promise.resolve().then(() => console.log("promise"));
process.nextTick(() => console.log("tick"));
setImmediate(() => console.log("immediate"));
```
**Output:** `tick, promise, immediate`

### Q17. What is starvation of the event loop?
Scheduling `process.nextTick` or microtasks over and over means the loop never moves on to I/O.

### Q18. When does a Node process exit on its own?
When the event loop has no more pending work: no timers, open handles, or sockets. `timer.unref()` lets a timer not keep the process alive.

### Q19. What is the poll phase?
It waits for and processes I/O events. If `setImmediate` callbacks are waiting, it doesn't block; otherwise it waits until the nearest timer is due.

### Q20. Are `setTimeout` delays guaranteed?
No. The delay is a **minimum**. The callback runs in the next timers phase after the delay has passed, and only if the loop isn't busy.

### Q21. What is `timers/promises`?
Promise versions of the timers: `await setTimeout(1000)` and `for await (const _ of setInterval(1000))`.

### Q22. How does Node handle 10,000 concurrent connections on one thread?
Network sockets are non-blocking and use OS event notification (epoll/kqueue). One thread just reacts to readiness events, so no thread per connection is needed.

### Q23. Is `crypto.pbkdf2Sync` a problem in a request handler?
Yes. It blocks the event loop. Use the async version, which runs on the thread pool.

### Q24. What is `queueMicrotask` in Node?
It adds a callback to the same queue that promise reactions use. It runs after nextTick callbacks.

### Q25. Explain the reactor pattern.
Node's I/O model: register a handler for an I/O event, then the event demultiplexer (libuv) notifies the event loop, which dispatches the handler.

### Q26. What is `AbortSignal.timeout()`?
`fetch(url, { signal: AbortSignal.timeout(5000) })` creates a signal that aborts automatically after the given time.
