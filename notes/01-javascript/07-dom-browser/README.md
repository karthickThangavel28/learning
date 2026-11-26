# 07 — DOM & Browser APIs

## Important Topics
- DOM tree, selecting & manipulating elements
- Events: bubbling, capturing, delegation
- `preventDefault` vs `stopPropagation`
- localStorage, sessionStorage, cookies
- Critical rendering path, reflow & repaint
- `defer` vs `async` scripts
- CORS, same-origin policy
- Debounce & throttle for UI events
- IntersectionObserver, MutationObserver
- Web Workers, Service Workers

## Core Concepts
- The **DOM** is a tree of nodes the browser builds from HTML; JS reads and changes it, and the browser re-renders.
- Events travel **capture → target → bubble**. **Event delegation** puts one listener on a parent and checks `e.target`.
- Rendering pipeline: HTML/CSS → DOM + CSSOM → render tree → **layout (reflow)** → **paint** → composite. Layout is the expensive step; batch DOM reads and writes.
- The **same-origin policy** blocks cross-origin reads; **CORS** headers from the server relax it.
- Storage options differ in size, lifetime, and access: cookies (sent to the server), `localStorage` (persistent), `sessionStorage` (per tab), IndexedDB (large/structured).

---

## Interview Questions

### Q1. What is the DOM?
The Document Object Model is a tree representation of the HTML page. JS uses it to read and change the page's structure, style, and content.

### Q2. Event bubbling vs capturing?
An event goes through 3 phases: **capture** (window → target), **target**, then **bubble** (target → window). Listeners run in the bubble phase by default. Pass `{ capture: true }` to run in the capture phase.

### Q3. What is event delegation?
Attaching one listener to a parent element and handling child events through `e.target`. It works for elements added later and saves memory.
```js
list.addEventListener("click", e => { if (e.target.matches("li")) console.log(e.target.textContent); });
```

### Q4. `preventDefault` vs `stopPropagation`?
`preventDefault` stops the browser's default action (submitting a form, following a link). `stopPropagation` stops the event from travelling further up or down the tree.

### Q5. localStorage vs sessionStorage vs cookies?
| | localStorage | sessionStorage | Cookies |
|---|---|---|---|
| Size | ~5–10MB | ~5MB | ~4KB |
| Expiry | Never | When the tab closes | Set manually |
| Sent to server | No | No | Yes, with every request |

### Q6. What is debounce? Implement it.
Run a function only after `delay` ms have passed with no new calls. Used for search input and window resize.
```js
function debounce(fn, delay) {
  let t;
  return function (...args) { clearTimeout(t); t = setTimeout(() => fn.apply(this, args), delay); };
}
```

### Q7. What is throttle? Implement it.
Run a function at most once every `limit` ms. Used for scroll and mousemove.
```js
function throttle(fn, limit) {
  let last = 0;
  return function (...args) { const now = Date.now(); if (now - last >= limit) { last = now; fn.apply(this, args); } };
}
```

### Q8. `async` vs `defer` on scripts?
Both download without blocking HTML parsing. `async` runs as soon as it finishes downloading, in no guaranteed order. `defer` runs after parsing completes, in document order.

### Q9. Reflow vs repaint?
Reflow (layout) recalculates the geometry of elements and is expensive. Repaint redraws visuals (for example a color change) without recomputing layout. Batch DOM reads and writes to avoid layout thrashing.

### Q10. What is CORS?
Cross-Origin Resource Sharing. The browser blocks cross-origin requests unless the server allows them with headers like `Access-Control-Allow-Origin`. Non-simple requests send a preflight `OPTIONS` request first.

### Q11. What is the critical rendering path?
HTML → DOM, CSS → CSSOM, then render tree → layout → paint → composite.

### Q12. `innerHTML` vs `textContent`?
`innerHTML` parses its value as HTML, which creates an XSS risk with user input. `textContent` sets plain text, which is safer and faster.

### Q13. What are Web Workers?
They run JS on a background thread with no DOM access and communicate through `postMessage`. Use them for CPU-heavy work.

### Q14. What is IntersectionObserver used for?
Detecting when an element enters the viewport efficiently. Used for lazy-loading images and infinite scroll.

---

## More Important Interview Questions

### Q15. `querySelector` vs `getElementById` vs `getElementsByClassName`?
`querySelector`/`querySelectorAll` take any CSS selector and return a **static** NodeList. `getElementsByClassName` returns a **live** HTMLCollection. `getElementById` is the fastest way to get one element.

### Q16. `e.target` vs `e.currentTarget`?
`target` is the element where the event happened. `currentTarget` is the element whose listener is currently running.

### Q17. How do you remove an event listener?
`el.removeEventListener('click', handler)` needs the **same function reference**. Alternatives: the `{ once: true }` option, or an `AbortController` signal.

### Q18. What are passive event listeners?
`{ passive: true }` tells the browser the handler won't call `preventDefault`, so scrolling stays smooth.

### Q19. How do you create and dispatch a custom event?
```js
el.addEventListener("login", e => console.log(e.detail));
el.dispatchEvent(new CustomEvent("login", { detail: { user: "A" }, bubbles: true }));
```

### Q20. What is a DocumentFragment?
A lightweight container for building DOM nodes off-screen. Appending it inserts everything at once and triggers one reflow.

### Q21. `DOMContentLoaded` vs `load`?
`DOMContentLoaded` fires when the HTML is parsed and the DOM is built. `load` fires after all resources (images, CSS) have loaded too.

### Q22. `attributes` vs `properties`?
An attribute is the HTML source value (`getAttribute`). A property is the live DOM object value (`input.value`). They can differ after the user types.

### Q23. How does `fetch` differ from XMLHttpRequest / axios?
`fetch` is promise-based and native, but it does **not reject on HTTP 4xx/5xx** (check `res.ok`) and has no built-in timeout. axios adds interceptors, automatic JSON handling, and rejects on error status codes.

### Q24. What is a Service Worker?
A proxy script between the app and the network that runs in the background. It enables offline caching, push notifications, and PWAs.

### Q25. What is `requestAnimationFrame`?
It schedules a callback right before the next repaint (about 60fps). Use it for smooth animations instead of `setInterval`.

### Q26. What is the Same-Origin Policy?
Scripts can only read responses from the same protocol, host, and port. CORS, postMessage, and JSONP (legacy) are the ways to relax it.
