const { packRules } = require('@casl/ability/extra');
const authService = require('../../services/authService');

exports.register = async (req, res) => {
  const { user, token } = await authService.register(req.body);
  res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
};

exports.login = async (req, res) => {
  const { token } = await authService.login(req.body);
  res.json({ token });
};

// Current user + packed CASL rules (a frontend can rebuild the ability with unpackRules)
exports.me = (req, res) => {
  const { _id, name, email, roles } = req.user;
  res.json({ user: { id: _id, name, email, roles: roles.map((r) => r.name) }, rules: packRules(req.ability.rules) });
};
