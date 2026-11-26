const { defineAbilityFor } = require('../casl/ability');
const authService = require('../services/authService');

// Reads the JWT from "Authorization: Bearer" (API) or the "token" cookie (UI).
// Always sets req.ability; sets req.user when logged in. Also exposes both to views.
async function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const bearer = header.startsWith('Bearer ') ? header.slice(7) : null;
  const token = bearer || req.cookies?.token;

  if (token) {
    try {
      const payload = authService.verifyToken(token);
      req.user = await authService.findSessionUser(payload.sub);
      if (!req.user) throw new Error('inactive');
    } catch {
      req.user = undefined;
      if (bearer) return res.status(401).json({ message: 'Invalid or expired token' });
      res.clearCookie('token'); // stale UI cookie -> continue as anonymous
    }
  }

  req.ability = defineAbilityFor(req.user);
  res.locals.currentUser = req.user;
  res.locals.can = (action, subject, field) => req.ability.can(action, subject, field);
  next();
}

function requireAuth(req, res, next) {
  if (req.user) return next();
  if (req.originalUrl.startsWith('/api')) return res.status(401).json({ message: 'Authentication required' });
  res.redirect(`/login?next=${encodeURIComponent(req.originalUrl)}`);
}

module.exports = { authenticate, requireAuth };
