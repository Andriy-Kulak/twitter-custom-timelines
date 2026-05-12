import type { RadarResult } from "./types.js";

export function formatReport(result: RadarResult): string {
  const lines = [
    `# ${result.run_date} Custom Timeline Radar`,
    "",
    `Window: ${result.window.from_date} to ${result.window.to_date}`,
    "",
    "## Summary",
    "",
    result.summary || "No summary returned.",
    "",
    "## Candidates",
    ""
  ];

  if (result.candidates.length === 0) {
    lines.push("No strong candidates found.", "");
  }

  result.candidates.forEach((candidate, index) => {
    lines.push(
      `### ${index + 1}. ${candidate.display_name} (${candidate.handle})`,
      "",
      `**Niche:** ${candidate.niche}`,
      "",
      `**Why interesting:** ${candidate.why_interesting}`,
      "",
      `**Follow reason:** ${candidate.follow_reason}`,
      "",
      `**Scores:** anti-slop ${candidate.anti_slop_score}, emergence ${candidate.emergence_score}, confidence ${candidate.confidence}, min observed views ${candidate.minimum_observed_views}`,
      "",
      "**Evidence:**"
    );

    for (const post of candidate.evidence_posts) {
      lines.push(`- [${post.url}](${post.url}) - ${post.summary} Views: ${post.view_count}. Signal: ${post.signal}`);
    }

    if (candidate.red_flags.length > 0) {
      lines.push("", `**Red flags:** ${candidate.red_flags.join(", ")}`);
    }

    lines.push("");
  });

  if (result.rejected_patterns.length > 0) {
    lines.push("## Rejected Patterns", "");
    for (const item of result.rejected_patterns) {
      lines.push(`- **${item.pattern}:** ${item.reason}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
