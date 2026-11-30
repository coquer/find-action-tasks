# find-action-tasks

Finds one item in a JSON list and outputs its tasks, optionally adding fields to each task.

## Usage

```yaml
- id: tasks
  uses: coquer/find-action-tasks@v1.4.0
  with:
    haystack: ./haystack.json
    key: service
    needle: organization
    attachments: 'null|env|prod'

# later: strategy.matrix.include: ${{ fromJSON(steps.tasks.outputs.filtered) }}
```

`haystack.json`:

```json
[{ "service": "organization", "tasks": [{ "name": "build" }, { "name": "test" }] }]
```

## Inputs

| Name | Default | Description |
|------|---------|-------------|
| `haystack` | required | Path to the JSON array file |
| `key` | required | Field used to find the item |
| `needle` | required | Value the field must equal |
| `taskKey` | `tasks` | Field holding the tasks array |
| `attachments` | | `location\|key\|value` entries split by `;`, added to every task |
| `asString` | | Comma-separated task fields to JSON-encode as strings |

Attachments:

- `null|env|prod` sets `task.env = "prod"`.
- `with|env|prod` sets `task.with.env = "prod"`.
- Two or more values give an array, with later values also split on `+`: `null|cmd|make|a+b` gives `["make","a","b"]`.

## Output

`filtered`: the tasks as a JSON array.

## Development

```sh
npm ci
npm test         # lint + unit tests
npm run package  # build dist/
```

Pushes to `master` rebuild and commit `dist/` automatically.
