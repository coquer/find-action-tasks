// Parses one attachment "location|key|arg..." into [location, key, value].
// One arg gives a string; several give [cmd, ...rest split on "+"].
export function parseAttachment(attachment) {
  const [location, key, ...args] = attachment.split('|');
  const value = args.length > 1
    ? [args[0], ...args.slice(1).flatMap((arg) => arg.split('+').filter(Boolean))]
    : args[0] ?? '';
  return [location, key, value];
}

// Returns the tasks of the item whose `key` equals `needle`, with attachments
// applied and the `asString` fields JSON-encoded. Input is not mutated.
export function findTasks(haystack, {key, needle, taskKey, attachments, asString}) {
  if (!Array.isArray(haystack)) throw new Error('Haystack must be a JSON array');

  const match = haystack.find((item) => String(item[key]) === needle);
  if (!match) throw new Error(`No item with ${key} = "${needle}"`);

  const tasks = match[taskKey];
  if (!Array.isArray(tasks) || tasks.length === 0) throw new Error(`No tasks found under "${taskKey}"`);

  const parsed = attachments.split(';').filter(Boolean).map(parseAttachment);
  const stringFields = asString.split(',').map((s) => s.trim()).filter(Boolean);

  return tasks.map((original) => {
    const task = structuredClone(original);
    for (const [location, field, value] of parsed) {
      const target = location === 'null' ? task : (task[location] ??= {});
      target[field] = structuredClone(value);
    }
    for (const field of stringFields) {
      if (field in task) task[field] = JSON.stringify(task[field]);
    }
    return task;
  });
}
