export const radarSchema = {
  type: "object",
  additionalProperties: false,
  required: ["run_date", "window", "summary", "candidates", "rejected_patterns"],
  properties: {
    run_date: { type: "string", format: "date" },
    window: {
      type: "object",
      additionalProperties: false,
      required: ["from_date", "to_date"],
      properties: {
        from_date: { type: "string", format: "date" },
        to_date: { type: "string", format: "date" }
      }
    },
    summary: {
      type: "string",
      description: "Short executive summary of the strongest signals found."
    },
    candidates: {
      type: "array",
      maxItems: 30,
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "handle",
          "display_name",
          "niche",
          "why_interesting",
          "follow_reason",
          "evidence_posts",
          "minimum_observed_views",
          "emergence_score",
          "anti_slop_score",
          "confidence",
          "red_flags"
        ],
        properties: {
          handle: { type: "string" },
          display_name: { type: "string" },
          niche: { type: "string" },
          why_interesting: { type: "string" },
          follow_reason: { type: "string" },
          evidence_posts: {
            type: "array",
            minItems: 1,
            maxItems: 5,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["url", "summary", "signal", "view_count"],
              properties: {
                url: { type: "string" },
                summary: { type: "string" },
                signal: {
                  type: "string",
                  description: "Why this post is evidence of concrete work or taste."
                },
                view_count: {
                  type: "integer",
                  minimum: 0,
                  description: "Observed X view count for this evidence post."
                }
              }
            }
          },
          minimum_observed_views: {
            type: "integer",
            minimum: 0,
            description: "Lowest observed view count across the candidate's evidence posts."
          },
          emergence_score: { type: "number", minimum: 0, maximum: 1 },
          anti_slop_score: { type: "number", minimum: 0, maximum: 1 },
          confidence: { type: "number", minimum: 0, maximum: 1 },
          red_flags: {
            type: "array",
            maxItems: 5,
            items: { type: "string" }
          }
        }
      }
    },
    rejected_patterns: {
      type: "array",
      maxItems: 12,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["pattern", "reason"],
        properties: {
          pattern: { type: "string" },
          reason: { type: "string" }
        }
      }
    }
  }
} as const;
