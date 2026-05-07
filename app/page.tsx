"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Plus, ReceiptText, Trash2, Users } from "lucide-react";

type UseCase = "Coding" | "Writing" | "Research" | "Data Analysis" | "Mixed";
type ToolName = "ChatGPT" | "Claude" | "Cursor" | "Gemini" | "GitHub Copilot";

type Tool = {
  id: number;
  tool: ToolName;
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

const toolOptions: ToolName[] = [
  "ChatGPT",
  "Claude",
  "Cursor",
  "Gemini",
  "GitHub Copilot",
];

const planOptions: Record<ToolName, string[]> = {
  ChatGPT: ["Free", "Plus", "Team", "Enterprise"],
  Claude: ["Pro", "Team", "Enterprise"],
  Cursor: ["Pro", "Business", "Enterprise"],
  Gemini: ["Advanced", "Business", "Enterprise"],
  "GitHub Copilot": ["Individual", "Business", "Enterprise"],
};

function createTool(id: number): Tool {
  return {
    id,
    tool: "ChatGPT",
    plan: planOptions.ChatGPT[2],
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

export default function Home() {
  const [form, setForm] = useState<FormState>(defaultForm);
  const [isReady, setIsReady] = useState(false);
  const [reportMessage, setReportMessage] = useState(
    "Fill in your team details and generate a simple audit summary."
  );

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

  const monthlySpend = form.tools.reduce((total, item) => {
    return total + toNumber(item.monthlySpend);
  }, 0);

  const annualSpend = monthlySpend * 12;
  const toolCount = form.tools.length;
  const nextId = form.tools.reduce((max, item) => Math.max(max, item.id), 0) + 1;

  const addTool = () => {
    const tool = createTool(nextId);

    setForm((current) => ({
      ...current,
      tools: [...current.tools, tool],
    }));
  };

  const removeTool = (id: number) => {
    setForm((current) => ({
      ...current,
      tools: current.tools.filter((tool) => tool.id !== id),
    }));
  };

  const updateTool = (id: number, field: keyof Tool, value: string | number) => {
    setForm((current) => ({
      ...current,
      tools: current.tools.map((tool) => {
        if (tool.id !== id) {
          return tool;
        }

        if (field === "tool") {
          const nextTool = value as ToolName;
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

  const handleGenerateReport = () => {
    const estimatedSavings = monthlySpend * 0.248;

    setReportMessage(
      `Estimated monthly savings: ${formatCurrency(estimatedSavings)} across ${toolCount} tools.`
    );
  };

  if (!isReady) {
    return <main className="min-h-screen bg-slate-50" />;
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#f7fbff_45%,#f5f7ff_100%)] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-4 lg:grid-cols-12">
          <section className="rounded-3xl border border-slate-200 bg-[linear-gradient(135deg,#ffffff_0%,#f8fbff_55%,#f6f8ff_100%)] p-6 shadow-sm lg:col-span-12">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <p className="text-sm font-medium text-slate-500">AuditWise</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                  AI Spend Audit
                </h1>
                <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
                  Cross-platform analysis of license utilization and seat redundancy.
                  Optimize your stack by identifying hidden waste across your primary AI
                  tools.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Efficiency Score
                  </p>
                  <p className="mt-2 text-2xl font-semibold">94/100</p>
                  <p className="mt-1 text-sm text-amber-600">Optimization Recommended</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Average Savings
                  </p>
                  <p className="mt-2 text-2xl font-semibold">24.8%</p>
                  <p className="mt-1 text-sm text-slate-600">Average teams save per month</p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#fbfdff_100%)] p-6 shadow-sm lg:col-span-7">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Team Information</h2>
                <p className="text-sm text-slate-500">
                  Basic details for your audit.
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

          <section className="rounded-3xl border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fbff_100%)] p-6 shadow-sm lg:col-span-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Live Summary</p>
                <h2 className="text-lg font-semibold">Current Spend</h2>
              </div>
              <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                <ReceiptText className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-6 grid gap-4">
              <div className="rounded-2xl border border-slate-200 bg-[linear-gradient(135deg,#0f172a_0%,#1e293b_100%)] p-5 text-white">
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  Estimated Monthly Spend
                </p>
                <p className="mt-3 text-3xl font-semibold">{formatCurrency(monthlySpend)}</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Annual Spend
                  </p>
                  <p className="mt-2 text-2xl font-semibold">
                    {formatCurrency(annualSpend)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Tools Added
                  </p>
                  <p className="mt-2 text-2xl font-semibold">{toolCount}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#fbfcff_100%)] p-6 shadow-sm lg:col-span-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold">AI Tools</h2>
                <p className="text-sm text-slate-500">
                  Add the tools your team currently pays for.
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
                <article
                  key={tool.id}
                  className="rounded-2xl border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">Tool setup</h3>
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
                        onChange={(event) =>
                          updateTool(tool.id, "tool", event.target.value)
                        }
                        className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                      >
                        {toolOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="space-y-2">
                        <span className="text-sm font-medium text-slate-700">Plan</span>
                        <select
                          value={tool.plan}
                          onChange={(event) =>
                            updateTool(tool.id, "plan", event.target.value)
                          }
                          className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                        >
                          {planOptions[tool.tool].map((plan) => (
                            <option key={plan} value={plan}>
                              {plan}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-2">
                        <span className="text-sm font-medium text-slate-700">Seats</span>
                        <input
                          type="number"
                          min="0"
                          value={tool.seats}
                          onChange={(event) =>
                            updateTool(tool.id, "seats", event.target.value)
                          }
                          className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-slate-400"
                        />
                      </label>
                    </div>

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
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#fcfcff_100%)] p-6 shadow-sm lg:col-span-4">
            <h2 className="text-lg font-semibold">Insights</h2>
            <div className="mt-4 space-y-3">
              <div className="rounded-2xl border border-slate-200 bg-[linear-gradient(135deg,#f8fafc_0%,#f5f7ff_100%)] p-4 text-sm text-slate-700">
                Cursor Business may be oversized for small teams
              </div>
              <div className="rounded-2xl border border-slate-200 bg-[linear-gradient(135deg,#f8fafc_0%,#f7fbff_100%)] p-4 text-sm text-slate-700">
                Potential duplicate AI spend detected
              </div>
              <div className="rounded-2xl border border-slate-200 bg-[linear-gradient(135deg,#f8fafc_0%,#f6f8ff_100%)] p-4 text-sm text-slate-700">
                Teams with similar stacks often reduce spend by 18% to 31%
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-[linear-gradient(135deg,#0f172a_0%,#162033_55%,#243b53_100%)] p-6 text-white shadow-sm lg:col-span-12">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm text-slate-300">Ready for the next step?</p>
                <h2 className="mt-1 text-2xl font-semibold">Generate Audit Report</h2>
              </div>

              <div className="flex w-full max-w-xl flex-col gap-3 lg:items-end">
                <button
                  type="button"
                  onClick={handleGenerateReport}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 lg:w-auto"
                >
                  Generate Audit Report
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p className="text-sm text-slate-300">{reportMessage}</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
