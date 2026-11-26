# 08 — Databases, Testing & Deployment

## Important Topics
- SQL vs NoSQL
- MongoDB + Mongoose (schemas, populate, aggregation, indexes)
- PostgreSQL/MySQL with Prisma, Sequelize, Knex
- Transactions, connection pooling
- N+1 query problem
- Testing: unit, integration, e2e (Jest, Vitest, Mocha, Supertest, `node:test`)
- Mocking, test coverage
- Logging (Winston, Pino), monitoring
- Docker, CI/CD, environment config
- Health checks

## Core Concepts
- Pick **SQL** for relational data and transactions, and **NoSQL** for flexible documents or very high write scale. Both need **indexes** for fast queries.
- ORMs and query builders (Prisma, Mongoose, Knex) speed up development, but watch out for the **N+1 query** problem.
- The testing pyramid: many fast **unit** tests, fewer **integration** tests (real database or Supertest), and a few **E2E** tests.
- Production readiness: structured logs (Pino), health checks, config in env vars, Docker images, and CI/CD pipelines.

---

## Interview Questions

### Q1. SQL vs NoSQL?
SQL: relational, fixed schema, ACID, joins (PostgreSQL, MySQL). NoSQL: flexible schema, horizontal scaling, document/key-value/graph models (MongoDB, Redis). Choose based on how the data relates and how consistent it must be.

### Q2. What is Mongoose?
An ODM for MongoDB that adds schemas, validation, middleware (hooks), `populate` (references), and query helpers.

### Q3. What is the N+1 problem?
You fetch N parents, then run one extra query per parent to load its children. Fix it with joins, `populate`/`include`, `$in` batching, or DataLoader.

### Q4. How do you do transactions in Node?
Mongoose: `session.withTransaction(...)` (requires a replica set). Prisma: `prisma.$transaction([...])`. SQL: `BEGIN ... COMMIT/ROLLBACK`.

### Q5. What is connection pooling?
Reusing a set of open DB connections instead of opening a new one for every request. Pools are configured in drivers (`pg.Pool`, Mongoose `maxPoolSize`).

### Q6. What are indexes and why do they matter?
Data structures (usually B-trees) that make lookups fast. Add them to fields you filter or sort on, but remember they slow down writes and use storage.

### Q7. Unit vs integration vs e2e tests?
Unit tests check one function in isolation (with mocks). Integration tests check several modules together, such as an API plus the DB. E2E tests check the whole system the way a user would use it.

### Q8. How do you test an Express API?
```js
const request = require("supertest");
test("GET /users", async () => {
  const res = await request(app).get("/users");
  expect(res.status).toBe(200);
});
```
Export `app` without calling `listen`, so tests can use it.

### Q9. How do you mock dependencies?
`jest.mock('./module')`, `jest.spyOn(obj, 'method')`, `vi.mock` (Vitest), `mock.fn()` (`node:test`), or dependency injection. Use `nock`/`msw` to mock HTTP calls.

### Q10. How do you do logging in production?
Use structured JSON logs (Pino or Winston) with levels, request IDs, and no sensitive data. Ship them to ELK, Datadog, or Loki. Avoid `console.log` in hot paths.

### Q11. How do you dockerize a Node app?
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```
Use multi-stage builds, a `.dockerignore`, and a non-root user.

### Q12. What should a CI/CD pipeline for Node include?
Install (`npm ci`) → lint → test → build → security audit → build the Docker image → deploy (with health checks and a rollback plan).

### Q13. What is a health check endpoint?
`GET /health` returns 200 when the app (and optionally the DB or cache) is reachable. Load balancers and Kubernetes use it for liveness and readiness probes.

---

## More Important Interview Questions

### Q14. What are ACID properties?
Atomicity (all or nothing), Consistency (valid state), Isolation (concurrent transactions don't interfere), Durability (committed data survives crashes).

### Q15. What is the CAP theorem?
During a network partition, a distributed system can guarantee either Consistency or Availability, not both.

### Q16. Mongoose `populate` vs the `$lookup` aggregation?
`populate` runs separate queries on the application side. `$lookup` is a server-side join inside an aggregation pipeline and is usually more efficient.

### Q17. What is the aggregation pipeline in MongoDB?
A sequence of stages that transform documents: `$match → $group → $sort → $project → $limit`. Put `$match` early so it can use indexes.

### Q18. Embedding vs referencing in MongoDB?
Embed data that is read together and has bounded size (one-to-few). Reference data that is large, unbounded, or shared (one-to-many / many-to-many).

### Q19. What is an ORM? Pros and cons?
It maps tables to objects (Prisma, Sequelize, TypeORM). Pros: productivity, type safety, migrations. Cons: hidden inefficient queries and abstraction leaks, so drop to raw SQL when needed.

### Q20. What are database migrations?
Versioned scripts that change the schema (Prisma Migrate, Knex, Sequelize CLI). They are committed to Git and run in CI/CD.

### Q21. How do you test code that uses a database?
Use a separate test DB (Docker or Testcontainers, `mongodb-memory-server`), seed and clean it up for each test, or mock the repository layer in unit tests.

### Q22. What is TDD?
Test-Driven Development: write a failing test, make it pass, then refactor (red → green → refactor).

### Q23. What is code coverage, and is 100% necessary?
The percentage of lines or branches your tests execute (`jest --coverage`, c8). 100% isn't necessary; focus on critical paths. High coverage doesn't guarantee good tests.

### Q24. How do you test async code in Jest?
Return the promise or use `async/await`, `expect(p).resolves`/`.rejects`, and fake timers (`jest.useFakeTimers()`) for setTimeout.

### Q25. How do you deploy Node apps?
On a VM with PM2 + Nginx, Docker on ECS or Kubernetes, PaaS (Render, Railway, Heroku), or serverless (AWS Lambda, Vercel). Store config in env vars and use health checks.

### Q26. What is the 12-factor app methodology?
Best practices for cloud apps: config in env vars, stateless processes, explicit dependencies, logs as event streams, dev/prod parity, disposable processes, and more.
