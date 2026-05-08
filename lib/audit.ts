export type SupportedTool =
  | "ChatGPT"
  | "Claude"
  | "Cursor"
  | "Gemini"
  | "GitHub Copilot";

export interface AuditToolEntry {
  tool: SupportedTool;
  plan: string;
  monthlySpend: number;
  seats: number;
}

export interface AuditInput {
  teamSize: number;
  tools: AuditToolEntry[];
}

export interface AuditRecommendation {
  tool: SupportedTool;
  currentPlan: string;
  recommendedPlan: string;
  estimatedSavings: number;
  reason: string;
}

export interface AuditResult {
  totalMonthlySpend: number;
  estimatedAnnualSpend: number;
  totalPotentialSavings: number;
  recommendations: AuditRecommendation[];
}

const cheaperPlanByTool: Record<SupportedTool, string> = {
  ChatGPT: "ChatGPT Plus",
  Claude: "Claude Pro",
  Cursor: "Cursor Pro",
  Gemini: "Gemini Advanced",
  "GitHub Copilot": "GitHub Copilot Individual",
};

function roundCurrency(value: number) {
  return Math.round(value * 100) / 100;
}

function createRecommendation(
  tool: SupportedTool,
  currentPlan: string,
  recommendedPlan: string,
  estimatedSavings: number,
  reason: string
): AuditRecommendation {
  return {
    tool,
    currentPlan,
    recommendedPlan,
    estimatedSavings: roundCurrency(estimatedSavings),
    reason,
  };
}

function addRecommendation(
  recommendations: AuditRecommendation[],
  recommendation: AuditRecommendation
) {
  const exists = recommendations.some(
    (item) =>
      item.tool === recommendation.tool &&
      item.currentPlan === recommendation.currentPlan &&
      item.recommendedPlan === recommendation.recommendedPlan &&
      item.reason === recommendation.reason
  );

  if (!exists) {
    recommendations.push(recommendation);
  }
}

export function runAudit(input: AuditInput): AuditResult {
  const recommendations: AuditRecommendation[] = [];

  input.tools.forEach((entry) => {
    const normalizedPlan = entry.plan.toLowerCase();
    const safeSeats = entry.seats > 0 ? entry.seats : 1;
    const spendPerSeat = entry.monthlySpend / safeSeats;
    const cheaperPlan = cheaperPlanByTool[entry.tool];

    const isEnterpriseOrBusiness =
      normalizedPlan.includes("enterprise") || normalizedPlan.includes("business");

    if (entry.seats <= 2 && isEnterpriseOrBusiness) {
      const savings = Math.min(entry.monthlySpend * 0.67, Math.max(entry.monthlySpend - 100, 60));

      addRecommendation(
        recommendations,
        createRecommendation(
          entry.tool,
          entry.plan,
          cheaperPlan,
          savings,
          "Enterprise plans are typically unnecessary for tiny teams and usually cost more than the current seat count justifies."
        )
      );
    }

    if (entry.seats <= 2 && normalizedPlan.includes("team")) {
      const savings = Math.min(entry.monthlySpend * 0.5, Math.max(entry.monthlySpend - 80, 40));

      addRecommendation(
        recommendations,
        createRecommendation(
          entry.tool,
          entry.plan,
          cheaperPlan,
          savings,
          "Small teams usually do not benefit enough from collaboration features to justify a Team plan."
        )
      );
    }

    if (entry.seats > 0 && spendPerSeat > 100) {
      const savings = Math.max(entry.monthlySpend * 0.15, 25);

      addRecommendation(
        recommendations,
        createRecommendation(
          entry.tool,
          entry.plan,
          `Review ${entry.tool} plan usage`,
          savings,
          `This tool is costing ${roundCurrency(spendPerSeat)} per seat each month, which suggests inefficient plan selection or unused premium capacity.`
        )
      );
    }

    if (entry.monthlySpend > 500) {
      const savings = Math.max(entry.monthlySpend * 0.18, 75);

      addRecommendation(
        recommendations,
        createRecommendation(
          entry.tool,
          entry.plan,
          `Audit ${entry.tool} enterprise licensing`,
          savings,
          "Monthly spend above $500 warrants a licensing review to check for oversized plans, unused seats, or avoidable premium features."
        )
      );
    }
  });

  const hasChatGPT = input.tools.some((tool) => tool.tool === "ChatGPT");
  const hasClaude = input.tools.some((tool) => tool.tool === "Claude");

  if (hasChatGPT && hasClaude) {
    const chatGptSpend = input.tools
      .filter((tool) => tool.tool === "ChatGPT")
      .reduce((total, tool) => total + tool.monthlySpend, 0);
    const claudeSpend = input.tools
      .filter((tool) => tool.tool === "Claude")
      .reduce((total, tool) => total + tool.monthlySpend, 0);
    const smallerSpend = Math.min(chatGptSpend, claudeSpend);
    const savings = Math.max(smallerSpend * 0.35, 30);

    recommendations.push(
      createRecommendation(
        "ChatGPT",
        "ChatGPT + Claude",
        "Consolidate writing and research workflows",
        savings,
        "ChatGPT and Claude can overlap heavily for writing and research work, which may create duplicate software spend."
      )
    );
  }

  const hasCursor = input.tools.some((tool) => tool.tool === "Cursor");
  const hasGitHubCopilot = input.tools.some((tool) => tool.tool === "GitHub Copilot");

  if (hasCursor && hasGitHubCopilot) {
    const cursorSpend = input.tools
      .filter((tool) => tool.tool === "Cursor")
      .reduce((total, tool) => total + tool.monthlySpend, 0);
    const copilotSpend = input.tools
      .filter((tool) => tool.tool === "GitHub Copilot")
      .reduce((total, tool) => total + tool.monthlySpend, 0);
    const smallerSpend = Math.min(cursorSpend, copilotSpend);
    const savings = Math.max(smallerSpend * 0.4, 20);

    recommendations.push(
      createRecommendation(
        "Cursor",
        "Cursor + GitHub Copilot",
        "Evaluate whether both coding tools are required",
        savings,
        "Cursor and GitHub Copilot can overlap for AI-assisted coding, so teams often do not need both at full scale."
      )
    );
  }

  recommendations.sort((first, second) => second.estimatedSavings - first.estimatedSavings);

  const totalMonthlySpend = roundCurrency(
    input.tools.reduce((total, tool) => total + tool.monthlySpend, 0)
  );
  const totalPotentialSavings = roundCurrency(
    recommendations.reduce((total, recommendation) => total + recommendation.estimatedSavings, 0)
  );

  return {
    totalMonthlySpend,
    estimatedAnnualSpend: roundCurrency(totalMonthlySpend * 12),
    totalPotentialSavings,
    recommendations,
  };
}
