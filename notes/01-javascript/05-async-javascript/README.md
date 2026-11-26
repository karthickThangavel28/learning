# 05 — Asynchronous JavaScript

## Important Topics
- Single-threaded JS & the event loop
- Call stack, Web APIs, callback (macrotask) queue, microtask queue
- `setTimeout`, `setInterval`, `queueMicrotask`
- Promises: states, chaining, error handling
- `Promise.all`, `allSettled`, `race`, `any`
- async/await & error handling
- Parallel vs sequential execution
- AbortController, fetch
- Promise polyfills, retry logic, concurrency limiting

## Core Concepts
- JS runs on **one thread**. Async work is handed to the browser/Node, and callbacks come back through queues processed by the **event loop**.
- After each macrotask (timer, I/O, event), the event loop drains **all microtasks** (promise callbacks, `queueMicrotask`) before rendering or the next macrotask.
- A promise is **pending → fulfilled or rejected**, settles once, and `.then` always runs asynchronously.
- `async/await` is syntax over promises. Use `try/catch` for errors, and `Promise.all` to run independent work in parallel instead of awaiting in sequence.
- Cancel work with `AbortController` and limit concurrency for large batches.

> 🧪 Runnable example: [`examples/abort-controller.js`](examples/abort-controller.js) — run `node examples/abort-controller.js`.

---

## Interview Questions

### Q1. JavaScript is single-threaded — how does it do async work?
The JS engine has one call stack. Async work (timers, network, I/O) is handed off to the browser or Node APIs. When that work finishes, its callback is queued, and the **event loop** pushes the callback onto the stack once the stack is empty.

### Q2. Explain the event loop.
1. Run synchronous code until the call stack is empty.
2. Drain **all microtasks** (Promise callbacks, `queueMicrotask`, MutationObserver).
3. Render, if needed (browser only).
4. Take **one macrotask** (setTimeout, setInterval, I/O, UI events) and go back to step 1.

### Q3. Microtask vs macrotask?
Microtasks: `.then/.catch/.finally`, `await` continuations, `queueMicrotask`. Macrotasks: `setTimeout`, `setInterval`, `setImmediate`, I/O. Microtasks always run before the next macrotask.

### Q4. Predict the output.
```js
console.log(1);
setTimeout(() => console.log(2));
Promise.resolve().then(() => console.log(3));
console.log(4);
// 1 4 3 2
```

### Q5. What is a Promise? What are its states?
An object that represents a future value. Its states are `pending`, `fulfilled`, and `rejected`. Once it is settled (fulfilled or rejected), the state never changes.

### Q6. `Promise.all` vs `allSettled` vs `race` vs `any`?
- `all`: resolves with all values; rejects **as soon as one rejects**.
- `allSettled`: waits for every promise and returns `{status, value|reason}` for each.
- `race`: settles with the first promise to settle, whether it resolved or rejected.
- `any`: resolves with the first fulfilled promise; rejects with `AggregateError` only if all of them reject.

### Q7. Implement `Promise.all`.
```js
function promiseAll(ps) {
  return new Promise((resolve, reject) => {
    const res = []; let done = 0;
    if (!ps.length) return resolve(res);
    ps.forEach((p, i) => Promise.resolve(p).then(v => {
      res[i] = v; if (++done === ps.length) resolve(res);
    }, reject));
  });
}
```

### Q8. What is async/await?
Syntax sugar over promises. An `async` function always returns a promise. `await` pauses that function until the promise settles, without blocking the thread.

### Q9. How do you handle errors in async/await?
Wrap the code in `try/catch`, or attach `.catch()` to the returned promise. Unhandled rejections trigger `unhandledrejection` in the browser or `process.on('unhandledRejection')` in Node.

### Q10. Sequential vs parallel awaits?
```js
// sequential (slow)
const a = await getA(); const b = await getB();
// parallel (fast)
const [a, b] = await Promise.all([getA(), getB()]);
```

### Q11. Why doesn't `await` work inside `forEach`?
`forEach` ignores the promises its callback returns, so nothing waits for them. Use `for...of` for sequential work or `Promise.all(arr.map(...))` for parallel work.

### Q12. What is promise chaining?
Each `.then` returns a new promise, so you can call `.then` in a flat sequence instead of nesting. A value returned inside `.then` is passed to the next `.then`.

### Q13. Implement a `sleep` function.
```js
const sleep = ms => new Promise(r => setTimeout(r, ms));
```

### Q14. Implement retry with a delay.
```js
async function retry(fn, times = 3, delay = 500) {
  try { return await fn(); }
  catch (e) { if (times <= 1) throw e; await sleep(delay); return retry(fn, times - 1, delay * 2); }
}
```

### Q15. How do you cancel a fetch request?
```js
const ctrl = new AbortController();
fetch(url, { signal: ctrl.signal });
ctrl.abort();
```

### Q16. Is `setTimeout(fn, 0)` executed immediately?
No. It runs after the current synchronous code **and** all microtasks finish. Browsers also enforce a minimum delay of about 4ms once timers are nested.

### Q17. Implement a promise concurrency limiter.
```js
async function limit(tasks, n) {
  const results = []; let i = 0;
  const worker = async () => { while (i < tasks.length) { const idx = i++; results[idx] = await tasks[idx](); } };
  await Promise.all(Array.from({ length: n }, worker));
  return results;
}
```

### Q18. Implement a timeout wrapper for a promise.
```js
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("Timeout")), ms))]);
```

---

## More Important Interview Questions

### Q19. What does an async function return if you return a non-promise?
A promise resolved with that value. `async () => 5` returns `Promise<5>`.

### Q20. What happens if you don't `await` a promise inside try/catch?
Its rejection is not caught by that `try/catch`. Use `return await` inside try blocks.

### Q21. What does `.finally()` do?
It runs regardless of success or failure and doesn't receive the value. The original result or error passes through to the next handler.

### Q22. Implement `Promise.race`.
```js
const race = ps => new Promise((res, rej) => ps.forEach(p => Promise.resolve(p).then(res, rej)));
```

### Q23. Implement `Promise.allSettled`.
```js
const allSettled = ps => Promise.all(ps.map(p => Promise.resolve(p)
  .then(value => ({ status: "fulfilled", value }), reason => ({ status: "rejected", reason }))));
```

### Q24. Convert a callback to a promise manually.
```js
const promisify = fn => (...args) => new Promise((res, rej) => fn(...args, (err, data) => err ? rej(err) : res(data)));
```

### Q25. What happens if you throw inside a `.then`?
The promise returned by that `.then` rejects, and the next `.catch` in the chain handles it.

### Q26. Run promises in sequence with `reduce`.
```js
tasks.reduce((p, task) => p.then(task), Promise.resolve());
```

### Q27. What is `setInterval` drift, and how do you fix it?
Intervals don't account for how long the callback takes, so timing drifts. Use a recursive `setTimeout` that calculates the next delay from `Date.now()`.

### Q28. What is a race condition in JS? Give an example.
Two async requests (for example typing in a search box) resolve out of order, and stale data overwrites fresh data. Fix it with AbortController or by ignoring outdated responses.

### Q29. What is `Promise.withResolvers()`?
ES2024. It returns `{ promise, resolve, reject }` so you can settle a promise from outside its executor.

### Q30. Callbacks vs Promises vs async/await?
Callbacks lead to nesting and inversion of control. Promises allow chaining and centralized error handling. async/await reads like synchronous code and uses try/catch, but is built on promises.
