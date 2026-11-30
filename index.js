import * as core from '@actions/core';
import fs from 'node:fs';
import {findTasks} from './lib.js';

async function run() {
  const haystack = JSON.parse(await fs.promises.readFile(core.getInput('haystack', {required: true}), 'utf8'));

  const tasks = findTasks(haystack, {
    key: core.getInput('key', {required: true}),
    needle: core.getInput('needle', {required: true}),
    taskKey: core.getInput('taskKey') || 'tasks',
    attachments: core.getInput('attachments'),
    asString: core.getInput('asString'),
  });

  core.setOutput('filtered', JSON.stringify(tasks));
}

run().catch((error) => core.setFailed(error.message));
