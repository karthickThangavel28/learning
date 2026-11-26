const articles = require('../../services/articleService');

// HTML checkboxes are absent when unchecked
const formData = (body) => ({ title: body.title, body: body.body, published: body.published === 'on' });

exports.index = async (req, res) => {
  res.render('articles/index', { title: 'Articles', articles: await articles.list(req.ability), msg: req.query.msg });
};

exports.newForm = (req, res) => {
  res.render('articles/form', { title: 'New article', article: {}, action: '/articles', error: null });
};

exports.create = async (req, res) => {
  try {
    await articles.create(req.ability, req.user, formData(req.body));
    res.redirect('/?msg=Article created');
  } catch (err) {
    if (err.status === 403 || err.name === 'ForbiddenError') throw err;
    res.status(400).render('articles/form', { title: 'New article', article: req.body, action: '/articles', error: err.message });
  }
};

exports.editForm = async (req, res) => {
  const article = await articles.getForAction(req.ability, req.params.id, 'update');
  res.render('articles/form', { title: 'Edit article', article, action: `/articles/${article._id}`, error: null });
};

exports.update = async (req, res) => {
  await articles.update(req.ability, req.params.id, formData(req.body));
  res.redirect('/?msg=Article updated');
};

exports.destroy = async (req, res) => {
  await articles.remove(req.ability, req.params.id);
  res.redirect('/?msg=Article deleted');
};
