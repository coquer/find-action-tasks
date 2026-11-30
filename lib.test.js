import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {findTasks, parseAttachment} from './lib.js';

const haystack = JSON.parse(fs.readFileSync(new URL('./haystack.json', import.meta.url)));
const opts = {key: 'service', needle: 'organization', taskKey: 'tasks', attachments: '', asString: ''};

test('finds tasks by key', () => {
  assert.deepEqual(findTasks(haystack, opts).map((t) => t.name), ['build', 'test']);
  assert.throws(() => findTasks(haystack, {...opts, needle: 'nope'}), /No item/);
  assert.throws(() => findTasks(haystack, {...opts, taskKey: 'missing'}), /No tasks/);
});

test('parseAttachment', () => {
  assert.deepEqual(parseAttachment('null|env|prod'), ['null', 'env', 'prod']);
  assert.deepEqual(parseAttachment('with|cmd|make|a+b|c'), ['with', 'cmd', ['make', 'a', 'b', 'c']]);
  assert.deepEqual(parseAttachment('null|flag'), ['null', 'flag', '']);
});

test('attachments create missing locations and do not mutate input', () => {
  const tasks = findTasks(haystack, {...opts, attachments: 'with|env|prod;null|tag|v1'});
  assert.deepEqual(tasks[0].with, {env: 'prod'});
  assert.equal(tasks[0].tag, 'v1');
  assert.equal(haystack[0].tasks[0].with, undefined);
});

test('asString encodes only existing fields', () => {
  const [task] = findTasks(haystack, {...opts, attachments: 'null|args|a|b', asString: 'args,missing'});
  assert.equal(task.args, '["a","b"]');
  assert.ok(!('missing' in task));
});
