const { createMongoAbility, AbilityBuilder } = require('@casl/ability');

// Replace "${user.xxx}" placeholders in stored conditions with real values.
function interpolate(value, vars) {
  if (typeof value === 'string') {
    const exact = value.match(/^\$\{([\w.]+)\}$/);
    if (exact) return getPath(vars, exact[1]);
    return value.replace(/\$\{([\w.]+)\}/g, (_, p) => String(getPath(vars, p)));
  }
  if (Array.isArray(value)) return value.map((v) => interpolate(v, vars));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, interpolate(v, vars)]));
  }
  return value;
}

function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

// Build a CASL ability for a user whose `roles` are populated Role documents.
function defineAbilityFor(user) {
  const { can, cannot, build } = new AbilityBuilder(createMongoAbility);

  if (!user) {
    can('read', 'Article', { published: true }); // anonymous visitors
    return build();
  }

  const vars = { user: { _id: user._id.toString(), email: user.email } };

  for (const role of user.roles || []) {
    for (const p of role.permissions || []) {
      const conditions = p.conditions ? interpolate(p.conditions, vars) : undefined;
      const fn = p.inverted ? cannot : can;
      const rule = fn(p.action, p.subject, p.fields?.length ? p.fields : undefined, conditions);
      if (p.reason) rule.because(p.reason);
    }
  }

  // CASL's default detector handles Mongoose docs (constructor.modelName) and subject() helpers
  return build();
}

module.exports = { defineAbilityFor, interpolate };
