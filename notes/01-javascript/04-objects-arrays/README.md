# 04 — Objects & Arrays

## Important Topics
- Object creation patterns, property descriptors
- Shallow vs deep copy (`structuredClone`)
- `Object.freeze`, `seal`, `preventExtensions`
- `Object.keys/values/entries/fromEntries`
- Array methods: `map`, `filter`, `reduce`, `find`, `some`, `every`, `flat`, `flatMap`
- Mutating vs non-mutating methods (`toSorted`, `toReversed`, `with`)
- `Map`, `Set`, `WeakMap`, `WeakSet`
- Iterating objects/arrays
- Destructuring

## Core Concepts
- Objects and arrays are **references**: assigning or passing them shares the same value, so mutations are visible everywhere.
- Spread and `Object.assign` make **shallow** copies; use `structuredClone` for deep copies of plain data.
- Know which array methods **mutate** (`push`, `splice`, `sort`, `reverse`) and their non-mutating versions (`toSorted`, `toSpliced`, `toReversed`, `with`).
- `map`/`filter`/`reduce` transform data declaratively; `find`/`some`/`every` stop early.
- Use `Map`/`Set` for keyed collections and uniqueness; `WeakMap`/`WeakSet` hold keys weakly so they don't block garbage collection.

---

## Interview Questions

### Q1. Shallow copy vs deep copy?
A shallow copy duplicates only the top level, so nested objects are still shared. A deep copy duplicates everything.
```js
const shallow = { ...obj };              // or Object.assign({}, obj)
const deep = structuredClone(obj);       // modern
JSON.parse(JSON.stringify(obj));         // loses functions, Dates, undefined
```

### Q2. Implement a deep clone.
```js
function deepClone(v, seen = new WeakMap()) {
  if (v === null || typeof v !== "object") return v;
  if (seen.has(v)) return seen.get(v);
  const out = Array.isArray(v) ? [] : {};
  seen.set(v, out);
  for (const k of Reflect.ownKeys(v)) out[k] = deepClone(v[k], seen);
  return out;
}
```

### Q3. `Object.freeze` vs `Object.seal`?
- `freeze`: no adding, deleting, or changing properties. It is shallow.
- `seal`: no adding or deleting, but existing properties can still change.
- `preventExtensions`: no adding only.

### Q4. `map` vs `forEach`?
`map` returns a new array of transformed values. `forEach` returns `undefined` and is only for side effects. Neither one can be stopped early with `break`.

### Q5. Explain `reduce` with an example.
```js
[1, 2, 3].reduce((acc, n) => acc + n, 0); // 6
// group by
users.reduce((acc, u) => ((acc[u.role] ??= []).push(u), acc), {});
```

### Q6. Write a polyfill for `map`.
```js
Array.prototype.myMap = function (cb, thisArg) {
  const out = [];
  for (let i = 0; i < this.length; i++) if (i in this) out[i] = cb.call(thisArg, this[i], i, this);
  return out;
};
```

### Q7. Write a polyfill for `reduce`.
```js
Array.prototype.myReduce = function (cb, init) {
  let i = 0, acc = init;
  if (arguments.length < 2) { acc = this[0]; i = 1; }
  for (; i < this.length; i++) acc = cb(acc, this[i], i, this);
  return acc;
};
```

### Q8. Which array methods mutate the original array?
`push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`, `fill`, `copyWithin`. Non-mutating alternatives: `toSorted`, `toReversed`, `toSpliced`, `with`.

### Q9. `slice` vs `splice`?
`slice(start, end)` returns a copy and does not mutate. `splice(start, deleteCount, ...items)` mutates the array and returns the removed items.

### Q10. Map vs Object?
A Map accepts keys of any type, keeps insertion order, has a `.size`, is directly iterable, and performs better with frequent add/remove. Object keys can only be strings or symbols.

### Q11. Set — uses?
Stores unique values. Remove duplicates: `[...new Set(arr)]`.

### Q12. WeakMap vs Map?
WeakMap keys must be objects and are **weakly held**, so they can be garbage-collected. A WeakMap is not iterable. Use it to attach private data or a cache to an object without causing leaks.

### Q13. How do you flatten a nested array?
```js
arr.flat(Infinity);
const flatten = a => a.reduce((acc, x) => acc.concat(Array.isArray(x) ? flatten(x) : x), []);
```

### Q14. How do you check if an object is empty?
`Object.keys(obj).length === 0`. Use `Reflect.ownKeys` if you also need to count symbol and non-enumerable keys.

### Q15. Property descriptors?
`Object.defineProperty(obj, 'x', { value, writable, enumerable, configurable, get, set })`. They control how a property behaves.

### Q16. Ways to iterate an object?
`for...in` (also includes inherited enumerable keys), `Object.keys/values/entries` with `for...of`, `Reflect.ownKeys`.

---

## More Important Interview Questions

### Q17. `find` vs `filter`?
`find` returns the **first** matching element (or `undefined`). `filter` returns a **new array** of all matches.

### Q18. `some` vs `every`?
`some` returns true if at least one element passes. `every` returns true only if all elements pass. Both stop early.

### Q19. Why does `[10, 1, 2].sort()` return `[1, 10, 2]`?
By default `sort` converts elements to strings and compares them as strings. Use `arr.sort((a, b) => a - b)` for numbers.

### Q20. `indexOf` vs `includes`?
`includes` returns a boolean and can find `NaN`. `indexOf` returns a position and cannot find `NaN`.

### Q21. How do you remove falsy values from an array?
`arr.filter(Boolean)`.

### Q22. How do you merge two objects (deep merge)?
A shallow merge is `{...a, ...b}`. A deep merge needs recursion:
```js
const merge = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) ? merge(a[k] ?? {}, b[k]) : b[k]; return a; };
```

### Q23. How do you sort an array of objects by a key?
`users.sort((a, b) => a.age - b.age)`. For strings use `a.name.localeCompare(b.name)`.

### Q24. `Array.from` vs `Array.of`?
`Array.from(iterable, mapFn)` converts iterables or array-like objects. `Array.of(7)` → `[7]`, whereas `Array(7)` creates 7 empty slots.

### Q25. What are sparse arrays?
Arrays with holes (`[1, , 3]`). `forEach` and `map` skip the holes; `for...of` treats them as `undefined`.

### Q26. Implement a `filter` polyfill.
```js
Array.prototype.myFilter = function (cb) { const r = []; for (let i = 0; i < this.length; i++) if (cb(this[i], i, this)) r.push(this[i]); return r; };
```

### Q27. How do you convert an object to a Map and back?
`new Map(Object.entries(obj))` and `Object.fromEntries(map)`.

### Q28. What does `structuredClone` not support?
Functions, DOM nodes, class prototypes (instances become plain objects), and symbols as keys. It does support Date, Map, Set, RegExp, and circular references.
