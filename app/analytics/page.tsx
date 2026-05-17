"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Amount,
  Badge,
  Body,
  H1,
  H2,
  H3,
} from "@/components/common/Typography";
import { useAuthStore } from "@/lib/authStore";
import { expenseQueries, incomeQueries } from "@/lib/db.queries";
import { supabase } from "@/lib/supabase";

type Highlight = {
  category: string;
  amount: number;
  trend: string;
  note: string;
};

type ReportCard = {
  title: string;
  value: number;
  description: string;
};

const getMonthYearLabel = (year: number, month: number) => {
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
};

const getPreviousMonth = (year: number, month: number) => {
  if (month === 1) return { year: year - 1, month: 12 };
  return { year, month: month - 1 };
};

const buildTotalsByCategory = (
  entries: Array<{
    amount?: number | null;
    expense_items?: Array<{
      expense_categories?: Array<{ category_name?: string | null }>;
    }> | null;
  }>,
) => {
  return entries.reduce<Record<string, number>>((acc, entry) => {
    const categoryName =
      entry.expense_items?.[0]?.expense_categories?.[0]?.category_name ??
      "Uncategorized";
    acc[categoryName] = (acc[categoryName] ?? 0) + (entry.amount ?? 0);
    return acc;
  }, {});
};

export default function AnalyticsPage() {
  const user = useAuthStore((state) => state.user);
  const [reportCards, setReportCards] = useState<ReportCard[]>([]);
  const [spendingHighlights, setSpendingHighlights] = useState<Highlight[]>([]);
  const [monthLabel, setMonthLabel] = useState("--");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadAnalytics = async () => {
      if (!user) {
        if (isMounted) {
          setReportCards([]);
          setSpendingHighlights([]);
          setIsLoading(false);
        }
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        const previous = getPreviousMonth(currentYear, currentMonth);

        setMonthLabel(getMonthYearLabel(currentYear, currentMonth));

        const [incomeTotal, expenseTotal] = await Promise.all([
          incomeQueries.getMonthlyIncomeTotal(
            user.id,
            currentYear,
            currentMonth,
          ),
          expenseQueries.getMonthlyExpenseTotal(
            user.id,
            currentYear,
            currentMonth,
          ),
        ]);

        const savingsRate = incomeTotal
          ? (incomeTotal - expenseTotal) / incomeTotal
          : 0;
        const budgetUtilization = incomeTotal ? expenseTotal / incomeTotal : 0;

        const { data: currentEntries } = await supabase
          .from("expense_entries")
          .select("amount, expense_items(expense_categories(category_name))")
          .eq("user_id", user.id)
          .eq("year", currentYear)
          .eq("month", currentMonth);

        const { data: previousEntries } = await supabase
          .from("expense_entries")
          .select("amount, expense_items(expense_categories(category_name))")
          .eq("user_id", user.id)
          .eq("year", previous.year)
          .eq("month", previous.month);

        const currentTotals = buildTotalsByCategory(currentEntries || []);
        const previousTotals = buildTotalsByCategory(previousEntries || []);

        const highlights = Object.entries(currentTotals)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([category, amount]) => {
            const previousAmount = previousTotals[category] ?? 0;
            const delta = amount - previousAmount;
            const trend =
              previousAmount === 0
                ? "New"
                : `${delta >= 0 ? "+" : ""}${(
                    (delta / previousAmount) *
                    100
                  ).toFixed(0)}%`;
            const note =
              previousAmount === 0
                ? "New this month"
                : delta >= 0
                  ? "Up vs last month"
                  : "Down vs last month";
            return { category, amount, trend, note };
          });

        if (!isMounted) return;

        setReportCards([
          {
            title: "Savings Rate",
            value: savingsRate,
            description: `${(savingsRate * 100).toFixed(0)}% of income saved`,
          },
          {
            title: "Monthly Burn",
            value: expenseTotal,
            description: "Total expenses this month",
          },
          {
            title: "Budget Utilization",
            value: budgetUtilization,
            description: `${(budgetUtilization * 100).toFixed(0)}% of income used`,
          },
        ]);
        setSpendingHighlights(highlights);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load analytics from Supabase.";
        if (isMounted) setError(message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadAnalytics();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const reportCardsList = useMemo(() => reportCards, [reportCards]);
  const highlightList = useMemo(() => spendingHighlights, [spendingHighlights]);

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <H1 className="mb-2">Analytics & Reports</H1>
          <Body className="text-lavender-600">
            Review trends, run reports, and export your budget insights.
          </Body>
        </div>

        {!user && (
          <div className="mb-6 rounded-2xl border-2 border-peach-200 bg-peach-50 p-4">
            <Body className="text-peach-700">
              Sign in to see analytics from Supabase.
            </Body>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-2xl border-2 border-peach-200 bg-peach-50 p-4">
            <Body className="text-peach-700">{error}</Body>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {reportCardsList.map((card) => (
            <div key={card.title} className="kpi-card border-l-0">
              <H3 className="mb-2">{card.title}</H3>
              {card.title === "Savings Rate" ? (
                <Body className="text-slate-700 text-xl font-semibold">
                  {(card.value * 100).toFixed(0)}%
                </Body>
              ) : (
                <Amount value={card.value} variant="savings" />
              )}
              <Body className="text-slate-500 mt-2">{card.description}</Body>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="card lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <H2>Spending Analysis</H2>
              <Badge variant="new">{monthLabel}</Badge>
            </div>
            <div className="h-60 rounded-2xl bg-linear-to-br from-peach-100 via-pink-100 to-lavender-100 flex items-center justify-center">
              <Body className="text-slate-600">
                Spending trend chart coming soon
              </Body>
            </div>
          </section>

          <section className="card">
            <H2 className="mb-4">Category Highlights</H2>
            {isLoading ? (
              <Body className="text-slate-500">Loading highlights...</Body>
            ) : (
              <div className="space-y-3">
                {highlightList.length === 0 ? (
                  <Body className="text-slate-500">
                    No category highlights yet.
                  </Body>
                ) : (
                  highlightList.map((item) => (
                    <div
                      key={item.category}
                      className="rounded-2xl border border-pink-100 bg-pink-50/60 p-3"
                    >
                      <div className="flex items-center justify-between text-sm text-slate-600">
                        <span>{item.category}</span>
                        <span>{item.trend}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <Amount value={item.amount} variant="expense" />
                        <Badge
                          variant={
                            item.trend.startsWith("-")
                              ? "active"
                              : item.trend === "New"
                                ? "new"
                                : "medium"
                          }
                        >
                          {item.note}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </section>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <section className="card">
            <H2 className="mb-4">Savings Rate Over Time</H2>
            <div className="h-52 rounded-2xl bg-linear-to-br from-mint-100 via-lavender-100 to-pink-100 flex items-center justify-center">
              <Body className="text-slate-600">
                Savings rate chart coming soon
              </Body>
            </div>
          </section>
          <section className="card">
            <H2 className="mb-4">Report Exports</H2>
            <Body className="text-slate-600 mb-4">
              Generate and export reports for any custom date range.
            </Body>
            <div className="flex flex-wrap gap-3">
              <button className="btn-primary" type="button">
                Export CSV
              </button>
              <button className="btn-secondary" type="button">
                Export PDF
              </button>
              <button className="btn-ghost" type="button">
                Schedule Report
              </button>
            </div>
          </section>
        </div>

        <section className="card mt-6">
          <H2 className="mb-4">Custom Date Range</H2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label htmlFor="range-start">Start Date</label>
              <input
                id="range-start"
                className="input-field mt-2"
                type="date"
              />
            </div>
            <div>
              <label htmlFor="range-end">End Date</label>
              <input id="range-end" className="input-field mt-2" type="date" />
            </div>
            <div className="flex items-end">
              <button className="btn-primary w-full" type="button">
                Run Report
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
