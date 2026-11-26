# 03 — `this`, Prototypes & OOP

## Important Topics
- The `this` keyword in different contexts
- `call`, `apply`, `bind`
- Prototype & prototype chain, `__proto__` vs `prototype`
- Constructor functions & the `new` keyword
- ES6 classes, `extends`, `super`, static, private fields (`#`)
- Inheritance (prototypal vs classical)
- `Object.create`
- Getters / setters
- Four pillars of OOP: encapsulation, abstraction, inheritance, polymorphism

## Core Concepts
- `this` is decided by **how a function is called**: `new` → new object, `call/apply/bind` → given object, `obj.fn()` → `obj`, plain call → `undefined` (strict) or global.
- Every object has a hidden `[[Prototype]]` link; property lookups walk this **prototype chain** until `null`.
- `prototype` is a property of constructor functions; `__proto__` (or `Object.getPrototypeOf`) is an object's actual link.
- ES6 `class` is syntax sugar over constructor functions and prototypes, adding `extends`, `super`, static members, and `#private` fields.
- Favor composition and small objects; inheritance in JS is delegation, not copying.

---

## Interview Questions

### Q1. How is `this` determined?
1. `new` binding → the newly created object
2. Explicit binding (`call`/`apply`/`bind`) → the object you pass
3. Implicit binding (`obj.method()`) → `obj`
4. Default → `undefined` in strict mode, otherwise `globalThis`
5. Arrow functions → lexical `this` (from the enclosing scope)

### Q2. Difference between `call`, `apply`, `bind`?
- `call(thisArg, a, b)` calls the function immediately with individual arguments.
- `apply(thisArg, [a, b])` calls it immediately with an array of arguments.
- `bind(thisArg, a)` returns a **new function** with `this` fixed permanently.

### Q3. Write a polyfill for `bind`.
```js
Function.prototype.myBind = function (ctx, ...args) {
  const fn = this;
  return function (...rest) { return fn.apply(ctx, [...args, ...rest]); };
};
```

### Q4. What is the prototype chain?
Every object has an internal `[[Prototype]]` link. When a property is missing on the object, JS walks up the chain until it reaches `null`.
`arr → Array.prototype → Object.prototype → null`

### Q5. `__proto__` vs `prototype`?
- `prototype` is a property of **constructor functions**. It becomes the prototype of instances created with `new`.
- `__proto__` (or `Object.getPrototypeOf`) is the actual prototype link of an **object**.
`new Foo().__proto__ === Foo.prototype` → `true`

### Q6. What does the `new` keyword do?
1. Creates an empty object.
2. Links its prototype to `Constructor.prototype`.
3. Calls the constructor with `this` set to that object.
4. Returns the object, unless the constructor explicitly returns a different object.

### Q7. Implement `new` manually.
```js
function myNew(Ctor, ...args) {
  const obj = Object.create(Ctor.prototype);
  const res = Ctor.apply(obj, args);
  return res instanceof Object ? res : obj;
}
```

### Q8. Are ES6 classes real classes?
No. They are mostly **syntactic sugar** over prototypes. They do add strict mode, a TDZ (classes are not usable before declaration), non-enumerable methods, and a requirement to be called with `new`.

### Q9. How does inheritance work with classes?
```js
class Animal { constructor(n) { this.name = n; } speak() { return `${this.name} sound`; } }
class Dog extends Animal { speak() { return super.speak() + " woof"; } }
```
A subclass must call `super()` before using `this` in its constructor.

### Q10. What are private fields?
Fields prefixed with `#` can only be accessed inside the class body. Example: `class A { #secret = 1; get() { return this.#secret; } }`.

### Q11. What are static methods?
Methods that belong to the class itself, not to instances: `Math.max`, `Array.from`. Declare them with `static`.

### Q12. What is `Object.create()`?
It creates a new object with the given prototype. `Object.create(null)` gives an object with no prototype at all, which is handy for dictionaries.

### Q13. What is `this` inside `setTimeout` in an object method?
In a regular callback, `this` is lost (it becomes global or `undefined`). Fix it with an arrow function, `bind`, or by saving `const self = this`.

### Q14. What is polymorphism in JS?
The same method name behaving differently depending on the object. In JS this is usually done by overriding methods in subclasses.

### Q15. What is encapsulation in JS?
Hiding internal state using closures, `#private` fields, or modules, and exposing only a public API.

### Q16. Prototypal vs classical inheritance?
In classical inheritance, classes inherit from classes (blueprints). In prototypal inheritance, objects inherit directly from other objects. JS is prototypal.

---

## More Important Interview Questions

### Q17. What is `this` in an event listener?
In a regular function, `this` is the element the listener is attached to (`e.currentTarget`). In an arrow function, `this` is lexical.

### Q18. What is `this` at the top level in a browser, Node CJS, and ESM?
Browser script: `window`. Node CommonJS: `module.exports` (`{}`). ES modules: `undefined`.

### Q19. Can you rebind a bound function?
No. `fn.bind(a).bind(b)` keeps `this` as `a`. Only `new` can override a bound `this`.

### Q20. What is method borrowing?
Using another object's method with `call` or `apply`: `Array.prototype.slice.call(arguments)`.

### Q21. Write a polyfill for `call`.
```js
Function.prototype.myCall = function (ctx = globalThis, ...args) {
  const key = Symbol(); ctx[key] = this;
  const r = ctx[key](...args); delete ctx[key]; return r;
};
```

### Q22. How do you add a method to all arrays? Is it a good idea?
`Array.prototype.last = function () { return this.at(-1); }`. It is generally bad practice (it can collide with future built-ins), but polyfills do exactly this.

### Q23. What is `hasOwnProperty` vs `in`?
`in` also checks the prototype chain. `obj.hasOwnProperty(k)` (or the modern `Object.hasOwn(obj, k)`) checks only the object's own properties.

### Q24. How do getters and setters work?
```js
class User { #n; get name() { return this.#n; } set name(v) { if (!v) throw Error("empty"); this.#n = v; } }
```

### Q25. What is `instanceof` checking internally? Implement it.
```js
function myInstanceOf(obj, Ctor) {
  let p = Object.getPrototypeOf(obj);
  while (p) { if (p === Ctor.prototype) return true; p = Object.getPrototypeOf(p); }
  return false;
}
```

### Q26. What is a mixin?
A way to copy methods from several sources into a class, because JS has no multiple inheritance: `Object.assign(Class.prototype, sayMixin, eatMixin)`.

### Q27. What is `new.target`?
Inside a function or constructor, it refers to the constructor that was called with `new`, or `undefined` without `new`. It can be used to build abstract classes.

### Q28. Composition vs inheritance?
Inheritance is an "is-a" relationship and leads to tight coupling and deep hierarchies. Composition is a "has-a" relationship that combines small behaviors, which is more flexible. Prefer composition.
