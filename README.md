# Twitter Custom Timelines

Generate custom X/Twitter discovery reports with the xAI API.

The default config builds an anti-slop radar for emerging voices in AI marketing, AI video generation, growth automation, Claude Code, Codex, and agent workflows. It uses xAI's Responses API with `x_search`, applies a concrete-evidence rubric, filters by minimum view count, and writes both JSON and Markdown output.

## Setup

```bash
npm install
cp .env.example .env.local
```

Add your xAI key to `.env.local`:

```bash
XAI_API_KEY=your_key_here
```

`.env.local` is ignored by git.

## Run

```bash
npm run build
node dist/cli.js run --env .env.local
```

Useful options:

```bash
node dist/cli.js run --env .env.local --lookback-days 7 --max-candidates 10
node dist/cli.js run --env .env.local --min-views 2500
node dist/cli.js run --dry-run
```

Each run writes to `runs/<timestamp>/`:

```text
radar.json
report.md
raw_response.json
raw_output.txt
```

`runs/` is ignored except for `runs/.gitkeep`.

## Configure

Edit `config/radar.json` to change the timeline brief, topics, rejection patterns, trusted reference handles, lookback window, candidate count, and minimum view count.

The most important quality knob is:

```json
"min_view_count": 1000
```

## Cost Estimate

```bash
node dist/cli.js estimate-cost --x-search-calls 30 --input-tokens 300000 --output-tokens 20000
```

Defaults use the xAI pricing assumptions current when this tool was created:

- `grok-4.3`: $1.25 / 1M input tokens
- `grok-4.3`: $2.50 / 1M output tokens
- `x_search`: $5 / 1k calls

## Safety

This is a public repo. Do not commit `.env.local`, raw run output, API keys, or private prompts/data.
