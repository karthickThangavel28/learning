# RBAC with CASL + MongoDB

Roles and their CASL rules are stored in MongoDB (`roles` collection), so you can change permissions at runtime.

## Setup
1. `cp .env.example .env`, then edit `.env` → fill in `<db_user>`, `<db_password>` and `<cluster-host>` in `MONGODB_URI` (URL-encode special chars) and set `JWT_SECRET`.
2. Atlas → Network Access: allow your IP.
3. `npm run seed` → creates roles `admin`, `editor`, `viewer` + demo users and articles.
4. `npm run dev`

## Web UI
Open http://localhost:3000 and use the one-click demo logins. Buttons and nav links show only when CASL allows the action.
- `/` articles · `/articles/new` · `/articles/:id/edit`
- `/admin/roles` edit role rules as JSON (admin) · `/admin/users` assign roles (admin)
- `/me` the CASL rules built for the logged-in user

## Dynamic roles (admin)
`/admin/roles` → **+ New role** / **Edit** / **Clone** opens a rule builder: add rows, choose Allow/Deny, actions,
subject, scope (all / preset such as "own articles" / custom Mongo condition) and optional field limits. Changes take
effect on the next request. Guards: `admin` can't be renamed or deleted; roles assigned to users can't be deleted.

To expose a new model in the builder, add it to `src/casl/catalog.js` (label, fields, condition presets).
API: `GET /api/roles/catalog`, `GET/POST /api/roles`, `GET/PATCH/DELETE /api/roles/:id`.

## Structure (MVC)
```
src/
  models/        Mongoose schemas (User, Role, Article)          ← M
  views/         EJS templates                                    ← V
  controllers/
    api/         JSON controllers (/api/*)                        ← C
    web/         page controllers (render views)                  ← C
  services/      business logic + CASL checks, shared by both controller sets
  casl/          defineAbilityFor(user) – builds rules from the roles stored in MongoDB
  middleware/    authenticate (Bearer or cookie), authorize, error handler
  routes/        api/index.js, web.js
public/style.css
```
UI login uses an httpOnly, SameSite=Lax cookie; the API uses `Authorization: Bearer <token>`.

## Demo users
| email | password | role |
|---|---|---|
| admin@example.com | admin123 | admin — `manage all` |
| editor@example.com | editor123 | editor — read all articles, update/delete own, can't delete published |
| viewer@example.com | viewer123 | viewer — read published articles only |

## API
| Method | Path | Check |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | public (register → viewer) |
| GET | /api/auth/me | user + packed CASL rules for the frontend |
| GET | /api/articles | DB query filtered by `accessibleBy(ability,'read')` |
| GET/PATCH/DELETE | /api/articles/:id | record-level `throwUnlessCan(action, doc)` |
| POST | /api/articles | `create Article` |
| CRUD | /api/roles | `read/create/update/delete Role` |
| GET | /api/users | `accessibleBy(ability,'read')` |
| PUT | /api/users/:id/roles | `assign Role` (body: `{"roles":["editor"]}`) |

```bash
TOKEN=$(curl -s localhost:3000/api/auth/login -H 'content-type: application/json' \
  -d '{"email":"editor@example.com","password":"editor123"}' | node -pe 'JSON.parse(fs.readFileSync(0)).token')
curl -s localhost:3000/api/articles -H "authorization: Bearer $TOKEN"
```

## Permission format (stored in Role.permissions)
```json
{ "action": ["update","delete"], "subject": "Article", "conditions": { "author": "${user._id}" } }
{ "action": "delete", "subject": "Article", "conditions": { "published": true }, "inverted": true }
{ "action": "update", "subject": "Article", "fields": ["title","body"] }
```
`${user._id}` / `${user.email}` are filled in per request in `src/casl/ability.js`.
