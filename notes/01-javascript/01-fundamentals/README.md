# 01 — JavaScript Fundamentals

## Important Topics
- Data types: primitives (`string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`) vs reference (`object`, `array`, `function`)
- `var` vs `let` vs `const`
- Hoisting & Temporal Dead Zone (TDZ)
- Type coercion (implicit vs explicit), truthy / falsy values
- `==` vs `===`, `Object.is`
- `typeof`, `instanceof`
- `null` vs `undefined` vs undeclared
- `NaN`, `Infinity`, floating point precision
- Operators: `??`, `?.`, `||`, `&&`, spread, logical assignment (`||=`, `&&=`, `??=`)
- Strict mode

## Core Concepts
- JavaScript has **7 primitive types** (copied by value) and **objects** (copied by reference). Arrays and functions are objects.
- `let`/`const` are **block-scoped** and sit in the **TDZ** until their declaration runs; `var` is function-scoped and hoisted as `undefined`.
- `==` converts types before comparing; `===` doesn't. Prefer `===`, and know the 8 falsy values (`false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`).
- Numbers are 64-bit floats, so `0.1 + 0.2 !== 0.3`; use `BigInt` for big integers and `Number.EPSILON` or integer cents for money.
- `??` only falls back on `null`/`undefined`, while `||` falls back on any falsy value.

---

## Interview Questions

### Q1. What are the data types in JavaScript?
There are 7 primitives: `string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`. Everything else is an `object` (including arrays, functions, dates, maps).

### Q2. Difference between `var`, `let`, and `const`?
| | var | let | const |
|---|---|---|---|
| Scope | Function | Block | Block |
| Hoisted | Yes (initialized `undefined`) | Yes (TDZ) | Yes (TDZ) |
| Redeclare | Yes | No | No |
| Reassign | Yes | Yes | No |

### Q3. What is hoisting?
JS moves declarations to the top of their scope during the compile phase. `var` is initialized as `undefined`. Function declarations are hoisted completely. `let` and `const` are hoisted but not initialized, so they sit in the TDZ.
```js
console.log(a); // undefined
var a = 5;
console.log(b); // ReferenceError
let b = 5;
```

### Q4. What is the Temporal Dead Zone (TDZ)?
The time between entering a scope and the line where a `let`/`const` variable is declared. Accessing the variable in that window throws a `ReferenceError`.

### Q5. Difference between `==` and `===`?
`==` compares after type coercion. `===` compares value **and** type with no coercion.
```js
0 == "0"   // true
0 === "0"  // false
null == undefined  // true
null === undefined // false
```

### Q6. What are falsy values?
`false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`. Every other value is truthy, including `[]`, `{}`, and `"0"`.

### Q7. Difference between `null` and `undefined`?
- `undefined`: the variable was declared but never assigned a value (the JS default).
- `null`: the developer set "no value" on purpose.
- `typeof null === "object"` (a historical bug); `typeof undefined === "undefined"`.

### Q8. What is type coercion?
Automatic conversion of a value from one type to another.
```js
"5" + 1   // "51"  (number → string)
"5" - 1   // 4     (string → number)
true + 1  // 2
[] + {}   // "[object Object]"
```

### Q9. What is `NaN`? How do you check for it?
"Not a Number", yet `typeof NaN === "number"`. `NaN !== NaN`. Check with `Number.isNaN(x)`. Avoid the global `isNaN`, which coerces its argument first.

### Q10. Why is `0.1 + 0.2 !== 0.3`?
Numbers are IEEE-754 binary floating point, and 0.1 cannot be represented exactly. Compare with a tolerance: `Math.abs(a - b) < Number.EPSILON`.

### Q11. Difference between `??` and `||`?
`||` falls back on any **falsy** value. `??` falls back only on `null` or `undefined`.
```js
0 || 10  // 10
0 ?? 10  // 0
```

### Q12. What is optional chaining `?.`?
It reads nested properties safely and returns `undefined` instead of throwing when a link in the chain is `null`/`undefined`: `user?.address?.city`, `fn?.()`, `arr?.[0]`.

### Q13. What is strict mode?
`"use strict"` turns on stricter parsing and error handling. Undeclared variables throw, `this` in plain functions is `undefined`, duplicate parameter names are not allowed, and so on. ES modules and classes are strict by default.

### Q14. Difference between `typeof` and `instanceof`?
`typeof` returns a string naming a primitive type. `instanceof` checks whether the prototype chain contains `Constructor.prototype`.
```js
typeof [] // "object"
[] instanceof Array // true
Array.isArray([]) // true (best way to check for an array)
```

### Q15. Primitive vs reference types — how are they copied?
Primitives are copied **by value**. Objects are copied **by reference**, so both variables point to the same object in memory.
```js
let a = { x: 1 }; let b = a; b.x = 2; console.log(a.x); // 2
```

### Q16. What is `Symbol`?
A unique, immutable primitive that is mostly used as an object key that won't clash with other keys. `Symbol('id') !== Symbol('id')`. Well-known symbols include `Symbol.iterator`.

### Q17. What is `BigInt`?
A type for integers larger than `Number.MAX_SAFE_INTEGER` (2^53 − 1). Write it as `123n` or `BigInt(123)`. You cannot mix it with `number` in arithmetic.

### Q18. What is `Object.is()`?
Like `===`, except `Object.is(NaN, NaN)` is `true` and `Object.is(0, -0)` is `false`.

---

## More Important Interview Questions

### Q19. What is the difference between an undeclared and an undefined variable?
An undeclared variable was never declared, and accessing it throws a `ReferenceError`. An undefined variable was declared but has no value assigned.

### Q20. What does `typeof function(){}` return?
`"function"`. Functions are callable objects, but `typeof` reports them separately.

### Q21. What is the output of `[] + []`, `[] + {}`, `{} + []`?
`""`, `"[object Object]"`, and in the console `0`, because there the leading `{}` is parsed as an empty block and `+[]` evaluates to `0`.

### Q22. Explicit type conversion methods?
`String(x)`, `Number(x)`, `Boolean(x)`, `parseInt(str, 10)`, `parseFloat`, unary `+x`, `!!x`.

### Q23. `parseInt` vs `Number`?
`parseInt("12px")` → 12 (it parses until the first invalid character). `Number("12px")` → `NaN` (the whole string must be valid). Always pass a radix to `parseInt`.

### Q24. What is short-circuit evaluation?
`a && b` returns `a` if `a` is falsy, otherwise `b`. `a || b` returns `a` if `a` is truthy, otherwise `b`. The right side is not evaluated when it isn't needed.

### Q25. What are logical assignment operators?
`a ||= b` (assign if `a` is falsy), `a &&= b` (assign if `a` is truthy), `a ??= b` (assign if `a` is null or undefined).

### Q26. Can you change a `const` object?
Yes, you can change its properties. `const` only stops the variable from being reassigned. Use `Object.freeze` to make the object itself immutable.

### Q27. What is `Number.MAX_SAFE_INTEGER`?
2^53 − 1 (9007199254740991). Above it, integers lose precision. Use `BigInt` instead.

### Q28. Difference between `++i` and `i++`?
`++i` increments and then returns the new value. `i++` returns the old value and then increments.

### Q29. What is the comma operator?
It evaluates each operand from left to right and returns the last one: `(1, 2, 3)` → `3`.

### Q30. What is `void 0`?
It always evaluates to `undefined`. It was used in older code as a safe way to get `undefined`.
