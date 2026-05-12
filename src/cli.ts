#!/usr/bin/env node
import { mkdirSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";
import {
  defaultConfigPath,
  defaultEnvPath,
  getBaseUrl,
  getModel,
  loadConfig,
  loadEnvFile,
  resolveWindow
} from "./config.js";
import { estimateCost } from "./costs.js";
import { dryRunResult } from "./fixtures.js";
import { buildUserPrompt, systemPrompt } from "./prompts.js";
import { writeRun } from "./storage.js";
import type { RadarResult } from "./types.js";
import { XAIClient, XAIError, extractOutputText } from "./xaiClient.js";

type Options = Record<string, string | boolean>;

async function main(): Promise<void> {
  const [command = "help", ...rest] = process.argv.slice(2);
  const options = parseOptions(rest);

  if (command === "run") {
    await run(options);
    return;
  }

  if (command === "estimate-cost") {
    runCostEstimate(options);
    return;
  }

  if (command === "show-config") {
    showConfig(options);
    return;
  }

  printHelp();
}

async function run(options: Options): Promise<void> {
  const envPath = stringOption(options, "env", defaultEnvPath);
  loadEnvFile(envPath);

  const configPath = stringOption(options, "config", defaultConfigPath);
  const config = loadConfig(configPath);
  const strategy = config.search_strategy ?? {};

  const lookbackDays = numberOption(options, "lookback-days", strategy.lookback_days ?? 14);
  const maxCandidates = numberOption(options, "max-candidates", strategy.max_candidates ?? 12);
  const minViewCount = numberOption(options, "min-views", strategy.min_view_count ?? 1000);
  const window = resolveWindow(lookbackDays);
  const outDir = resolveOutputDir(stringOption(options, "out", "runs"));
  mkdirSync(outDir, { recursive: true });

  if (options["dry-run"] === true) {
    const result = dryRunResult(window.fromDate, window.toDate);
    const runDir = writeRun({ outDir, result });
    console.log(`Dry run complete: ${runDir}`);
    return;
  }

  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing XAI_API_KEY. Copy .env.example to .env.local, add your key, or run with --dry-run.");
  }

  let enableImageUnderstanding = strategy.enable_image_understanding ?? true;
  if (options["no-image-understanding"] === true) enableImageUnderstanding = false;

  let enableVideoUnderstanding = strategy.enable_video_understanding ?? false;
  if (options["video-understanding"] === true) enableVideoUnderstanding = true;

  const userPrompt = buildUserPrompt({
    config,
    fromDate: window.fromDate,
    toDate: window.toDate,
    maxCandidates,
    minViewCount
  });

  const client = new XAIClient(apiKey, getBaseUrl());
  const rawResponse = await client.createRadar({
    model: getModel(),
    systemPrompt,
    userPrompt,
    fromDate: window.fromDate,
    toDate: window.toDate,
    excludedXHandles: config.excluded_x_handles ?? [],
    enableImageUnderstanding,
    enableVideoUnderstanding
  });

  const outputText = extractOutputText(rawResponse);
  const result = parseJsonOutput(outputText);
  const runDir = writeRun({
    outDir,
    result,
    rawResponse,
    rawOutputText: outputText
  });

  console.log(`Radar complete: ${runDir}`);
}

function runCostEstimate(options: Options): void {
  const estimate = estimateCost({
    xSearchCalls: numberOption(options, "x-search-calls", 30),
    inputTokens: numberOption(options, "input-tokens", 300_000),
    outputTokens: numberOption(options, "output-tokens", 20_000)
  });

  console.log(JSON.stringify(estimate, null, 2));
}

function showConfig(options: Options): void {
  const config = loadConfig(stringOption(options, "config", defaultConfigPath));
  console.log(JSON.stringify(config, null, 2));
}

function parseOptions(args: string[]): Options {
  const options: Options = {};

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (!arg.startsWith("--")) continue;

    const name = arg.slice(2);
    const next = args[index + 1];
    if (next && !next.startsWith("--")) {
      options[name] = next;
      index += 1;
    } else {
      options[name] = true;
    }
  }

  return options;
}

function numberOption(options: Options, name: string, fallback: number): number {
  const value = options[name];
  if (typeof value !== "string") return fallback;

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`--${name} must be a number.`);
  }

  return parsed;
}

function stringOption(options: Options, name: string, fallback: string): string {
  const value = options[name];
  return typeof value === "string" ? value : fallback;
}

function resolveOutputDir(path: string): string {
  return isAbsolute(path) ? path : resolve(process.cwd(), path);
}

function parseJsonOutput(outputText: string): RadarResult {
  try {
    return JSON.parse(outputText) as RadarResult;
  } catch {
    const match = outputText.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]) as RadarResult;
    throw new Error("xAI response did not contain parseable JSON.");
  }
}

function printHelp(): void {
  console.log(`Usage:
  tct run [--env .env.local] [--lookback-days 7] [--max-candidates 10] [--min-views 1000] [--dry-run]
  tct estimate-cost [--x-search-calls 30] [--input-tokens 300000] [--output-tokens 20000]
  tct show-config`);
}

main().catch((error: unknown) => {
  if (error instanceof XAIError || error instanceof Error) {
    console.error(error.message);
  } else {
    console.error(error);
  }
  process.exit(1);
});
