const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Role = require('../models/Role');
const { HttpError } = require('../utils/errors');

const signToken = (user) =>
  jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });

const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

// Public sign-up always gets the default "viewer" role
async function register({ name, email, password }) {
  const viewer = await Role.findOne({ name: 'viewer' });
  const user = await User.create({ name, email, password, roles: viewer ? [viewer._id] : [] });
  return { user, token: signToken(user) };
}

async function login({ email, password }) {
  const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
  if (!user || !user.active || !(await user.comparePassword(password || ''))) {
    throw new HttpError(401, 'Invalid email or password');
  }
  return { user, token: signToken(user) };
}

async function findSessionUser(userId) {
  const user = await User.findById(userId).populate('roles');
  return user && user.active ? user : null;
}

module.exports = { register, login, verifyToken, findSessionUser };
