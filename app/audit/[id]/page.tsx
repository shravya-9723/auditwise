"use client";

import type { AuditRecord } from "@/lib/audit-report";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, BadgeDollarSign, FileText, ShieldCheck, Users } from "lucide-react";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

type ReportState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "not-found" }
  | { status: "ready"; audit: AuditRecord };

export default function ShareableAuditPage() {
  const params = useParams<{ id: string }>();
  const reportId = params.id;
  const [reportState, setReportState] = useState<ReportState>({ status: "loading" });
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(true);

  useEffect(() => {
    if (!reportId) {
      return;
    }

    const fetchAudit = async () => {
      try {
        const { data, error } = await supabase
          .from("audits")
          .select(
            "id, team_size, use_case, tools, recommendations, monthly_spend, annual_spend, potential_savings, created_at"
          )
          .eq("id", reportId)
          .maybeSingle();

        if (error) {
          console.error("Failed to fetch audit report:", error);
          setReportState({
            status: "error",
            message: "We couldn't load this audit report right now.",
          });
          return;
        }

        if (!data) {
          setReportState({ status: "not-found" });
          return;
        }

        setReportState({ status: "ready", audit: data as AuditRecord });
      } catch (error) {
        console.error("Unexpected audit fetch error:", error);
        setReportState({
          status: "error",
          message: "We couldn't load this audit report right now.",
        });
      }
    };

    fetchAudit();
  }, [reportId]);

  useEffect(() => {
    if (reportState.status !== "ready") {
      return;
    }

    const fetchSummary = async () => {
      setSummaryLoading(true);

      try {
        const response = await fetch("/api/audit-summary", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            monthly_spend: reportState.audit.monthly_spend,
            annual_spend: reportState.audit.annual_spend,
            potential_savings: reportState.audit.potential_savings,
            recommendations: reportState.audit.recommendations,
          }),
        });

        const data = (await response.json()) as { summary?: string };
        setSummary(data.summary || "");
      } catch (error) {
        console.error("Failed to fetch audit summary:", error);
        setSummary("");
      } finally {
        setSummaryLoading(false);
      }
    };

    fetchSummary();
  }, [reportState]);

  if (reportState.status === "loading") {
    if (!reportId) {
      return (
        <main className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#f7fbff_45%,#f5f7ff_100%)] px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-2xl font-semibold text-slate-950">Unable to load audit report</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Missing audit report ID.
            </p>
          </div>
        </main>
      );
    }

    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#f7fbff_45%,#f5f7ff_100%)] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm text-slate-500">Loading audit report...</p>
        </div>
      </main>
    );
  }

  if (reportState.status === "not-found") {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#f7fbff_45%,#f5f7ff_100%)] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-950">Audit report not found</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            This shareable report link does not match a saved audit.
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

  if (reportState.status === "error") {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,#f8fafc_0%,#f7fbff_45%,#f5f7ff_100%)] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-950">Unable to load audit report</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">{reportState.message}</p>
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

  const { audit } = reportState;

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
                  Audit Report
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                  Review this saved AI spend audit and share the report using this URL.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Team Size</p>
                <h2 className="text-3xl font-semibold text-slate-950">{audit.team_size}</h2>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-600">Use case: {audit.use_case}</p>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                <BadgeDollarSign className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Monthly Spend</p>
                <h2 className="text-3xl font-semibold text-slate-950">
                  {formatCurrency(audit.monthly_spend)}
                </h2>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-700">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Potential Savings</p>
                <h2 className="text-3xl font-semibold text-slate-950">
                  {formatCurrency(audit.potential_savings)}
                </h2>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-600">
              Estimated annual spend: {formatCurrency(audit.annual_spend)}
            </p>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-12">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-950">AI Audit Summary</h2>
                <p className="text-sm text-slate-500">
                  A concise summary generated from this saved audit report.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              {summaryLoading ? (
                <p className="text-sm text-slate-500">Generating summary...</p>
              ) : (
                <p className="text-sm leading-7 text-slate-700">
                  {summary || "Summary unavailable. Review the recommendations below."}
                </p>
              )}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-12">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">Tool Entries</h2>
              <p className="mt-1 text-sm text-slate-500">
                Saved tool data from this audit report.
              </p>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {audit.tools.map((tool, index) => (
                <article
                  key={`${tool.tool}-${tool.plan}-${index}`}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                >
                  <p className="text-sm font-semibold text-slate-950">{tool.tool}</p>
                  <div className="mt-3 grid gap-2 text-sm text-slate-600">
                    <p>Plan: {tool.plan}</p>
                    <p>Seats: {tool.seats}</p>
                    <p>Monthly spend: {formatCurrency(tool.monthlySpend)}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-12">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Recommendations</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Cost reduction opportunities saved with this report.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700">
                {audit.recommendations.length} recommendations
              </div>
            </div>

            <div className="mt-6 grid gap-4">
              {audit.recommendations.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                  No optimization issues were detected for this audit.
                </div>
              ) : (
                audit.recommendations.map((recommendation, index) => (
                  <article
                    key={`${recommendation.tool}-${recommendation.currentPlan}-${recommendation.recommendedPlan}-${index}`}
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
                          Recommended Action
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
