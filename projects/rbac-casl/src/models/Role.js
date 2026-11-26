const { Schema, model } = require('mongoose');

// One CASL rule stored in MongoDB.
// conditions may contain placeholders like "${user._id}" that are filled in at runtime.
const permissionSchema = new Schema(
  {
    action: { type: Schema.Types.Mixed, required: true },   // 'read' | ['read','update'] | 'manage'
    subject: { type: Schema.Types.Mixed, required: true },  // 'Article' | 'all'
    fields: { type: [String], default: undefined },         // optional field-level restriction
    conditions: { type: Schema.Types.Mixed },               // optional Mongo-style query
    inverted: { type: Boolean, default: false },            // true => "cannot"
    reason: String,
  },
  { _id: false }
);

const roleSchema = new Schema(
  {
    name: {
      type: String, required: true, unique: true, lowercase: true, trim: true,
      match: [/^[a-z0-9_-]{2,32}$/, 'Role name: 2-32 chars, letters, numbers, - or _'],
    },
    description: { type: String, trim: true, default: '' },
    permissions: { type: [permissionSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = model('Role', roleSchema);
