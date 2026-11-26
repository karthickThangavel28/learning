require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB } = require('../src/config/db');
const Role = require('../src/models/Role');
const User = require('../src/models/User');
const Article = require('../src/models/Article');

// Roles live in MongoDB — edit them via /api/roles without redeploying.
const ROLES = [
  {
    name: 'admin',
    description: 'Full access to everything',
    permissions: [{ action: 'manage', subject: 'all' }],
  },
  {
    name: 'editor',
    description: 'Reads all articles, manages own articles, cannot delete published ones',
    permissions: [
      { action: 'read', subject: 'Article' },
      { action: 'create', subject: 'Article' },
      { action: ['update', 'delete'], subject: 'Article', conditions: { author: '${user._id}' } },
      { action: 'delete', subject: 'Article', conditions: { published: true }, inverted: true, reason: 'Published articles cannot be deleted' },
      { action: ['read', 'update'], subject: 'User', conditions: { _id: '${user._id}' } },
    ],
  },
  {
    name: 'viewer',
    description: 'Reads published articles and own profile',
    permissions: [
      { action: 'read', subject: 'Article', conditions: { published: true } },
      { action: 'read', subject: 'User', conditions: { _id: '${user._id}' } },
    ],
  },
];

const USERS = [
  { name: 'Admin', email: 'admin@example.com', password: 'admin123', role: 'admin' },
  { name: 'Editor', email: 'editor@example.com', password: 'editor123', role: 'editor' },
  { name: 'Viewer', email: 'viewer@example.com', password: 'viewer123', role: 'viewer' },
];

(async () => {
  await connectDB();

  const roleIds = {};
  for (const r of ROLES) {
    const role = await Role.findOneAndUpdate({ name: r.name }, r, { upsert: true, returnDocument: 'after' });
    roleIds[r.name] = role._id;
  }

  const users = {};
  for (const u of USERS) {
    let user = await User.findOne({ email: u.email });
    if (!user) user = new User({ name: u.name, email: u.email, password: u.password });
    user.roles = [roleIds[u.role]];
    users[u.role] = await user.save();
  }

  if (!(await Article.countDocuments())) {
    await Article.create([
      { title: 'Published by editor', body: 'Hello world', published: true, author: users.editor._id },
      { title: 'Draft by editor', body: 'WIP', published: false, author: users.editor._id },
      { title: 'Draft by admin', body: 'Secret', published: false, author: users.admin._id },
    ]);
  }

  console.log('Seeded roles:', Object.keys(roleIds).join(', '));
  console.table(USERS.map(({ email, password, role }) => ({ email, password, role })));
  await mongoose.disconnect();
})().catch(async (e) => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
