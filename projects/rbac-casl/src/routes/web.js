const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const auth = require('../controllers/web/authController');
const articles = require('../controllers/web/articleController');
const admin = require('../controllers/web/adminController');

router.get('/login', auth.loginForm);
router.post('/login', auth.login);
router.get('/register', auth.registerForm);
router.post('/register', auth.register);
router.post('/logout', auth.logout);
router.get('/me', requireAuth, auth.me);

router.get('/', articles.index);
router.get('/articles/new', requireAuth, authorize('create', 'Article'), articles.newForm);
router.post('/articles', requireAuth, articles.create);
router.get('/articles/:id/edit', requireAuth, articles.editForm);
router.post('/articles/:id', requireAuth, articles.update);
router.post('/articles/:id/delete', requireAuth, articles.destroy);

router.get('/admin/roles', requireAuth, authorize('read', 'Role'), admin.roles);
router.get('/admin/roles/new', requireAuth, authorize('create', 'Role'), admin.newRole);
router.post('/admin/roles', requireAuth, admin.createRole);
router.get('/admin/roles/:id/edit', requireAuth, authorize('update', 'Role'), admin.editRole);
router.post('/admin/roles/:id', requireAuth, admin.updateRole);
router.post('/admin/roles/:id/delete', requireAuth, admin.deleteRole);

router.get('/admin/users', requireAuth, authorize('assign', 'Role'), admin.users);
router.post('/admin/users/:id/roles', requireAuth, admin.assignRoles);

module.exports = router;
