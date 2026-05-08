"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, BadgeDollarSign, ShieldCheck } from "lucide-react";
import type { AuditInput, AuditResult, AuditToolEntry, SupportedTool } from "@/lib/audit";
import { runAudit } from "@/lib/audit";

type UseCase = "Coding" | "Writing" | "Research" | "Data Analysis" | "Mixed";

type StoredTool = {
  id: number;
  tool: SupportedTool;
  plan: string;
  monthlySpend: string;
  seats: string;
};

type StoredForm = {
  teamSize: string;
  primaryUseCase: UseCase;
  tools: StoredTool[];
};

const STORAGE_KEY = "auditwise-onboarding";

function toNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function normalizeForm(form: StoredForm): AuditInput {
  const tools: AuditToolEntry[] = form.tools.map((tool) => ({
    tool: tool.tool,
    plan: tool.plan,
    monthlySpend: toNumber(tool.monthlySpend),
    seats: toNumber(tool.seats),
  }));

  return {
    teamSize: toNumber(form.teamSize),
    tools,
  };
}

export default function ResultsPage() {
  const [result, setResult] = useState<AuditResult | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        const parsed = JSON.parse(saved) as StoredForm;
        const auditResult = runAudit(normalizeForm(parsed));
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setResult(auditResult);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }

    setIsReady(true);
  }, []);

  if (!isReady) {
    return <main className="min-h-screen bg-slate-50" />;
  }

  if (!result) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-900">No audit data found</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Start from the onboarding page, add your tools, and then generate your
            audit report.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to audit setup
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#f7fbff_45%,#f5f7ff_100%)] px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-4 lg:grid-cols-12">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-12">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to setup
                </Link>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                  Audit Results
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  Review your current AI software spend and the clearest opportunities
                  to reduce waste.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                <BadgeDollarSign className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Monthly Spend</p>
                <h2 className="text-3xl font-semibold text-slate-950">
                  {formatCurrency(result.totalMonthlySpend)}
                </h2>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
            <p className="text-sm text-slate-500">Estimated Annual Spend</p>
            <h2 className="mt-3 text-3xl font-semibold text-slate-950">
              {formatCurrency(result.estimatedAnnualSpend)}
            </h2>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Potential Savings</p>
                <h2 className="text-3xl font-semibold text-slate-950">
                  {formatCurrency(result.totalPotentialSavings)}
                </h2>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-12">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">
                  Recommendations
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Actionable suggestions generated from your actual tool entries.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
                {result.recommendations.length} recommendations
              </div>
            </div>

            <div className="mt-6 grid gap-4">
              {result.recommendations.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                  No optimization issues were detected from the current inputs.
                </div>
              ) : (
                result.recommendations.map((recommendation) => (
                  <article
                    key={`${recommendation.tool}-${recommendation.currentPlan}-${recommendation.recommendedPlan}`}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                  >
                    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr_180px] lg:items-start">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          Current Tool + Plan
                        </p>
                        <h3 className="mt-2 text-lg font-semibold text-slate-950">
                          {recommendation.tool} - {recommendation.currentPlan}
                        </h3>
                        <p className="mt-3 text-sm leading-6 text-slate-600">
                          {recommendation.reason}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          Recommended Plan
                        </p>
                        <p className="mt-2 text-sm font-medium text-slate-900">
                          {recommendation.recommendedPlan}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <p className="text-xs uppercase tracking-wide text-slate-500">
                          Estimated Savings
                        </p>
                        <p className="mt-2 text-2xl font-semibold text-slate-950">
                          {formatCurrency(recommendation.estimatedSavings)}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">per month</p>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
