export type RadarConfig = {
  name: string;
  description: string;
  topics: string[];
  must_have_signals: string[];
  exclude_patterns: string[];
  excluded_x_handles?: string[];
  trusted_reference_handles?: string[];
  search_strategy?: {
    lookback_days?: number;
    max_candidates?: number;
    min_view_count?: number;
    enable_image_understanding?: boolean;
    enable_video_understanding?: boolean;
  };
};

export type EvidencePost = {
  url: string;
  summary: string;
  signal: string;
  view_count: number;
};

export type Candidate = {
  handle: string;
  display_name: string;
  niche: string;
  why_interesting: string;
  follow_reason: string;
  evidence_posts: EvidencePost[];
  minimum_observed_views: number;
  emergence_score: number;
  anti_slop_score: number;
  confidence: number;
  red_flags: string[];
};

export type RadarResult = {
  run_date: string;
  window: {
    from_date: string;
    to_date: string;
  };
  summary: string;
  candidates: Candidate[];
  rejected_patterns: Array<{
    pattern: string;
    reason: string;
  }>;
};

export type XAIUsage = {
  input_tokens?: number;
  output_tokens?: number;
  total_tokens?: number;
  cost_in_usd_ticks?: number;
  server_side_tool_usage_details?: {
    x_search_calls?: number;
    web_search_calls?: number;
  };
};

export type XAIResponse = {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      text?: string;
    }>;
  }>;
  usage?: XAIUsage;
  [key: string]: unknown;
};
