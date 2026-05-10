import type { AuditRecommendation, AuditToolEntry } from "@/lib/audit";

export type AuditUseCase = "Coding" | "Writing" | "Research" | "Data Analysis" | "Mixed";

export interface AuditRecord {
  id: string;
  team_size: number;
  use_case: AuditUseCase;
  tools: AuditToolEntry[];
  recommendations: AuditRecommendation[];
  monthly_spend: number;
  annual_spend: number;
  potential_savings: number;
  created_at?: string | null;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function buildFallbackAuditSummary(audit: Pick<
  AuditRecord,
  "monthly_spend" | "annual_spend" | "potential_savings" | "recommendations"
>) {
  if (audit.recommendations.length === 0) {
    return `This audit shows ${formatCurrency(audit.monthly_spend)} in monthly AI software spend, or ${formatCurrency(audit.annual_spend)} per year. No clear optimization issues were detected from the current inputs, so the stack appears reasonably aligned with current usage.`;
  }

  const topRecommendation = audit.recommendations[0];

  return `This team is currently spending ${formatCurrency(audit.monthly_spend)} per month on AI tools, or ${formatCurrency(audit.annual_spend)} annually. AuditWise estimates up to ${formatCurrency(audit.potential_savings)} in potential monthly savings, led by ${topRecommendation.recommendedPlan.toLowerCase()} for ${topRecommendation.tool}.`;
}
