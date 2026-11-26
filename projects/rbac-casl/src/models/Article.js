const { Schema, model } = require('mongoose');

const articleSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, default: '' },
    published: { type: Boolean, default: false },
    // Kept as a plain ObjectId so CASL conditions like { author: user._id } keep matching.
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Populate author details into a separate path, leaving `author` untouched for permission checks
articleSchema.virtual('authorInfo', { ref: 'User', localField: 'author', foreignField: '_id', justOne: true });

module.exports = model('Article', articleSchema);
