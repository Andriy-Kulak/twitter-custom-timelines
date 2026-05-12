export function estimateCost(args: {
  xSearchCalls: number;
  inputTokens: number;
  outputTokens: number;
  inputPerMillion?: number;
  outputPerMillion?: number;
  xSearchPerThousand?: number;
}): Record<string, number> {
  const inputRate = args.inputPerMillion ?? 1.25;
  const outputRate = args.outputPerMillion ?? 2.5;
  const xSearchRate = args.xSearchPerThousand ?? 5;

  const xSearchCost = (args.xSearchCalls * xSearchRate) / 1000;
  const inputCost = (args.inputTokens * inputRate) / 1_000_000;
  const outputCost = (args.outputTokens * outputRate) / 1_000_000;

  return {
    x_search_cost: xSearchCost,
    input_cost: inputCost,
    output_cost: outputCost,
    total: xSearchCost + inputCost + outputCost
  };
}
