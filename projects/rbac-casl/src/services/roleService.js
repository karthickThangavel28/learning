const { ForbiddenError, createMongoAbility } = require('@casl/ability');
const Role = require('../models/Role');
const User = require('../models/User');
const { ACTIONS, SUBJECTS } = require('../casl/catalog');
const { HttpError } = require('../utils/errors');

const PROTECTED = ['admin']; // cannot be deleted or renamed, so you can't lock yourself out

const check = (ability, action) => ForbiddenError.from(ability).throwUnlessCan(action, 'Role');

// Accepts an array or JSON string; returns clean, validated CASL rules
function normalizePermissions(permissions) {
  if (typeof permissions === 'string') {
    try {
      permissions = JSON.parse(permissions || '[]');
    } catch {
      throw new HttpError(400, 'Permissions must be valid JSON');
    }
  }
  if (!Array.isArray(permissions)) throw new HttpError(400, 'Permissions must be an array of rules');

  const rules = permissions.map((p, i) => {
    const n = `Rule ${i + 1}`;
    const actions = [].concat(p?.action || []).filter(Boolean);
    const subject = p?.subject;
    if (!actions.length) throw new HttpError(400, `${n}: pick at least one action`);
    const badAction = actions.find((a) => !ACTIONS.includes(a));
    if (badAction) throw new HttpError(400, `${n}: unknown action "${badAction}"`);
    if (!SUBJECTS[subject]) throw new HttpError(400, `${n}: unknown subject "${subject}"`);

    const rule = { action: actions.length === 1 ? actions[0] : actions, subject, inverted: !!p.inverted };

    const fields = [].concat(p.fields || []).filter(Boolean);
    const badField = fields.find((f) => !SUBJECTS[subject].fields.includes(f));
    if (badField) throw new HttpError(400, `${n}: "${badField}" is not a field of ${subject}`);
    if (fields.length) rule.fields = fields;

    if (p.conditions && typeof p.conditions === 'object' && Object.keys(p.conditions).length) {
      if (subject === 'all') throw new HttpError(400, `${n}: conditions can't be used with "Everything"`);
      rule.conditions = p.conditions;
    } else if (p.conditions && typeof p.conditions !== 'object') {
      throw new HttpError(400, `${n}: conditions must be a JSON object`);
    }
    if (p.reason) rule.reason = String(p.reason).slice(0, 200);
    return rule;
  });

  try {
    createMongoAbility(rules.map((r) => ({ ...r }))); // CASL validates operators etc.
  } catch (e) {
    throw new HttpError(400, `Invalid rule: ${e.message}`);
  }
  return rules;
}

async function list(ability) {
  check(ability, 'read');
  return Role.find().sort({ name: 1 });
}

// Roles plus how many users hold each one
async function listWithUsage(ability) {
  const roles = await list(ability);
  const counts = await User.aggregate([{ $unwind: '$roles' }, { $group: { _id: '$roles', n: { $sum: 1 } } }]);
  const byId = Object.fromEntries(counts.map((c) => [c._id.toString(), c.n]));
  return roles.map((r) => Object.assign(r, { userCount: byId[r._id.toString()] || 0 }));
}

async function get(ability, id) {
  check(ability, 'read');
  const role = await Role.findById(id);
  if (!role) throw new HttpError(404, 'Role not found');
  return role;
}

async function create(ability, { name, description, permissions = [] }) {
  check(ability, 'create');
  return Role.create({ name, description, permissions: normalizePermissions(permissions) });
}

async function update(ability, id, { name, description, permissions }) {
  check(ability, 'update');
  const role = await Role.findById(id);
  if (!role) throw new HttpError(404, 'Role not found');
  if (name !== undefined && PROTECTED.includes(role.name) && name.toLowerCase().trim() !== role.name) {
    throw new HttpError(400, `The "${role.name}" role can't be renamed`);
  }
  if (name !== undefined) role.name = name;
  if (description !== undefined) role.description = description;
  if (permissions !== undefined) role.permissions = normalizePermissions(permissions);
  return role.save();
}

async function remove(ability, id) {
  check(ability, 'delete');
  const role = await Role.findById(id);
  if (!role) throw new HttpError(404, 'Role not found');
  if (PROTECTED.includes(role.name)) throw new HttpError(400, `The "${role.name}" role can't be deleted`);
  const inUse = await User.countDocuments({ roles: role._id });
  if (inUse) throw new HttpError(409, `Role is assigned to ${inUse} user(s) — reassign them first`);
  await role.deleteOne();
}

module.exports = { list, listWithUsage, get, create, update, remove, normalizePermissions, PROTECTED };
