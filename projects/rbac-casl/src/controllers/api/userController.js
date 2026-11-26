const users = require('../../services/userService');

exports.index = async (req, res) => res.json(await users.list(req.ability));
exports.assignRoles = async (req, res) => res.json(await users.assignRoles(req.ability, req.params.id, req.body.roles));
