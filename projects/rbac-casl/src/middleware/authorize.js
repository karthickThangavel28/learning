const { ForbiddenError } = require('@casl/ability');

// Route-level check on a subject type, e.g. authorize('create', 'Article')
const authorize = (action, subject) => (req, res, next) => {
  try {
    ForbiddenError.from(req.ability).throwUnlessCan(action, subject);
    next();
  } catch (err) {
    next(err);
  }
};

function toHttp(err) {
  if (err instanceof ForbiddenError) return { status: 403, message: err.message || 'Forbidden' };
  if (err.name === 'ValidationError' || err.name === 'CastError') return { status: 400, message: err.message };
  if (err.code === 11000) return { status: 409, message: `Already exists: ${JSON.stringify(err.keyValue)}` };
  if (err.status) return { status: err.status, message: err.message };
  console.error(err);
  return { status: 500, message: 'Server error' };
}

// JSON for /api, rendered page for the UI
function errorHandler(err, req, res, _next) {
  const { status, message } = toHttp(err);
  if (req.originalUrl.startsWith('/api')) return res.status(status).json({ message });
  if (status === 401) return res.redirect('/login');
  res.status(status).render('error', { title: `Error ${status}`, status, message });
}

module.exports = { authorize, errorHandler };
