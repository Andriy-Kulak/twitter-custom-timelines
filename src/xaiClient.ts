import { radarSchema } from "./schema.js";
import type { XAIResponse } from "./types.js";

export class XAIError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "XAIError";
  }
}

export class XAIClient {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl = "https://api.x.ai/v1"
  ) {}

  async createRadar(args: {
    model: string;
    systemPrompt: string;
    userPrompt: string;
    fromDate: string;
    toDate: string;
    excludedXHandles?: string[];
    enableImageUnderstanding: boolean;
    enableVideoUnderstanding: boolean;
  }): Promise<XAIResponse> {
    const tool: Record<string, unknown> = {
      type: "x_search",
      from_date: args.fromDate,
      to_date: args.toDate,
      enable_image_understanding: args.enableImageUnderstanding,
      enable_video_understanding: args.enableVideoUnderstanding
    };

    if (args.excludedXHandles?.length) {
      tool.excluded_x_handles = args.excludedXHandles.slice(0, 10);
    }

    return this.postJson("/responses", {
      model: args.model,
      input: [
        { role: "system", content: args.systemPrompt },
        { role: "user", content: args.userPrompt }
      ],
      tools: [tool],
      text: {
        format: {
          type: "json_schema",
          name: "custom_timeline_radar",
          schema: radarSchema,
          strict: true
        }
      }
    });
  }

  private async postJson(path: string, body: unknown): Promise<XAIResponse> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    const text = await response.text();
    if (!response.ok) {
      throw new XAIError(`xAI API request failed with HTTP ${response.status}: ${text}`);
    }

    return JSON.parse(text) as XAIResponse;
  }
}

export function extractOutputText(response: XAIResponse): string {
  if (typeof response.output_text === "string") {
    return response.output_text;
  }

  const chunks: string[] = [];
  for (const item of response.output ?? []) {
    for (const content of item.content ?? []) {
      if (typeof content.text === "string") {
        chunks.push(content.text);
      }
    }
  }

  return chunks.join("\n").trim();
}
