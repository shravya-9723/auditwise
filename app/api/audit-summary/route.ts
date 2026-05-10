import { NextResponse } from "next/server";
import type { AuditRecord } from "@/lib/audit-report";
import { buildFallbackAuditSummary } from "@/lib/audit-report";

type AuditSummaryPayload = Pick<
  AuditRecord,
  "monthly_spend" | "annual_spend" | "potential_savings" | "recommendations"
>;

export async function POST(request: Request) {
  try {
    const audit = (await request.json()) as AuditSummaryPayload;
    const fallbackSummary = buildFallbackAuditSummary(audit);
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ summary: fallbackSummary, source: "template" });
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        max_output_tokens: 140,
        input: [
          {
            role: "system",
            content: [
              {
                type: "input_text",
                text: "Write a short professional AI spend audit summary in 2 sentences. Be factual, conservative, and avoid hype.",
              },
            ],
          },
          {
            role: "user",
            content: [
              {
                type: "input_text",
                text: JSON.stringify(audit),
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      console.error("OpenAI summary request failed:", await response.text());
      return NextResponse.json({ summary: fallbackSummary, source: "template" });
    }

    const data = (await response.json()) as { output_text?: string };
    const summary = data.output_text?.trim() || fallbackSummary;

    return NextResponse.json({ summary, source: "openai" });
  } catch (error) {
    console.error("Audit summary route error:", error);
    return NextResponse.json(
      {
        summary:
          "This audit summary is temporarily unavailable. Review the spend totals and recommendation cards below for the current cost reduction opportunities.",
        source: "fallback",
      },
      { status: 200 }
    );
  }
}
