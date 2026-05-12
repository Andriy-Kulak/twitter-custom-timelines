import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { RadarConfig } from "./types.js";

const sourceDir = dirname(fileURLToPath(import.meta.url));
export const repoRoot = resolve(sourceDir, "..");
export const defaultConfigPath = resolve(repoRoot, "config", "radar.json");
export const defaultEnvPath = resolve(repoRoot, ".env");

export type DateWindow = {
  fromDate: string;
  toDate: string;
};

export function loadEnvFile(path = defaultEnvPath): void {
  let contents: string;
  try {
    contents = readFileSync(path, "utf8");
  } catch {
    return;
  }

  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;

    const [rawKey, ...rawValue] = line.split("=");
    const key = rawKey.trim();
    const value = rawValue.join("=").trim().replace(/^['"]|['"]$/g, "");
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

export function loadConfig(path = defaultConfigPath): RadarConfig {
  return JSON.parse(readFileSync(path, "utf8")) as RadarConfig;
}

export function resolveWindow(lookbackDays: number): DateWindow {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - lookbackDays);

  return {
    fromDate: toDateString(start),
    toDate: toDateString(today)
  };
}

export function getModel(): string {
  return process.env.XAI_MODEL ?? "grok-4.3";
}

export function getBaseUrl(): string {
  return (process.env.XAI_BASE_URL ?? "https://api.x.ai/v1").replace(/\/+$/, "");
}

function toDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}
