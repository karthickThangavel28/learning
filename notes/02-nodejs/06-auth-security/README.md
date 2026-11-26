# 06 — Authentication & Security

## Important Topics
- Authentication vs authorization
- Sessions & cookies vs JWT
- Access tokens & refresh tokens
- Password hashing (bcrypt, argon2)
- OAuth 2.0 / OpenID Connect
- RBAC / ABAC
- OWASP Top 10: injection, XSS, CSRF, SSRF
- Helmet, CORS, rate limiting
- Secrets management, HTTPS
- Input validation & sanitization

## Core Concepts
- **Authentication** proves who you are; **authorization** decides what you may do (RBAC/ABAC).
- Sessions keep state on the server behind a cookie; **JWTs** are signed, self-contained tokens. Pair short-lived access tokens with rotating refresh tokens.
- Never store plain passwords: hash them with **bcrypt** or **argon2** (slow, salted).
- Defend against the **OWASP Top 10**: parameterized queries, output escaping, CSRF protection, SSRF allow-lists, rate limiting, secure headers (Helmet), and HTTPS.

---

## Interview Questions

### Q1. Authentication vs authorization?
Authentication answers **who are you?** (login). Authorization answers **what are you allowed to do?** (permissions/roles).

### Q2. What is JWT?
A JSON Web Token, made of `header.payload.signature` (Base64URL). It is signed (HS256/RS256) so it can't be tampered with, but it is **not encrypted**, so never put secrets in the payload.

### Q3. How does JWT authentication flow?
Login → the server checks credentials → it signs a JWT → the client stores it → the client sends `Authorization: Bearer <token>` → the server verifies the signature and expiry on each request.

### Q4. Session vs JWT authentication?
| Session | JWT |
|---|---|
| State stored on the server (Redis/DB) | Stateless, self-contained |
| Easy to revoke | Hard to revoke (needs a denylist or short expiry) |
| Cookie holds only an ID | Token holds the claims |
| Needs a shared store to scale | Scales easily |

### Q5. Why use refresh tokens?
Access tokens are short-lived (5–15 min). A long-lived refresh token, stored in an HttpOnly cookie, gets new access tokens. Rotate refresh tokens and detect reuse.

### Q6. Where should tokens be stored on the client?
**HttpOnly, Secure, SameSite cookies** protect against XSS stealing the token. localStorage can be read by any XSS script. If you use cookies, add CSRF protection.

### Q7. How do you hash passwords?
Use a slow, salted hash: **bcrypt** or **argon2**. Never use MD5 or SHA directly, and never use encryption.
```js
const hash = await bcrypt.hash(password, 12);
const ok = await bcrypt.compare(password, hash);
```

### Q8. What is OAuth 2.0?
An authorization framework that lets an app access resources on a user's behalf without seeing their password. Flows: Authorization Code + PKCE (recommended), Client Credentials (machine-to-machine). OpenID Connect adds an identity layer (the ID token).

### Q9. What is CSRF and how do you prevent it?
Cross-Site Request Forgery: another site tricks the browser into sending an authenticated request. Prevent it with `SameSite` cookies, CSRF tokens, and checking `Origin`/`Referer`.

### Q10. How do you prevent SQL and NoSQL injection?
Use parameterized queries or an ORM, validate input types, and for MongoDB reject keys that start with `$` (express-mongo-sanitize). Never concatenate user input into a query.

### Q11. What does Helmet do?
It sets security HTTP headers: CSP, `X-Content-Type-Options`, `Strict-Transport-Security`, `X-Frame-Options`, and others.

### Q12. How do you implement rate limiting?
`express-rate-limit` with a Redis store (so it works across instances), or an API gateway or Nginx. Return 429 when a client goes over the limit.

### Q13. How do you implement role-based access control?
```js
const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: "Forbidden" });
router.delete("/users/:id", auth, authorize("admin"), deleteUser);
```

### Q14. Other Node security best practices?
Run `npm audit` and Dependabot, never run as root, keep secrets in env vars or a vault, use HTTPS, limit request body size, avoid `eval` and `child_process.exec` with user input, return generic error messages in production, and log security events.

---

## More Important Interview Questions

### Q15. How do you verify a JWT in middleware?
```js
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ message: "Unauthorized" }); }
};
```

### Q16. HS256 vs RS256?
HS256 uses one shared secret to sign and verify. RS256 signs with a private key and verifies with a public key, which is better when many services verify tokens.

### Q17. How do you log out a user with JWTs?
Delete the cookie or token on the client, revoke the refresh token on the server, keep access tokens short-lived, and optionally maintain a denylist of token IDs (`jti`) in Redis.

### Q18. What cookie flags matter for security?
`HttpOnly` (JS can't read it), `Secure` (HTTPS only), `SameSite=Lax/Strict` (CSRF protection), `Path`, `Max-Age`.

### Q19. What is SSRF?
Server-Side Request Forgery: an attacker makes your server request internal URLs (for example cloud metadata endpoints). Prevent it by allow-listing hosts and blocking private IP ranges.

### Q20. What is ReDoS?
Regular-expression denial of service: a regex with catastrophic backtracking freezes the event loop. Avoid nested quantifiers and test regexes with safe-regex tools.

### Q21. What is two-factor authentication, and how is it implemented?
TOTP (Google Authenticator) with `otplib`/`speakeasy`, where a secret is shared through a QR code. Alternatives are SMS or email OTP, or WebAuthn passkeys.

### Q22. How do you prevent brute-force login attacks?
Rate limit by IP and account, lock accounts or use exponential backoff, CAPTCHA, monitoring, and MFA.

### Q23. What is HTTPS / TLS and why does it matter?
TLS encrypts traffic and verifies the server's identity. Terminate it at a load balancer or Nginx and set the HSTS header.

### Q24. How do you securely store secrets?
Environment variables injected at deploy time, or a secret manager (AWS Secrets Manager, Vault). Never put them in code or Git, and rotate them regularly.

### Q25. What is mass assignment?
Passing `req.body` straight into `User.create()` lets attackers set fields like `role: "admin"`. Allow-list the fields with a DTO or validation schema.

### Q26. What is the OWASP Top 10?
The most critical web security risks: broken access control, cryptographic failures, injection, insecure design, security misconfiguration, vulnerable components, authentication failures, integrity failures, logging/monitoring failures, and SSRF.
