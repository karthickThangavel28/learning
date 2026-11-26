const router = require('express').Router();
const { requireAuth } = require('../../middleware/auth');
const { authorize } = require('../../middleware/authorize');
const auth = require('../../controllers/api/authController');
const articles = require('../../controllers/api/articleController');
const roles = require('../../controllers/api/roleController');
const users = require('../../controllers/api/userController');

router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.get('/auth/me', requireAuth, auth.me);

router.get('/articles', articles.index);
router.get('/articles/:id', articles.show);
router.post('/articles', requireAuth, articles.create);
router.patch('/articles/:id', requireAuth, articles.update);
router.delete('/articles/:id', requireAuth, articles.destroy);

router.get('/roles/catalog', requireAuth, authorize('read', 'Role'), roles.catalog);
router.get('/roles', requireAuth, roles.index);
router.get('/roles/:id', requireAuth, roles.show);
router.post('/roles', requireAuth, roles.create);
router.patch('/roles/:id', requireAuth, roles.update);
router.delete('/roles/:id', requireAuth, roles.destroy);

router.get('/users', requireAuth, users.index);
router.put('/users/:id/roles', requireAuth, users.assignRoles);

router.use((req, res) => res.status(404).json({ message: 'Not found' }));

module.exports = router;
