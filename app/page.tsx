"use client";

import { runAudit, type AuditInput, type AuditToolEntry, type SupportedTool } from "@/lib/audit";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Plus, ReceiptText, Trash2, Users } from "lucide-react";

type UseCase = "Coding" | "Writing" | "Research" | "Data Analysis" | "Mixed";

type Tool = {
  id: number;
  tool: SupportedTool;
  plan: string;
  monthlySpend: string;
  seats: string;
};

type FormState = {
  teamSize: string;
  primaryUseCase: UseCase;
  tools: Tool[];
};

const STORAGE_KEY = "auditwise-onboarding";

const useCases: UseCase[] = [
  "Coding",
  "Writing",
  "Research",
  "Data Analysis",
  "Mixed",
];

const toolOptions: SupportedTool[] = [
  "ChatGPT",
  "Claude",
  "Cursor",
  "Gemini",
  "GitHub Copilot",
];

const planOptions: Record<SupportedTool, string[]> = {
  ChatGPT: ["Plus", "Team", "Enterprise"],
  Claude: ["Pro", "Team", "Enterprise"],
  Cursor: ["Pro", "Business"],
  Gemini: ["Advanced", "Business"],
  "GitHub Copilot": ["Individual", "Business"],
};

function createTool(id: number): Tool {
  return {
    id,
    tool: "ChatGPT",
    plan: planOptions.ChatGPT[0],
    monthlySpend: "420",
    seats: "12",
  };
}

const defaultForm: FormState = {
  teamSize: "14",
  primaryUseCase: "Mixed",
  tools: [createTool(1), createTool(2)],
};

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

function normalizeForm(form: FormState): AuditInput {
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

export default function Home() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(defaultForm);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        const parsed = JSON.parse(saved) as FormState;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setForm(parsed);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }

    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
  }, [form, isReady]);

  const monthlySpend = form.tools.reduce((total, item) => total + toNumber(item.monthlySpend), 0);
  const annualSpend = monthlySpend * 12;
  const toolCount = form.tools.length;
  const nextId = form.tools.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  const auditResult = runAudit(normalizeForm(form));

  const addTool = () => {
    setForm((current) => ({
      ...current,
      tools: [...current.tools, createTool(nextId)],
    }));
  };

  const removeTool = (id: number) => {
    setForm((current) => ({
      ...current,
      tools: current.tools.filter((tool) => tool.id !== id),
    }));
  };

  const updateTool = (id: number, field: keyof Tool, value: string) => {
    setForm((current) => ({
      ...current,
      tools: current.tools.map((tool) => {
        if (tool.id !== id) {
          return tool;
        }

        if (field === "tool") {
          const nextTool = value as SupportedTool;

          return {
            ...tool,
            tool: nextTool,
            plan: planOptions[nextTool][0],
          };
        }

        return {
          ...tool,
          [field]: value,
        };
      }),
    }));
  };

  const handleGenerateReport = async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form));

    try {
      const { data, error } = await supabase
        .from("audits")
        .insert({
          team_size: toNumber(form.teamSize),
          use_case: form.primaryUseCase,
          tools: normalizeForm(form).tools,
          recommendations: auditResult.recommendations,
          monthly_spend: auditResult.totalMonthlySpend,
          annual_spend: auditResult.estimatedAnnualSpend,
          potential_savings: auditResult.totalPotentialSavings,
        })
        .select("id")
        .single();

      if (error) {
        console.error("Failed to insert audit:", error);
        router.push("/results");
      } else {
        console.log("Audit inserted successfully:", data);
        router.push(`/audit/${data.id}`);
      }
    } catch (error) {
      console.error("Unexpected audit insert error:", error);
      router.push("/results");
    }
  };

  if (!isReady) {
    return <main className="min-h-screen bg-slate-50" />;
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#f7fbff_45%,#f5f7ff_100%)] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-4 lg:grid-cols-12">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-12">
            <div className="max-w-3xl">
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                AI Spend Audit
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
                Add your AI tools, plans, seat counts, and spend to generate a real
                software cost audit.
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Team Information</h2>
                <p className="text-sm text-slate-500">
                  Team context used to evaluate plan fit.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Team size</span>
                <input
                  type="number"
                  min="1"
                  value={form.teamSize}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      teamSize: event.target.value,
                    }))
                  }
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Primary use case</span>
                <select
                  value={form.primaryUseCase}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      primaryUseCase: event.target.value as UseCase,
                    }))
                  }
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                >
                  {useCases.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Dynamic Summary</p>
                <h2 className="text-lg font-semibold">Current Spend</h2>
              </div>
              <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                <ReceiptText className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-6 grid gap-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white">
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  Total Monthly Spend
                </p>
                <p className="mt-3 text-3xl font-semibold">{formatCurrency(monthlySpend)}</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Estimated Annual Spend
                  </p>
                  <p className="mt-2 text-2xl font-semibold">
                    {formatCurrency(annualSpend)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Number of Tools Added
                  </p>
                  <p className="mt-2 text-2xl font-semibold">{toolCount}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold">AI Tools</h2>
                <p className="text-sm text-slate-500">
                  Add each AI tool your team currently pays for.
                </p>
              </div>

              <button
                type="button"
                onClick={addTool}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium transition hover:bg-slate-50"
              >
                <Plus className="h-4 w-4" />
                Add tool
              </button>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {form.tools.map((tool) => (
                <article key={tool.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">Tool entry</h3>
                    <button
                      type="button"
                      onClick={() => removeTool(tool.id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-100"
                      aria-label={`Remove ${tool.tool}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 grid gap-4">
                    <label className="space-y-2">
                      <span className="text-sm font-medium text-slate-700">Tool</span>
                      <select
                        value={tool.tool}
                        onChange={(event) => updateTool(tool.id, "tool", event.target.value)}
                        className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                      >
                        {toolOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="space-y-2">
                      <span className="text-sm font-medium text-slate-700">Plan</span>
                      <select
                        value={tool.plan}
                        onChange={(event) => updateTool(tool.id, "plan", event.target.value)}
                        className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                      >
                        {planOptions[tool.tool].map((plan) => (
                          <option key={plan} value={plan}>
                            {plan}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-2">
                        <span className="text-sm font-medium text-slate-700">Seats</span>
                        <input
                          type="number"
                          min="0"
                          value={tool.seats}
                          onChange={(event) => updateTool(tool.id, "seats", event.target.value)}
                          className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                        />
                      </label>

                      <label className="space-y-2">
                        <span className="text-sm font-medium text-slate-700">Monthly spend</span>
                        <input
                          type="number"
                          min="0"
                          value={tool.monthlySpend}
                          onChange={(event) =>
                            updateTool(tool.id, "monthlySpend", event.target.value)
                          }
                          className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                        />
                      </label>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
            <div>
              <h2 className="text-lg font-semibold">Recommendations</h2>
              <p className="mt-1 text-sm text-slate-500">
                Recommendations based only on the data you entered.
              </p>
            </div>

            <div className="mt-4 grid gap-3">
              {auditResult.recommendations.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  No recommendations yet. Add tool, plan, seat, and spend details to
                  generate an audit.
                </div>
              ) : (
                auditResult.recommendations.map((recommendation) => (
                  <article
                    key={`${recommendation.tool}-${recommendation.currentPlan}-${recommendation.recommendedPlan}`}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <p className="text-sm font-semibold text-slate-900">
                      {recommendation.tool} - {recommendation.currentPlan}
                    </p>
                    <p className="mt-2 text-sm font-medium text-slate-800">
                      {recommendation.recommendedPlan}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {recommendation.reason}
                    </p>
                    <p className="mt-3 text-sm font-semibold text-emerald-700">
                      Estimated savings: {formatCurrency(recommendation.estimatedSavings)}/month
                    </p>
                  </article>
                ))
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm lg:col-span-12">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-2xl font-semibold">Generate Audit Report</h2>
                <p className="mt-2 text-sm text-slate-300">
                  Save your current inputs and open the full results page.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGenerateReport}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 lg:w-auto"
              >
                Generate Audit Report
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
