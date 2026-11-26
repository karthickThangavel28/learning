// Single source of truth for what the role builder offers.
// Add a new model here and it shows up in the admin UI and passes validation.
const ACTIONS = ['manage', 'create', 'read', 'update', 'delete', 'assign'];

const SUBJECTS = {
  all: {
    label: 'Everything',
    fields: [],
    presets: {},
  },
  Article: {
    label: 'Articles',
    fields: ['title', 'body', 'published', 'author'],
    presets: {
      own: { label: 'Own articles', conditions: { author: '${user._id}' } },
      published: { label: 'Published only', conditions: { published: true } },
      drafts: { label: 'Drafts only', conditions: { published: false } },
    },
  },
  User: {
    label: 'Users',
    fields: ['name', 'email', 'roles', 'active'],
    presets: {
      own: { label: 'Own profile', conditions: { _id: '${user._id}' } },
    },
  },
  Role: {
    label: 'Roles',
    fields: ['name', 'description', 'permissions'],
    presets: {},
  },
};

// Human-readable sentence for a stored rule, e.g. "Can update, delete Articles — own articles"
function describeRule(rule) {
  const subjects = [].concat(rule.subject);
  const actions = [].concat(rule.action).join(', ');
  const subj = subjects.map((s) => SUBJECTS[s]?.label || s).join(', ');
  let cond = '';
  if (rule.conditions && Object.keys(rule.conditions).length) {
    const key = JSON.stringify(rule.conditions);
    const preset = subjects.length === 1 &&
      Object.values(SUBJECTS[subjects[0]]?.presets || {}).find((p) => JSON.stringify(p.conditions) === key);
    cond = preset ? preset.label.toLowerCase() : `where ${key}`;
  }
  const fields = rule.fields?.length ? ` (fields: ${[].concat(rule.fields).join(', ')})` : '';
  return `${rule.inverted ? 'Cannot' : 'Can'} ${actions} ${subj}${cond ? ' — ' + cond : ''}${fields}`;
}

module.exports = { ACTIONS, SUBJECTS, describeRule };
