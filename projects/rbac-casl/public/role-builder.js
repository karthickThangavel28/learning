// Dynamic permission-rule builder for the role form.
(function () {
  const { catalog, permissions } = JSON.parse(document.getElementById('role-data').textContent);
  const list = document.getElementById('rules');
  const tpl = document.getElementById('rule-tpl');
  const empty = document.getElementById('no-rules');
  const form = document.getElementById('role-form');

  const $ = (row, k) => row.querySelector(`[data-k="${k}"]`);
  const el = (tag, props = {}, text) => Object.assign(document.createElement(tag), props, text != null ? { textContent: text } : {});

  function chip(name, value, checked) {
    const label = el('label', { className: 'chip' });
    label.append(el('input', { type: 'checkbox', name: '', value, checked }), document.createTextNode(' ' + value));
    return label;
  }

  function fillSubjectDependent(row, rule) {
    const subj = $(row, 'subject').value;
    const def = catalog.subjects[subj];

    // Conditions: presets for this subject + custom
    const scope = $(row, 'scope');
    scope.replaceChildren(el('option', { value: '' }, subj === 'all' ? 'All records' : `All ${def.label.toLowerCase()}`));
    for (const [key, p] of Object.entries(def.presets)) scope.append(el('option', { value: key }, p.label));
    scope.append(el('option', { value: '__custom' }, 'Custom condition…'));

    let selected = '';
    if (rule?.conditions && Object.keys(rule.conditions).length) {
      const json = JSON.stringify(rule.conditions);
      selected = Object.keys(def.presets).find((k) => JSON.stringify(def.presets[k].conditions) === json) || '__custom';
      if (selected === '__custom') $(row, 'custom').value = JSON.stringify(rule.conditions, null, 2);
    }
    scope.value = selected;

    // Fields
    const fields = $(row, 'fields');
    const chosen = [].concat(rule?.fields || []);
    fields.replaceChildren(...def.fields.map((f) => chip('field', f, chosen.includes(f))));
    $(row, 'fields-wrap').open = chosen.length > 0;

    // "Everything" can't have conditions or fields
    $(row, 'scope-wrap').hidden = subj === 'all';
    $(row, 'fields-wrap').hidden = subj === 'all' || !def.fields.length;
    update(row);
  }

  function readRule(row) {
    const subject = $(row, 'subject').value;
    const rule = {
      inverted: $(row, 'effect').value === 'deny',
      action: [...$(row, 'actions').querySelectorAll('input:checked')].map((i) => i.value),
      subject,
    };
    if (subject !== 'all') {
      const scope = $(row, 'scope').value;
      if (scope === '__custom') {
        const text = $(row, 'custom').value.trim();
        if (text) rule.conditions = JSON.parse(text); // may throw; caught by validate()
      } else if (scope) {
        rule.conditions = catalog.subjects[subject].presets[scope].conditions;
      }
      const fields = [...$(row, 'fields').querySelectorAll('input:checked')].map((i) => i.value);
      if (fields.length) rule.fields = fields;
    }
    return rule;
  }

  function describe(rule) {
    const def = catalog.subjects[rule.subject];
    const scope = rule.conditions
      ? Object.values(def.presets).find((p) => JSON.stringify(p.conditions) === JSON.stringify(rule.conditions))?.label.toLowerCase() ||
        'where ' + JSON.stringify(rule.conditions)
      : '';
    return `${rule.inverted ? 'Cannot' : 'Can'} ${rule.action.join(', ') || '…'} ${def.label}` +
      (scope ? ` — ${scope}` : '') + (rule.fields ? ` (fields: ${rule.fields.join(', ')})` : '');
  }

  function update(row) {
    const isCustom = $(row, 'scope').value === '__custom';
    $(row, 'custom-wrap').hidden = !isCustom;
    const n = $(row, 'fields').querySelectorAll('input:checked').length;
    $(row, 'fields-count').textContent = n ? `(${n} selected)` : '(all fields)';
    row.classList.toggle('deny', $(row, 'effect').value === 'deny');
    const err = $(row, 'error');
    try {
      $(row, 'preview').textContent = describe(readRule(row));
      err.hidden = true;
    } catch {
      $(row, 'preview').textContent = '';
      err.textContent = 'Custom condition is not valid JSON';
      err.hidden = false;
    }
  }

  function addRule(rule = { action: [], subject: 'Article' }) {
    const row = tpl.content.firstElementChild.cloneNode(true);
    $(row, 'effect').value = rule.inverted ? 'deny' : 'allow';

    const subject = $(row, 'subject');
    for (const [key, def] of Object.entries(catalog.subjects)) subject.append(el('option', { value: key }, def.label));
    subject.value = catalog.subjects[rule.subject] ? rule.subject : 'Article';

    const actions = [].concat(rule.action || []);
    $(row, 'actions').append(...catalog.actions.map((a) => chip('action', a, actions.includes(a))));

    subject.addEventListener('change', () => fillSubjectDependent(row, null));
    row.addEventListener('input', () => update(row));
    row.addEventListener('change', () => update(row));
    $(row, 'remove').addEventListener('click', () => { row.remove(); refreshEmpty(); });

    list.append(row);
    fillSubjectDependent(row, rule);
    refreshEmpty();
    return row;
  }

  const refreshEmpty = () => (empty.hidden = list.children.length > 0);

  document.getElementById('add-rule').addEventListener('click', () => {
    const row = addRule();
    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
    $(row, 'subject').focus();
  });

  form.addEventListener('submit', (e) => {
    const rules = [];
    let firstBad = null;
    for (const row of list.children) {
      const err = $(row, 'error');
      try {
        const rule = readRule(row);
        if (!rule.action.length) throw new Error('Pick at least one action');
        rules.push(rule);
        err.hidden = true;
      } catch (ex) {
        err.textContent = ex instanceof SyntaxError ? 'Custom condition is not valid JSON' : ex.message;
        err.hidden = false;
        firstBad = firstBad || row;
      }
    }
    if (firstBad) {
      e.preventDefault();
      firstBad.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    document.getElementById('permissions').value = JSON.stringify(rules);
  });

  permissions.forEach((p) => addRule(p));
  refreshEmpty();
})();
