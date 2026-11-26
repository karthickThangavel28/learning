# 08 — Advanced JavaScript Concepts

## Important Topics
- Execution context & call stack
- Memory management, garbage collection (mark-and-sweep)
- Memory leaks
- V8 engine: JIT, hidden classes, inline caching
- Event emitter / pub-sub pattern
- Design patterns: module, singleton, factory, observer
- Immutability
- Error handling & custom errors
- Tail calls, recursion limits
- Security: XSS, CSRF, prototype pollution

## Core Concepts
- Every function call creates an **execution context** (variables, scope chain, `this`) pushed onto the **call stack**.
- Memory is freed by **mark-and-sweep** garbage collection: anything unreachable from roots is collected. Leaks are references you forgot to drop (listeners, timers, caches, closures).
- V8 compiles hot code with a **JIT**; consistent object shapes (**hidden classes**) and stable types keep it fast.
- Design patterns (module, singleton, factory, observer/pub-sub) are reusable answers to common structure problems.
- Security basics: escape output (XSS), protect state-changing requests (CSRF), and never merge untrusted keys like `__proto__` (prototype pollution).

---

## Interview Questions

### Q1. What is an execution context?
The environment in which code runs. It has a **creation phase** (memory is set up for variables and functions, and `this` is bound) and an **execution phase**. Types: Global, Function, and Eval.

### Q2. What is the call stack?
A LIFO stack that tracks which function is currently running. Too much recursion causes `RangeError: Maximum call stack size exceeded`.

### Q3. How does garbage collection work in JS?
V8 uses **mark-and-sweep** with generational collection. Starting from the roots (global, stack), it marks every reachable object and then frees the unreachable ones. New objects live in a young generation that is collected often (Scavenge). Objects that survive are moved to the old generation.

### Q4. Common causes of memory leaks?
Accidental globals, forgotten timers/intervals, detached DOM nodes, closures holding large objects, event listeners that are never removed, and unbounded caches.

### Q5. How does V8 execute JS?
Parser → AST → **Ignition** (bytecode interpreter) → **TurboFan** (optimizing JIT compiler for hot code). It deoptimizes when type assumptions break.

### Q6. What are hidden classes?
V8 gives objects internal "shapes" for fast property access. Objects created with the same properties in the same order share a shape. Adding properties in different orders slows code down.

### Q7. Implement an EventEmitter.
```js
class Emitter {
  #e = {};
  on(n, f) { (this.#e[n] ??= []).push(f); return () => this.off(n, f); }
  off(n, f) { this.#e[n] = (this.#e[n] || []).filter(x => x !== f); }
  emit(n, ...a) { (this.#e[n] || []).forEach(f => f(...a)); }
  once(n, f) { const w = (...a) => { this.off(n, w); f(...a); }; this.on(n, w); }
}
```

### Q8. What is the Singleton pattern?
A class that has only one instance. In JS an exported module instance is already a singleton.

### Q9. What is the Observer pattern?
A subject keeps a list of observers and notifies them when its state changes. Examples: EventEmitter, RxJS, DOM events.

### Q10. How do you create a custom error?
```js
class ValidationError extends Error {
  constructor(msg, field) { super(msg); this.name = "ValidationError"; this.field = field; }
}
```

### Q11. What is prototype pollution?
An attacker sets keys like `__proto__` through unsafe object merging and changes `Object.prototype` for every object. Prevent it by validating keys, using `Object.create(null)`, using `Map`, or freezing the prototype.

### Q12. What is XSS and how do you prevent it?
Cross-site scripting means injecting malicious scripts into a page. Prevent it by escaping output, using `textContent`, setting a CSP header, sanitizing HTML (DOMPurify), and using HttpOnly cookies.

### Q13. What is immutability and why does it matter?
Not mutating data, and creating new copies instead. It gives predictable state, easy change detection (React), and safer concurrency.

### Q14. What is the difference between deep equality and reference equality?
`===` on objects checks whether they are the same reference. Deep equality compares structure recursively, as lodash's `isEqual` does.

### Q15. What is the Factory pattern?
A function that creates and returns objects without using `new` or classes, often relying on closures for private state.

### Q16. What is a WeakRef / FinalizationRegistry?
`WeakRef` holds a reference that does not stop garbage collection. `FinalizationRegistry` runs a callback after an object has been collected. Use them rarely, mainly for caches.

---

## More Important Interview Questions

### Q17. What is the difference between the stack and the heap?
The stack holds primitives and function frames; it is fast and LIFO. The heap holds objects; it is dynamic and managed by the garbage collector.

### Q18. What is a lexical environment?
A structure that holds the variable bindings of a scope plus a reference to the outer environment. It is what makes closures work.

### Q19. What is the difference between concurrency and parallelism in JS?
JS achieves **concurrency** by interleaving tasks through the event loop. **Parallelism** (things running at the same moment) needs Web Workers or worker_threads.

### Q20. What is a `SharedArrayBuffer` and `Atomics`?
Memory shared between workers. `Atomics` provides race-free operations and wait/notify on that memory.

### Q21. What are tagged template use cases?
Escaping HTML, i18n, styled-components, and SQL query builders (safe parameterization).

### Q22. What is the Strategy pattern?
Swapping algorithms at runtime through an object of functions instead of using if/else chains:
```js
const pay = { card: amt => ..., upi: amt => ... }; pay[method](amount);
```

### Q23. What is the Proxy pattern vs the Decorator pattern?
A proxy controls **access** to an object (lazy loading, validation). A decorator **adds behavior** while keeping the same interface, for example wrapping a function with logging.

### Q24. What is dependency injection?
Passing dependencies in from outside instead of creating them inside. It makes code testable and loosely coupled.

### Q25. What is tree shaking?
Bundlers remove unused exports by analyzing static ESM imports. CommonJS and side effects get in the way of it.

### Q26. What is a polyfill vs a transpiler?
A polyfill adds a missing API at runtime (`Array.prototype.flat`). A transpiler (Babel, TypeScript) rewrites new **syntax** into older syntax.

### Q27. What is the Content Security Policy (CSP)?
An HTTP header that controls which script, style, and image sources may load. It is a strong defense against XSS.

### Q28. What are JavaScript realms?
Separate global environments (iframes, workers). Each has its own `Array`, so `instanceof Array` fails across realms, while `Array.isArray` still works.
