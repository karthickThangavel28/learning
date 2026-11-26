const authService = require('../../services/authService');

const COOKIE = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 24 * 60 * 60 * 1000,
};

// Only allow local redirects after login
const safeNext = (n) => (typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') ? n : '/');

exports.loginForm = (req, res) => {
  if (req.user) return res.redirect('/');
  res.render('login', { title: 'Log in', error: null, email: '', next: safeNext(req.query.next) });
};

exports.login = async (req, res) => {
  try {
    const { token } = await authService.login(req.body);
    res.cookie('token', token, COOKIE).redirect(safeNext(req.body.next));
  } catch (err) {
    res.status(401).render('login', { title: 'Log in', error: err.message, email: req.body.email, next: safeNext(req.body.next) });
  }
};

exports.registerForm = (req, res) => res.render('register', { title: 'Sign up', error: null, values: {} });

exports.register = async (req, res) => {
  try {
    const { token } = await authService.register(req.body);
    res.cookie('token', token, COOKIE).redirect('/?msg=Welcome!');
  } catch (err) {
    const message = err.code === 11000 ? 'That email is already registered' : err.message;
    res.status(400).render('register', { title: 'Sign up', error: message, values: req.body });
  }
};

exports.logout = (req, res) => res.clearCookie('token').redirect('/login');

exports.me = (req, res) => res.render('me', { title: 'My permissions', rules: req.ability.rules });
