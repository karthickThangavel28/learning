# 09 — Output-Based & Coding Questions

## Important Topics
- Predicting output (hoisting, closures, event loop, `this`)
- Common coding problems asked in JS interviews
- Polyfills

## Core Concepts
- Output questions test the same few rules: **hoisting/TDZ**, **closures in loops**, **`this` binding**, **event loop order** (sync → microtasks → macrotasks), and **type coercion**.
- Before answering, trace the code line by line and write down the call stack and queues.
- Coding questions focus on utilities you use every day: debounce, throttle, deep clone, flatten, memoize, curry, and promise helpers.
- Polyfills show you understand the spec: handle edge cases such as `this`, missing arguments, sparse arrays, and rejected promises.

---

## Output Questions

### Q1.
```js
console.log(typeof typeof 1);
```
**Output:** `"string"`

### Q2.
```js
console.log([] == ![]);
```
**Output:** `true`. `![]` is `false`, which coerces to `0`, and `[]` also coerces to `""` and then `0`.

### Q3.
```js
var x = 1;
function f() { console.log(x); var x = 2; }
f();
```
**Output:** `undefined`. The local `x` is hoisted and shadows the global one.

### Q4.
```js
const obj = { name: "A", greet: () => console.log(this.name) };
obj.greet();
```
**Output:** `undefined`. An arrow function has no own `this`.

### Q5.
```js
console.log("start");
setTimeout(() => console.log("timeout"), 0);
Promise.resolve().then(() => console.log("p1")).then(() => console.log("p2"));
(async () => { console.log("async"); await null; console.log("after await"); })();
console.log("end");
```
**Output:** `start, async, end, p1, after await, p2, timeout`

### Q6.
```js
console.log(1 + "2" + 3, 1 + 2 + "3");
```
**Output:** `"123" "33"`

### Q7.
```js
let a = [1, 2, 3];
a[10] = 5;
console.log(a.length);
```
**Output:** `11`

---

## Coding Questions

### Q8. Reverse a string.
```js
const rev = s => [...s].reverse().join("");
```

### Q9. Check for a palindrome.
```js
const isPal = s => { s = s.toLowerCase().replace(/[^a-z0-9]/g, ""); return s === [...s].reverse().join(""); };
```

### Q10. Find duplicates in an array.
```js
const dups = arr => [...new Set(arr.filter((x, i) => arr.indexOf(x) !== i))];
```

### Q11. Count character frequency.
```js
const freq = s => [...s].reduce((m, c) => (m[c] = (m[c] || 0) + 1, m), {});
```

### Q12. Check if two strings are anagrams.
```js
const isAnagram = (a, b) => [...a].sort().join("") === [...b].sort().join("");
```

### Q13. Chunk an array.
```js
const chunk = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));
```

### Q14. Find the second largest number.
```js
const second = arr => { let a = -Infinity, b = -Infinity; for (const x of arr) { if (x > a) [a, b] = [x, a]; else if (x > b && x < a) b = x; } return b; };
```

### Q15. Flatten a nested object.
```js
function flattenObj(o, prefix = "", res = {}) {
  for (const [k, v] of Object.entries(o)) {
    const key = prefix ? `${prefix}.${k}` : k;
    v && typeof v === "object" && !Array.isArray(v) ? flattenObj(v, key, res) : (res[key] = v);
  }
  return res;
}
```

### Q16. Two Sum.
```js
function twoSum(nums, target) {
  const m = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (m.has(target - nums[i])) return [m.get(target - nums[i]), i];
    m.set(nums[i], i);
  }
}
```

### Q17. Fibonacci (memoized).
```js
const fib = (n, m = {}) => n <= 1 ? n : m[n] ??= fib(n - 1, m) + fib(n - 2, m);
```

---

## More Important Output & Coding Questions

### Q18. Output?
```js
const a = {}; const b = { key: "b" }; const c = { key: "c" };
a[b] = 123; a[c] = 456;
console.log(a[b]);
```
**Output:** `456`. Both object keys become the same string, `"[object Object]"`.

### Q19. Output?
```js
function f() { return
  { a: 1 };
}
console.log(f());
```
**Output:** `undefined`. Automatic semicolon insertion adds a semicolon after `return`.

### Q20. Output?
```js
console.log(0.1 * 3, 3 > 2 > 1, "b" + "a" + +"a" + "a");
```
**Output:** `0.30000000000000004 false "baNaNa"`

### Q21. Output?
```js
const p = new Promise(res => { console.log(1); res(); console.log(2); });
p.then(() => console.log(3));
console.log(4);
```
**Output:** `1 2 4 3`. The promise executor runs synchronously.

### Q22. Output?
```js
let x = 10;
const obj = { x: 20, getX() { return () => this.x; } };
console.log(obj.getX()());
```
**Output:** `20`. The arrow function takes `this` from `getX`, which is `obj`.

### Q23. Output?
```js
console.log([1, 2, 3].map(parseInt));
```
**Output:** `[1, NaN, NaN]`. `parseInt` receives `(value, index)` as `(string, radix)`.

### Q24. Remove duplicates from an array of objects by key.
```js
const uniqBy = (arr, k) => [...new Map(arr.map(o => [o[k], o])).values()];
```

### Q25. Find the longest substring without repeating characters.
```js
function longest(s) {
  let max = 0, start = 0; const seen = new Map();
  for (let i = 0; i < s.length; i++) {
    if (seen.get(s[i]) >= start) start = seen.get(s[i]) + 1;
    seen.set(s[i], i); max = Math.max(max, i - start + 1);
  }
  return max;
}
```

### Q26. Move all zeros to the end.
```js
const moveZeros = a => [...a.filter(x => x !== 0), ...a.filter(x => x === 0)];
```

### Q27. Check balanced parentheses.
```js
function balanced(s) {
  const st = [], pair = { ")": "(", "]": "[", "}": "{" };
  for (const c of s) {
    if ("([{".includes(c)) st.push(c);
    else if (pair[c] && st.pop() !== pair[c]) return false;
  }
  return !st.length;
}
```

### Q28. Find the missing number from 1..n.
```js
const missing = (arr, n) => n * (n + 1) / 2 - arr.reduce((a, b) => a + b, 0);
```

### Q29. Capitalize the first letter of each word.
```js
const titleCase = s => s.replace(/\b\w/g, c => c.toUpperCase());
```

### Q30. Implement a simple LRU cache.
```js
class LRU {
  constructor(cap) { this.cap = cap; this.m = new Map(); }
  get(k) { if (!this.m.has(k)) return -1; const v = this.m.get(k); this.m.delete(k); this.m.set(k, v); return v; }
  put(k, v) { this.m.delete(k); this.m.set(k, v); if (this.m.size > this.cap) this.m.delete(this.m.keys().next().value); }
}
```
