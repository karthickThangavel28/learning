const { ForbiddenError } = require('@casl/ability');
const { accessibleBy } = require('@casl/mongoose');
const User = require('../models/User');
const Role = require('../models/Role');
const { HttpError } = require('../utils/errors');

function list(ability) {
  return User.find(accessibleBy(ability, 'read').ofType('User')).populate('roles', 'name').sort({ createdAt: 1 });
}

async function assignRoles(ability, userId, roleNames = []) {
  ForbiddenError.from(ability).throwUnlessCan('assign', 'Role');
  const names = [].concat(roleNames).filter(Boolean);

  const user = await User.findById(userId);
  if (!user) throw new HttpError(404, 'User not found');
  ForbiddenError.from(ability).throwUnlessCan('update', user);

  const roles = await Role.find({ name: { $in: names } });
  if (roles.length !== names.length) throw new HttpError(400, 'Unknown role name');
  user.roles = roles.map((r) => r._id);
  await user.save();
  return user.populate('roles', 'name');
}

module.exports = { list, assignRoles };
