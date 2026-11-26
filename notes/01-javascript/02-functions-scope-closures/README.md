# 02 — Functions, Scope & Closures

## Important Topics
- Function declaration vs expression vs arrow function
- First-class & higher-order functions
- Scope: global, function, block, lexical scope
- Scope chain
- Closures & practical uses (data privacy, memoization, factories)
- IIFE
- Callbacks
- Pure functions, side effects
- Currying & partial application
- Default, rest parameters, `arguments` object
- Recursion

## Core Concepts
- Functions are **first-class values**: you can store, pass, and return them, which enables higher-order functions like `map` and callbacks.
- Scope is **lexical**: where a function is *written* decides which variables it can see, and lookups walk up the **scope chain**.
- A **closure** is a function plus the variables it captured from its outer scope; they stay alive as long as the function does.
- Closures power data privacy, factories, memoization, currying, and `once`/`debounce` helpers.
- Arrow functions have no own `this`, `arguments`, or `prototype`, so they suit callbacks but not methods or constructors.

---

## Interview Questions

### Q1. Function declaration vs function expression?
A declaration is fully hoisted, so you can call it before the line where it is defined. An expression is assigned to a variable and is not usable before that line.
```js
foo(); function foo() {}          // works
bar(); const bar = function () {}; // ReferenceError
```

### Q2. Arrow function vs regular function?
- Arrow functions have no own `this`. They take `this` from the surrounding (lexical) scope.
- No `arguments` object.
- Cannot be used as constructors (no `new`) and have no `prototype`.
- Implicit return for single expressions.

### Q3. What is a closure?
A closure is a function bundled with its lexical environment. An inner function keeps access to the outer function's variables even after the outer function has returned.
```js
function counter() {
  let count = 0;
  return () => ++count;
}
const c = counter(); c(); c(); // 2
```

### Q4. Practical uses of closures?
Data privacy (module pattern), function factories, memoization, debounce/throttle, event handlers that remember state, and `once()` functions.

### Q5. Classic closure-in-loop problem?
```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 0 1 2
```
`let` creates a new binding on every iteration. `var` shares one binding across the whole loop.

### Q6. What is lexical scope?
Variable access is decided by **where code is written**, not by where it is called. Inner functions can see variables of their outer functions.

### Q7. What is the scope chain?
When a variable is looked up, JS checks the current scope, then the outer scopes one by one up to the global scope. If the variable is still not found, it throws a `ReferenceError`.

### Q8. What is an IIFE?
An Immediately Invoked Function Expression: `(function () { ... })();`. It was used to create a private scope before modules existed.

### Q9. What is a higher-order function?
A function that takes a function as an argument or returns a function. Examples: `map`, `filter`, `reduce`, `setTimeout`.

### Q10. What is a pure function?
It always returns the same output for the same input and has no side effects (no mutation, no I/O). Pure functions are easier to test and to cache.

### Q11. What is currying?
Turning `f(a, b, c)` into `f(a)(b)(c)`.
```js
const curry = fn => function curried(...args) {
  return args.length >= fn.length
    ? fn.apply(this, args)
    : (...next) => curried.apply(this, [...args, ...next]);
};
const add = curry((a, b, c) => a + b + c);
add(1)(2)(3); // 6
```

### Q12. Rest parameters vs the `arguments` object?
`...rest` is a real array and works in arrow functions. `arguments` is array-like, is not available in arrow functions, and is considered legacy.

### Q13. What is a callback? What is callback hell?
A callback is a function passed in to be called later. Callback hell is deeply nested callbacks that are hard to read and maintain. Promises and async/await solve it.

### Q14. What is memoization? Implement it.
Caching function results by their input.
```js
const memo = fn => {
  const cache = new Map();
  return arg => cache.has(arg) ? cache.get(arg) : (cache.set(arg, fn(arg)), cache.get(arg));
};
```

### Q15. Implement a `once` function.
```js
const once = fn => { let done = false, r; return (...a) => done ? r : (done = true, r = fn(...a)); };
```

### Q16. What is function composition?
Combining functions so the output of one becomes the input of the next.
```js
const compose = (...fns) => x => fns.reduceRight((v, f) => f(v), x);
const pipe = (...fns) => x => fns.reduce((v, f) => f(v), x);
```

---

## More Important Interview Questions

### Q17. What is partial application?
Fixing some of a function's arguments to get a new function that takes the rest: `const add5 = add.bind(null, 5)`.

### Q18. Currying vs partial application?
Currying always produces a chain of single-argument functions. Partial application fixes any number of arguments in one step.

### Q19. What is a named function expression?
`const f = function fact(n) { return n <= 1 ? 1 : n * fact(n - 1); }`. The name `fact` is visible only inside the function, which helps with recursion and stack traces.

### Q20. What is function shadowing / variable shadowing?
An inner-scope variable with the same name as an outer one hides the outer variable inside that scope.

### Q21. What is the `length` property of a function?
The number of declared parameters, not counting default and rest parameters. `((a, b = 1, ...c) => {}).length` → 1.

### Q22. What is a recursive function? What are the risks?
A function that calls itself. It needs a base case, otherwise it causes a stack overflow. Deep recursion can be rewritten as a loop.

### Q23. Can closures cause memory leaks?
Yes. A closure keeps its outer variables alive for as long as the closure is reachable, for example a large array captured by an event listener that is never removed.

### Q24. Implement a counter with private state using a closure.
```js
function createCounter() {
  let c = 0;
  return { inc: () => ++c, dec: () => --c, get: () => c };
}
```

### Q25. What is the module pattern?
An IIFE plus closures that exposes a public API and keeps the rest private:
```js
const Bank = (() => { let bal = 0; return { deposit: x => bal += x, balance: () => bal }; })();
```

### Q26. Implement infinite currying `sum(1)(2)(3)()`.
```js
const sum = a => b => b === undefined ? a : sum(a + b);
sum(1)(2)(3)(); // 6
```

### Q27. Default parameter scope — what does this log?
```js
let x = 1;
function f(a = x) { let x = 2; return a; }
f(); // 1 — default params have their own scope evaluated before the body
```

### Q28. What is a thunk?
A function that wraps a computation so it runs later: `const thunk = () => expensive()`. Redux-thunk uses the same idea for async actions.
