const roles = require('../../services/roleService');
const { ACTIONS, SUBJECTS } = require('../../casl/catalog');

exports.catalog = (req, res) => res.json({ actions: ACTIONS, subjects: SUBJECTS });
exports.index = async (req, res) => res.json(await roles.listWithUsage(req.ability));
exports.show = async (req, res) => res.json(await roles.get(req.ability, req.params.id));
exports.create = async (req, res) => res.status(201).json(await roles.create(req.ability, req.body));
exports.update = async (req, res) => res.json(await roles.update(req.ability, req.params.id, req.body));
exports.destroy = async (req, res) => {
  await roles.remove(req.ability, req.params.id);
  res.status(204).end();
};
