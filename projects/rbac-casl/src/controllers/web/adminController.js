const roleService = require('../../services/roleService');
const userService = require('../../services/userService');
const { ACTIONS, SUBJECTS, describeRule } = require('../../casl/catalog');

const isForbidden = (err) => err.name === 'ForbiddenError';

// ---------- Roles ----------
exports.roles = async (req, res) => {
  res.render('admin/roles', {
    title: 'Roles',
    roles: await roleService.listWithUsage(req.ability),
    protectedRoles: roleService.PROTECTED,
    describeRule,
    msg: req.query.msg,
    error: req.query.error,
  });
};

function renderForm(res, { role, error = null, status = 200 }) {
  const isNew = !role._id;
  res.status(status).render('admin/role-form', {
    title: isNew ? 'New role' : `Edit role: ${role.name}`,
    role,
    isNew,
    action: isNew ? '/admin/roles' : `/admin/roles/${role._id}`,
    locked: !isNew && roleService.PROTECTED.includes(role.name),
    catalog: { actions: ACTIONS, subjects: SUBJECTS },
    error,
  });
}

// Re-show the form with what the admin submitted after a validation error
function submitted(req, extra = {}) {
  let permissions = [];
  try {
    permissions = JSON.parse(req.body.permissions || '[]');
  } catch {}
  return { name: req.body.name, description: req.body.description, permissions, ...extra };
}

exports.newRole = (req, res) => {
  // Start from a role id to clone it, e.g. /admin/roles/new?from=<id>
  if (!req.query.from) return renderForm(res, { role: { name: '', description: '', permissions: [] } });
  roleService.get(req.ability, req.query.from).then(
    (src) => renderForm(res, { role: { name: `${src.name}-copy`, description: src.description, permissions: src.permissions } }),
    () => renderForm(res, { role: { name: '', description: '', permissions: [] } })
  );
};

exports.createRole = async (req, res) => {
  try {
    const role = await roleService.create(req.ability, req.body);
    res.redirect(`/admin/roles?msg=${encodeURIComponent(`Role "${role.name}" created`)}`);
  } catch (err) {
    if (isForbidden(err)) throw err;
    renderForm(res, { role: submitted(req), status: 400, error: err.code === 11000 ? 'A role with that name already exists' : err.message });
  }
};

exports.editRole = async (req, res) => {
  renderForm(res, { role: await roleService.get(req.ability, req.params.id) });
};

exports.updateRole = async (req, res) => {
  try {
    const role = await roleService.update(req.ability, req.params.id, req.body);
    res.redirect(`/admin/roles?msg=${encodeURIComponent(`Role "${role.name}" saved`)}`);
  } catch (err) {
    if (isForbidden(err) || err.status === 404) throw err;
    renderForm(res, { role: submitted(req, { _id: req.params.id }), status: 400, error: err.code === 11000 ? 'A role with that name already exists' : err.message });
  }
};

exports.deleteRole = async (req, res) => {
  try {
    await roleService.remove(req.ability, req.params.id);
    res.redirect('/admin/roles?msg=Role deleted');
  } catch (err) {
    if (isForbidden(err)) throw err;
    res.redirect(`/admin/roles?error=${encodeURIComponent(err.message)}`);
  }
};

// ---------- Users ----------
exports.users = async (req, res) => {
  const [users, roles] = await Promise.all([userService.list(req.ability), roleService.list(req.ability).catch(() => [])]);
  res.render('admin/users', { title: 'Users', users, roles, msg: req.query.msg });
};

exports.assignRoles = async (req, res) => {
  await userService.assignRoles(req.ability, req.params.id, req.body.roles);
  res.redirect('/admin/users?msg=Roles updated');
};
