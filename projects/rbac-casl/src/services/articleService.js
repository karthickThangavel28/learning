const { ForbiddenError, subject } = require('@casl/ability');
const { permittedFieldsOf } = require('@casl/ability/extra');
const { accessibleBy } = require('@casl/mongoose');
const Article = require('../models/Article');
const { HttpError } = require('../utils/errors');

const FIELDS = ['title', 'body', 'published'];

// Keep only the fields this ability may write for the given action
function pickPermitted(ability, action, data, target = 'Article') {
  const allowed = permittedFieldsOf(ability, action, target, { fieldsFrom: (r) => r.fields || FIELDS });
  return Object.fromEntries(Object.entries(data).filter(([k]) => allowed.includes(k)));
}

// The DB query itself is filtered by the user's rules
function list(ability) {
  return Article.find(accessibleBy(ability, 'read').ofType('Article'))
    .populate('authorInfo', 'name email')
    .sort({ createdAt: -1 });
}

async function getForAction(ability, id, action = 'read') {
  const article = await Article.findById(id);
  if (!article) throw new HttpError(404, 'Article not found');
  ForbiddenError.from(ability).throwUnlessCan(action, article);
  return article;
}

async function create(ability, user, data) {
  ForbiddenError.from(ability).throwUnlessCan('create', 'Article');
  const draft = { ...pickPermitted(ability, 'create', data), author: user._id };
  // Re-check with real values (rules may restrict e.g. creating published articles)
  ForbiddenError.from(ability).throwUnlessCan('create', subject('Article', { ...draft, author: user._id.toString() }));
  return Article.create(draft);
}

async function update(ability, id, data) {
  const article = await getForAction(ability, id, 'update');
  const allowed = pickPermitted(ability, 'update', data, article);
  if (!Object.keys(allowed).length) throw new HttpError(403, 'None of the given fields can be updated');
  article.set(allowed);
  return article.save();
}

async function remove(ability, id) {
  const article = await getForAction(ability, id, 'delete');
  await article.deleteOne();
}

module.exports = { list, getForAction, create, update, remove };
