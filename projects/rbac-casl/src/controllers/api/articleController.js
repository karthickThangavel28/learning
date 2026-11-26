const articles = require('../../services/articleService');

exports.index = async (req, res) => res.json(await articles.list(req.ability));
exports.show = async (req, res) => res.json(await articles.getForAction(req.ability, req.params.id, 'read'));
exports.create = async (req, res) => res.status(201).json(await articles.create(req.ability, req.user, req.body));
exports.update = async (req, res) => res.json(await articles.update(req.ability, req.params.id, req.body));
exports.destroy = async (req, res) => {
  await articles.remove(req.ability, req.params.id);
  res.status(204).end();
};
