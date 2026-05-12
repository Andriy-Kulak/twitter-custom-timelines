# Agent Guide

This repo is public. Never commit secrets, local run outputs, raw API responses, `.env`, `.env.local`, or anything containing API keys.

## Project

`twitter-custom-timelines` generates custom X/Twitter discovery reports using the xAI Responses API with the `x_search` tool. The current editorial target is an anti-slop radar for AI marketing, AI video generation, growth automation, Claude Code, Codex, and agent workflows.

## Rules

- Keep the runtime TypeScript-first. Source lives in `src/`; compiled output goes to ignored `dist/`.
- Use Node built-ins where reasonable. Avoid adding dependencies unless they remove real complexity.
- Treat `config/radar.json` as the main product/taste surface.
- Keep prompts strict about concrete evidence, view counts, and rejecting generic AI content.
- Preserve the safety filters: candidates need evidence posts with `min_view_count` or higher.
- Before pushing, run `npm run check`, `npm run build`, and `npm run dry-run`.
- For real API tests, use `.env.local` only and do not commit generated `runs/` output.

## Commands

```bash
npm install
npm run build
node dist/cli.js run --dry-run
node dist/cli.js run --env .env.local --min-views 1000
```
