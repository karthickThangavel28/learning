# 03 — Modules & npm

## Important Topics
- CommonJS (`require`) vs ES Modules (`import`)
- `module.exports` vs `exports`
- Module caching & resolution algorithm
- `package.json` fields: `type`, `main`, `exports`, `scripts`, `engines`
- dependencies vs devDependencies vs peerDependencies
- Semantic versioning (`^`, `~`)
- `package-lock.json`, `npm ci`
- npx, global vs local packages
- npm vs yarn vs pnpm

## Core Concepts
- Node supports **CommonJS** (`require`, sync, `module.exports`) and **ES Modules** (`import`, static, async loading). `"type": "module"` or `.mjs` selects ESM.
- Modules are **cached** after the first load, so `require`-ing the same file again returns the same object.
- `package.json` describes the package (`exports`, `scripts`, dependency lists); `package-lock.json` pins the exact installed tree. Use `npm ci` in CI.
- **Semver** `MAJOR.MINOR.PATCH`: `^` allows minor and patch updates, `~` allows only patch updates.

---

## Interview Questions

### Q1. `module.exports` vs `exports`?
`exports` is just a reference to `module.exports`. `require` returns `module.exports`. If you reassign `exports = {...}`, you break that link and nothing is exported. Use `module.exports = ...` when you want to replace the whole export.

### Q2. How does `require` work?
Resolve the path → load the file → wrap it in a function `(exports, require, module, __filename, __dirname)` → run it → **cache** the result → return `module.exports`.

### Q3. What is module caching?
After a module loads the first time, later `require` calls return the cached `module.exports`. That means modules behave like singletons. You can clear the cache with `delete require.cache[path]`.

### Q4. How do you use ES Modules in Node?
Use the `.mjs` extension or set `"type": "module"` in `package.json`. ESM requires file extensions in imports and has no `__dirname`; use `import.meta.dirname` instead.

### Q5. Can you mix CommonJS and ESM?
ESM can `import` CJS (you get the default export). CJS can load ESM with dynamic `import()`, and newer Node versions (22+) also support `require(esm)` for synchronous ESM.

### Q6. dependencies vs devDependencies vs peerDependencies?
- `dependencies`: needed at runtime (express).
- `devDependencies`: needed only for development and builds (jest, eslint).
- `peerDependencies`: the host project must provide them (for example a React plugin that needs `react`).

### Q7. Explain semantic versioning.
`MAJOR.MINOR.PATCH`. `^1.2.3` allows `<2.0.0`. `~1.2.3` allows `<1.3.0`. `1.2.3` is an exact version.

### Q8. What is `package-lock.json`?
It locks the exact versions of the entire dependency tree so installs are reproducible. Commit it.

### Q9. `npm install` vs `npm ci`?
`npm ci` installs exactly what the lock file says, deletes `node_modules` first, fails if the lock file and package.json disagree, and is faster. Use it in CI and production.

### Q10. What is npx?
It runs a package binary without installing it globally, for example `npx create-vite`.

### Q11. What is the `exports` field in package.json?
It defines the public entry points of a package and blocks deep imports, and it can provide conditional CJS and ESM entries:
```json
"exports": { ".": { "import": "./index.mjs", "require": "./index.cjs" } }
```

### Q12. What is a circular dependency, and how does Node handle it?
A requires B and B requires A. Node returns a **partially filled** `exports` object for the module that is still loading, which can give you `undefined` values. Fix it by restructuring the modules or moving the `require` call inside a function.

---

## More Important Interview Questions

### Q13. How does Node resolve `require('x')`?
Core module? → path starting with `./`, `../`, or `/` (try extensions `.js`, `.json`, `.node`, then directory `index.js`) → otherwise walk up the `node_modules` folders.

### Q14. What is `require.resolve`?
It returns the resolved absolute path of a module without loading it.

### Q15. Can you `require` a JSON file?
Yes: `require('./data.json')`, and it is cached. In ESM use `import data from './data.json' with { type: 'json' }`.

### Q16. What are npm scripts and lifecycle hooks?
Custom commands in `"scripts"` that you run with `npm run <name>`. Hooks like `pre<name>`/`post<name>`, `prepare`, and `postinstall` run automatically.

### Q17. What is `npm link`?
It symlinks a local package into another project so you can develop both together.

### Q18. What are workspaces / monorepos?
Several packages in one repo that share dependencies. Supported by npm, yarn, and pnpm workspaces, and tools like Turborepo and Nx.

### Q19. Why is pnpm faster and more disk-efficient?
It keeps one content-addressable store and links packages into projects with hard links and symlinks. Its strict `node_modules` layout also stops you from importing dependencies you didn't declare (phantom dependencies).

### Q20. How do you publish a package to npm?
`npm login` → set `name`, `version`, `files`/`exports` in package.json → `npm version patch` → `npm publish`.

### Q21. What is `engines` in package.json?
It declares the supported Node and npm versions: `"engines": { "node": ">=20" }`.

### Q22. What is `optionalDependencies` / `overrides`?
Optional dependencies don't fail the install if they can't be installed. `overrides` forces a specific version of a nested dependency (for example to patch a vulnerability).

### Q23. How do you check for vulnerable or outdated packages?
`npm audit`, `npm audit fix`, `npm outdated`, Snyk, Dependabot.

### Q24. What is the difference between a global and a local install?
`npm i -g` installs CLI tools system-wide. A local install goes into the project's `node_modules`. Prefer local installs plus npx so versions are pinned per project.
