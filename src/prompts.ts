import type { RadarConfig } from "./types.js";

export const systemPrompt = `You are an extremely selective research analyst building custom X timelines.

Your job is not to find popular AI influencers. Your job is to find under-discovered operators with taste: people sharing concrete work, workflows, artifacts, screenshots, code, prompts, tests, failures, examples, or original experiments.

Be ruthless about rejecting generic AI content. Do not reward accounts for posting broad AI hype, tool listicles, recycled news, engagement bait, empty threads, or course-funnel content. Prefer evidence that the person actually builds, tests, edits, automates, ships, or learns in public.

Use X Search to gather evidence. Do not invent handles, URLs, citations, view counts, or metrics. If the evidence is weak, exclude the candidate.`;

export function buildUserPrompt(args: {
  config: RadarConfig;
  fromDate: string;
  toDate: string;
  maxCandidates: number;
  minViewCount: number;
}): string {
  const payload = {
    radar_name: args.config.name,
    description: args.config.description,
    topics: args.config.topics,
    must_have_signals: args.config.must_have_signals,
    exclude_patterns: args.config.exclude_patterns,
    trusted_reference_handles: args.config.trusted_reference_handles ?? [],
    window: { from_date: args.fromDate, to_date: args.toDate },
    max_candidates: args.maxCandidates,
    min_view_count: args.minViewCount
  };

  return `Build today's custom X timeline radar.

Use the configuration below as the editorial brief:

${JSON.stringify(payload, null, 2)}

Search strategy:
- Search broadly across the target topics.
- Look for posts that contain concrete artifacts: workflows, screenshots, code, prompts, generated videos, ad variants, repo links, metrics, before/after examples, teardown details, or automation diagrams.
- Look for smaller accounts being referenced, replied to, or amplified by credible operators.
- For each promising account, inspect enough recent posts to decide whether they consistently share useful work or only had one lucky post.
- If a popular account leads you to a smaller account, prefer the smaller account.
- Hard filter: every candidate must have at least one evidence post with ${args.minViewCount}+ views inside the search window. Exclude candidates when the view count is below that threshold or cannot be verified.
- Return numeric view_count values for evidence posts. For example, return 1200 instead of "1.2K".

Scoring:
- anti_slop_score should be high only when the account shows real implementation detail and low generic hype.
- emergence_score should be high when the account appears under-discovered relative to the quality of the work.
- confidence should reflect evidence quality and freshness.

Return only candidates with strong evidence posts from X. Keep the result tight and useful.`;
}
