"use client";

import {
  Amount,
  Badge,
  Body,
  H1,
  H2,
  H3,
} from "@/components/common/Typography";

const spendingHighlights = [
  {
    category: "Essentials",
    amount: 820,
    trend: "-4%",
    note: "Groceries stabilized",
  },
  {
    category: "Housing",
    amount: 1350,
    trend: "0%",
    note: "Rent steady",
  },
  {
    category: "Lifestyle",
    amount: 410,
    trend: "+6%",
    note: "More dining out",
  },
];

const reportCards = [
  {
    title: "Savings Rate",
    value: 0.22,
    description: "22% of income saved",
  },
  {
    title: "Monthly Burn",
    value: 2640,
    description: "Average monthly expenses",
  },
  {
    title: "Budget Utilization",
    value: 0.78,
    description: "78% of budget used",
  },
];

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <H1 className="mb-2">Analytics & Reports</H1>
          <Body className="text-lavender-600">
            Review trends, run reports, and export your budget insights.
          </Body>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {reportCards.map((card) => (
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
              <Badge variant="new">May 2026</Badge>
            </div>
            <div className="h-60 rounded-2xl bg-linear-to-br from-peach-100 via-pink-100 to-lavender-100 flex items-center justify-center">
              <Body className="text-slate-600">
                Spending trend chart coming soon
              </Body>
            </div>
          </section>

          <section className="card">
            <H2 className="mb-4">Category Highlights</H2>
            <div className="space-y-3">
              {spendingHighlights.map((item) => (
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
                      variant={item.trend.startsWith("-") ? "active" : "medium"}
                    >
                      {item.note}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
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
