import type { RadarResult } from "./types.js";

export function dryRunResult(fromDate: string, toDate: string): RadarResult {
  const today = new Date().toISOString().slice(0, 10);

  return {
    run_date: today,
    window: {
      from_date: fromDate,
      to_date: toDate
    },
    summary: "Dry run sample: the real run will use xAI X Search to discover non-slop operators and return cited evidence posts.",
    candidates: [
      {
        handle: "@example_operator",
        display_name: "Example Operator",
        niche: "AI video ad variant systems",
        why_interesting: "Shares concrete creative testing loops with prompts, generated clips, and iteration notes instead of generic AI tool lists.",
        follow_reason: "Good model for how to turn AI video generation into repeatable growth experiments.",
        evidence_posts: [
          {
            url: "https://x.com/example_operator/status/0000000000000000000",
            summary: "Shows a workflow for generating 20 video hooks, scoring them, and turning winners into ad variants.",
            signal: "Concrete workflow with implementation artifacts.",
            view_count: 2400
          }
        ],
        minimum_observed_views: 2400,
        emergence_score: 0.82,
        anti_slop_score: 0.93,
        confidence: 0.72,
        red_flags: []
      }
    ],
    rejected_patterns: [
      {
        pattern: "Generic AI tool roundups",
        reason: "They do not demonstrate original implementation, taste, or useful experiments."
      }
    ]
  };
}
