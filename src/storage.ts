import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { formatReport } from "./report.js";
import type { RadarResult, XAIResponse } from "./types.js";

export function writeRun(args: {
  outDir: string;
  result: RadarResult;
  rawResponse?: XAIResponse;
  rawOutputText?: string;
}): string {
  const runDir = join(args.outDir, timestamp());
  mkdirSync(runDir, { recursive: false });

  writeFileSync(join(runDir, "radar.json"), `${JSON.stringify(args.result, null, 2)}\n`);
  writeFileSync(join(runDir, "report.md"), formatReport(args.result));

  if (args.rawResponse) {
    writeFileSync(join(runDir, "raw_response.json"), `${JSON.stringify(args.rawResponse, null, 2)}\n`);
  }

  if (args.rawOutputText) {
    writeFileSync(join(runDir, "raw_output.txt"), args.rawOutputText);
  }

  return runDir;
}

function timestamp(): string {
  const date = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate())
  ].join("-") + `-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}
