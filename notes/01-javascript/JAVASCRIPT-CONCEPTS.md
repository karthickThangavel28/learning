# JavaScript — Overall Concepts (Cheat Sheet)

A one-page map of JavaScript's main ideas. Read this first, then work through the topic folders for the 255 interview questions.

---

## 1. The Mental Model
- JS is **single-threaded**, **dynamically typed**, and **garbage-collected**.
- Code runs inside an **execution context** (variables, scope chain, `this`) on the **call stack**.
- Async work is handed off to the host (browser or Node); its callbacks come back through **queues** processed by the **event loop**.
- **Primitives** are copied by value; **objects** (including arrays and functions) are shared by reference.

## 2. Types & Coercion
| Primitive | Example | `typeof` |
|---|---|---|
| string | `"hi"` | `"string"` |
| number | `42`, `NaN`, `Infinity` | `"number"` |
| bigint | `10n` | `"bigint"` |
| boolean | `true` | `"boolean"` |
| undefined | `undefined` | `"undefined"` |
| null | `null` | `"object"` (historical bug) |
| symbol | `Symbol("id")` | `"symbol"` |

- **8 falsy values:** `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. Everything else is truthy, including `[]` and `{}`.
- `===` compares without conversion; `==` coerces first (`"1" == 1` is `true`). Use `===` except for `x == null`.
- `+` concatenates if either side is a string; other math operators convert to numbers (`"5" - 2 === 3`).
- `0.1 + 0.2 !== 0.3`: compare with `Number.EPSILON`, or store money as integer cents.
- `??` falls back only on `null`/`undefined`; `||` falls back on any falsy value. `?.` stops at `null`/`undefined`.

## 3. Variables, Scope & Hoisting
| | `var` | `let` | `const` |
|---|---|---|---|
| Scope | function | block | block |
| Hoisted | yes, as `undefined` | yes, but in the **TDZ** | yes, but in the **TDZ** |
| Re-declare | ✅ | ❌ | ❌ |
| Re-assign | ✅ | ✅ | ❌ (the object can still be mutated) |

- Function **declarations** are hoisted with their body; function **expressions** and arrow functions are not.
- Scope is **lexical**: where code is *written* decides what it can see.

## 4. Functions & Closures
```js
function counter() {
  let count = 0;                       // captured by the closure
  return { inc: () => ++count, get: () => count };
}
const c = counter(); c.inc(); c.get(); // 1
```
- Functions are **first-class values**: you can store, pass, and return them.
- A **closure** is a function plus the variables it captured; they live as long as the function does.
- Uses: data privacy, factories, memoization, currying, `once`, `debounce`, `throttle`.
- Classic trap: `var` in a loop shares one binding; `let` creates a new binding per iteration.

## 5. `this` Binding Rules (in priority order)
| Call style | `this` is |
|---|---|
| `new Fn()` | the new object |
| `fn.call(obj)` / `apply` / `bind` | `obj` |
| `obj.fn()` | `obj` |
| `fn()` | `undefined` (strict mode) or the global object |
| Arrow function | `this` from the enclosing scope (can't be changed) |

Losing `this`: `const f = obj.method; f()` makes a plain call. Fix it with `bind` or an arrow function.

## 6. Prototypes & Classes
```
instance ──[[Prototype]]──▶ Class.prototype ──▶ Object.prototype ──▶ null
```
- Property lookups walk the **prototype chain**. `Object.getPrototypeOf(x)` is the real link; `Fn.prototype` is what `new Fn()` links to.
- `class` is syntax sugar over constructors and prototypes, adding `extends`, `super`, `static`, and `#private` fields.
- `Object.create(proto)` makes an object with a chosen prototype. Prefer composition over deep inheritance.

## 7. Objects & Arrays
- Spread and `Object.assign` make **shallow** copies; `structuredClone` makes deep copies of plain data.
- **Mutating:** `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`.
  **Copying versions:** `toSorted`, `toReversed`, `toSpliced`, `with`.
- Transform: `map`, `filter`, `reduce`, `flatMap`. Stop early: `find`, `findIndex`, `some`, `every`.
- `Map` keeps insertion order and accepts any key; `Set` holds unique values; `WeakMap`/`WeakSet` don't block garbage collection.
- `Object.freeze` is shallow. Use `Object.entries`/`fromEntries` to transform objects.

## 8. Event Loop
```
call stack empty?
   ↓
run ALL microtasks   (promise .then/catch/finally, queueMicrotask, await continuations)
   ↓
(browser) render if needed
   ↓
run ONE macrotask    (setTimeout, setInterval, I/O, UI events, MessageChannel)
   ↓
repeat
```
```js
console.log(1); setTimeout(() => console.log(2)); Promise.resolve().then(() => console.log(3)); console.log(4);
// 1 4 3 2
```

## 9. Promises & async/await
| Combinator | Resolves when | Rejects when |
|---|---|---|
| `Promise.all` | all fulfill | any rejects (fail fast) |
| `Promise.allSettled` | all settle | never |
| `Promise.race` | the first one settles | the first one settles with an error |
| `Promise.any` | the first one fulfills | all reject (`AggregateError`) |

- A promise goes **pending → fulfilled or rejected** and settles only once.
- `await` in a loop runs the steps one after another; use `Promise.all` for independent work.
- Always handle rejections (`try/catch` or `.catch`). Cancel with `AbortController`.

## 10. ES6+ Toolkit
- Destructuring with defaults, rest/spread, template literals, default parameters.
- **Modules:** `import`/`export` are static, which enables tree-shaking and top-level `await`.
- **Iterators and generators:** `[Symbol.iterator]`, `function*`, `yield`, `for...of`, `for await...of`.
- `Proxy` + `Reflect` for intercepting operations; `Symbol` for unique keys.
- Recent: `.at()`, `Object.groupBy`, `Array.fromAsync`, Set methods (`union`, `intersection`), `Promise.withResolvers`.

## 11. DOM & Browser
- Events go **capture → target → bubble**. Use **event delegation** for many children. `preventDefault` stops the default action; `stopPropagation` stops the event from travelling further.
- Rendering pipeline: DOM + CSSOM → render tree → **layout** → **paint** → **composite**. Don't interleave DOM reads and writes (layout thrashing).
- Storage: cookies (sent to the server, ~4 KB), `localStorage` (persistent), `sessionStorage` (per tab), IndexedDB (large/structured).
- Same-origin policy + **CORS**. Use `requestAnimationFrame` for animation and `IntersectionObserver` for lazy loading.

## 12. Engine Internals & Memory
- V8: parser → Ignition (bytecode) → TurboFan (optimized machine code). Keep object shapes and types stable.
- **Mark-and-sweep** GC frees anything unreachable. Leaks usually come from forgotten listeners, timers, global caches, and detached DOM nodes.

## 13. Must-Know Coding Utilities
| Utility | Key idea |
|---|---|
| `debounce` | reset a timer on each call; run after a quiet period |
| `throttle` | run at most once per interval |
| `memoize` | cache results by arguments (`Map`) |
| `curry` | collect arguments until `fn.length` are reached |
| `deepClone` | recurse and track seen objects in a `WeakMap` to handle cycles |
| `flatten` | recurse or use `reduce`; or `arr.flat(Infinity)` |
| Polyfills | `bind`, `call`, `map`, `reduce`, `Promise.all` — handle `this` and edge cases |

## 14. Common Pitfalls
- `typeof null === "object"`; `NaN !== NaN` (use `Number.isNaN`).
- `[1, 10, 2].sort()` sorts as strings → `[1, 10, 2]`. Pass `(a, b) => a - b`.
- `forEach` ignores `await`, and you can't `break` out of it.
- Mutating state or props that are shared by reference.
- Merging untrusted JSON keys like `__proto__` (prototype pollution).
