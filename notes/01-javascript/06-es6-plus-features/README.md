# 06 — ES6+ Modern Features

## Important Topics
- let/const, arrow functions, template literals
- Destructuring, spread/rest
- Default parameters
- Modules: `import`/`export` (ESM)
- Iterators & generators, `for...of`
- Symbol, Map/Set
- Proxy & Reflect
- Tagged templates
- Newer features: optional chaining, nullish coalescing, `Array.prototype.at`, `Object.groupBy`, top-level await, `structuredClone`

## Core Concepts
- ES6 (2015) modernized JS: block scoping, arrow functions, classes, modules, promises, destructuring, and template literals. New features arrive every year (ES2016+).
- **ES modules** are static (`import`/`export` resolved before running), which enables tree-shaking and top-level `await`.
- **Iterators** (`[Symbol.iterator]`) power `for...of`, spread, and destructuring; **generators** make iterators easy and can pause with `yield`.
- `Proxy` intercepts operations on an object (get, set, has…); `Reflect` provides the default behavior to forward to.
- Recent additions worth knowing: `?.`, `??`, `.at()`, `Object.groupBy`, `structuredClone`, `Array.prototype.toSorted`, Set methods.

---

## Interview Questions

### Q1. What is destructuring?
Pulling values out of arrays or objects into variables.
```js
const { name, age = 18, ...rest } = user;
const [first, , third] = arr;
[a, b] = [b, a]; // swap
```

### Q2. Spread vs rest?
They use the same `...` syntax. **Spread** expands values (`[...arr]`, `{...obj}`, `fn(...args)`). **Rest** collects values (`function f(...args)`, `const {a, ...others} = obj`).

### Q3. What are template literals?
Backtick strings that support interpolation (`${expr}`) and multiple lines. **Tagged templates** let a function process the string: `` tag`Hello ${name}` ``.

### Q4. Named vs default export?
```js
export const a = 1;          // named → import { a } from './m.js'
export default function(){}  // default → import anything from './m.js'
```
A module can have only one default export but many named exports.

### Q5. ES Modules vs CommonJS?
| ESM | CommonJS |
|---|---|
| `import/export` | `require/module.exports` |
| Static, analyzed at compile time (enables tree-shaking) | Dynamic, evaluated at runtime |
| Async loading, live bindings | Sync loading, copies of values |
| Top-level await | Not supported |

### Q6. What are iterators?
Objects with a `next()` method that returns `{ value, done }`. An object is iterable if it implements `[Symbol.iterator]`.

### Q7. What are generators?
Functions declared with `function*` that can pause with `yield` and resume later. Calling one returns an iterator.
```js
function* ids() { let i = 0; while (true) yield i++; }
const g = ids(); g.next().value; // 0
```

### Q8. `for...in` vs `for...of`?
`for...in` loops over enumerable **keys**, including inherited ones. `for...of` loops over the **values** of an iterable (arrays, strings, Maps, Sets).

### Q9. What is a Proxy?
It wraps an object so you can intercept operations like get, set, and delete. It is used for validation, reactivity (Vue 3), and logging.
```js
const p = new Proxy(obj, { get: (t, k) => k in t ? t[k] : "N/A" });
```

### Q10. What is Reflect?
A built-in object with methods (`Reflect.get`, `set`, `ownKeys`, `has`) that mirror the Proxy traps. It is usually used inside Proxy handlers.

### Q11. What is top-level await?
Using `await` at the top level of an ES module, outside any async function.

### Q12. What are dynamic imports?
`import('./module.js')` returns a promise. It is used for code-splitting and lazy loading.

### Q13. What does `Object.groupBy` do?
`Object.groupBy(items, item => item.type)` groups the items into an object keyed by whatever the callback returns (ES2024).

### Q14. What is `Array.prototype.at()`?
Index access that accepts negative numbers: `arr.at(-1)` returns the last element.

### Q15. What are default parameters?
`function f(a, b = 2) {}`. The default applies only when the argument is `undefined`, not when it is `null`.

---

## More Important Interview Questions

### Q16. How do you destructure nested objects with renaming?
```js
const { address: { city: userCity = "NA" } } = user;
```

### Q17. How do you destructure function parameters?
`function f({ name, age = 0 } = {}) {}`. The `= {}` default stops it from crashing when called with no arguments.

### Q18. What are computed property names?
``const obj = { [key]: value, [`get${Name}`]() {} }``.

### Q19. What is shorthand property / method syntax?
`{ name, age, greet() {} }` instead of `{ name: name, greet: function () {} }`.

### Q20. How do you make an object iterable?
```js
const range = { from: 1, to: 3, *[Symbol.iterator]() { for (let i = this.from; i <= this.to; i++) yield i; } };
[...range]; // [1,2,3]
```

### Q21. What is `yield*`?
It delegates to another generator or iterable.

### Q22. What are async generators?
`async function*` combined with `for await...of`. They are useful for paginated APIs and streams.

### Q23. What are the new string methods?
`includes`, `startsWith`, `endsWith`, `padStart`, `padEnd`, `repeat`, `trimStart/trimEnd`, `replaceAll`, `at`.

### Q24. What are `Array.prototype.findLast` / `findLastIndex`?
They search from the end of the array (ES2023).

### Q25. What is the numeric separator?
`1_000_000` makes large numbers easier to read.

### Q26. What are class static blocks?
`class A { static { /* one-time static init */ } }`.

### Q27. What is the `#x in obj` check?
An ergonomic brand check: it tests whether an object has the private field `#x` (ES2022).
