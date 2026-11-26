# 04 — File System, Streams & Buffers

## Important Topics
- `fs` sync vs callback vs promise APIs
- Buffers: binary data, encoding
- Streams: Readable, Writable, Duplex, Transform
- `pipe()` and `stream.pipeline()`
- Backpressure
- Object mode streams
- File watching
- Handling large files

## Core Concepts
- A **Buffer** is a fixed-size chunk of raw binary memory outside the V8 heap. You convert it with encodings (`utf8`, `base64`, `hex`).
- **Streams** process data piece by piece, so memory stays flat no matter the file size: Readable, Writable, Duplex, and Transform.
- **Backpressure** stops a fast producer from overwhelming a slow consumer. `pipeline()` handles it and cleans up on errors.
- Prefer the promise or stream APIs in servers; `*Sync` file APIs block the event loop.

---

## Interview Questions

### Q1. What is a Buffer?
A fixed-size chunk of raw binary memory allocated outside the V8 heap. It is used for files, network data, and images.
```js
const b = Buffer.from("hello", "utf8");
b.toString("base64"); // "aGVsbG8="
```

### Q2. `Buffer.alloc` vs `Buffer.allocUnsafe`?
`alloc` fills the memory with zeros, which is safe. `allocUnsafe` is faster but may contain old data from memory, so overwrite it before you use it.

### Q3. What are streams?
Objects that process data **piece by piece** instead of loading it all into memory. They are memory-efficient and you can start working on the data immediately.

### Q4. Types of streams?
- **Readable**: `fs.createReadStream`, `req` (HTTP request)
- **Writable**: `fs.createWriteStream`, `res`
- **Duplex**: both readable and writable (TCP socket)
- **Transform**: a duplex stream that changes the data (`zlib.createGzip`)

### Q5. What is backpressure?
When the writable side is slower than the readable side, data piles up in memory. `write()` returns `false` when the buffer goes over `highWaterMark`; wait for the `drain` event before writing again. `pipe` and `pipeline` handle this automatically.

### Q6. `pipe()` vs `pipeline()`?
`pipeline()` from `stream/promises` forwards errors and cleans up every stream. `pipe()` does not forward errors.
```js
const { pipeline } = require("stream/promises");
await pipeline(fs.createReadStream("in.txt"), zlib.createGzip(), fs.createWriteStream("in.txt.gz"));
```

### Q7. How do you read a 10GB file?
Use streams (`createReadStream`), or `readline` to go line by line. Never use `readFile` on it, because it loads the whole file into memory.

### Q8. Create a Transform stream.
```js
const { Transform } = require("stream");
const upper = new Transform({
  transform(chunk, enc, cb) { cb(null, chunk.toString().toUpperCase()); }
});
process.stdin.pipe(upper).pipe(process.stdout);
```

### Q9. `readFile` vs `createReadStream`?
`readFile` loads the whole file into memory. `createReadStream` reads it in chunks (64KB by default). Streams are better for large files and for sending files in HTTP responses.

### Q10. Why should you avoid sync fs methods in a server?
They block the event loop, so every concurrent request waits. Using them at startup (for example to load config) is fine.

### Q11. What are the stream events?
Readable: `data`, `end`, `error`, `close`, `readable`. Writable: `drain`, `finish`, `error`, `close`.

### Q12. Flowing vs paused mode?
Readable streams start paused. They switch to flowing mode when you attach a `data` listener or call `pipe` or `resume`. In paused mode you call `read()` manually.

### Q13. What is `highWaterMark`?
The size of the internal buffer threshold (16KB for byte streams by default, 64KB for fs streams, 16 objects in object mode). It controls backpressure.

### Q14. How do you watch a file for changes?
`fs.watch(path, cb)` (efficient, but behaves differently on each OS), `fs.watchFile` (polling), or the `chokidar` library. Node 18+ also has `node --watch` to restart an app on file changes.

---

## More Important Interview Questions

### Q15. How do you read a file line by line?
```js
const rl = require("readline").createInterface({ input: fs.createReadStream("big.log") });
for await (const line of rl) console.log(line);
```

### Q16. How do you check if a file exists?
`await fs.promises.access(path)` inside try/catch, or `fs.existsSync` (fine for sync scripts). Avoid check-then-open race conditions: just open the file and handle `ENOENT`.

### Q17. How do you create a directory recursively?
`await fs.promises.mkdir("a/b/c", { recursive: true })`. Delete one with `fs.promises.rm(dir, { recursive: true, force: true })`.

### Q18. `fs.writeFile` vs `fs.appendFile`?
`writeFile` replaces the file's content. `appendFile` adds to the end of the file. Both create the file if it doesn't exist.

### Q19. How do you stream a video/file in an HTTP response?
```js
http.createServer((req, res) => fs.createReadStream("video.mp4").pipe(res));
```
For seeking, support `Range` headers and return 206 Partial Content.

### Q20. How do you implement a custom Readable stream?
```js
const { Readable } = require("stream");
const r = Readable.from(["a", "b", "c"]); // or extend Readable and implement _read()
```

### Q21. What is object mode in streams?
`{ objectMode: true }` lets a stream carry JS objects instead of Buffers or strings.

### Q22. What is a Duplex stream example?
A `net.Socket` (TCP), where reading and writing are independent channels.

### Q23. How do you convert between Buffer and other formats?
`buf.toString('hex' | 'base64' | 'utf8')`, `Buffer.from(str, 'base64')`, `Buffer.concat([b1, b2])`, `buf.toJSON()`.

### Q24. How do you compress files in Node?
`zlib.createGzip()` / `createBrotliCompress()` used in a `pipeline`.

### Q25. How do you handle stream errors?
Every stream emits `error`. With `pipe`, attach a handler to each stream. Prefer `pipeline`, which handles and cleans up all of them.

### Q26. How do you upload a large file without loading it into memory?
Stream the request body (`req.pipe(writeStream)`), use multer disk storage or busboy, or stream it straight to S3 (`@aws-sdk/lib-storage` Upload).
