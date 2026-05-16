import type { Metadata } from "next";
import Link from "next/link";
import {
  Amount,
  AmountLarge,
  Badge,
  Body,
  H1,
  H2,
  H3,
} from "@/components/common/Typography";

export const metadata: Metadata = {
  title: "Dashboard - Budget Candy",
  description: "Your personal budget dashboard",
};
export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const kpiCards = [
    {
      title: "Total Assets",
      value: 125400,
      change: "+2.4%",
      variant: "income" as const,
    },
    {
      title: "Total Debt",
      value: 45200,
      change: "-1.2%",
      variant: "debt" as const,
    },
    {
      title: "Net Worth",
      value: 80200,
      change: "+3.1%",
      variant: "savings" as const,
    },
    {
      title: "Savings",
      value: 18350,
      change: "+$420",
      variant: "savings" as const,
    },
  ];

  const recentTransactions = [
    {
      label: "Paycheck",
      category: "Income",
      date: "May 6, 2026",
      amount: 4200,
      variant: "income" as const,
      status: "Cleared",
    },
    {
      label: "Grocery Market",
      category: "Essentials",
      date: "May 5, 2026",
      amount: -168.2,
      variant: "expense" as const,
      status: "Cleared",
    },
    {
      label: "Student Loan",
      category: "Debt",
      date: "May 4, 2026",
      amount: -320,
      variant: "debt" as const,
      status: "Scheduled",
    },
    {
      label: "Vacation Fund",
      category: "Savings",
      date: "May 3, 2026",
      amount: 150,
      variant: "savings" as const,
      status: "Cleared",
    },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <H1 className="mb-2">Welcome back, Candy Saver</H1>
            <Body className="text-lavender-600">
              Here is your latest financial snapshot and activity highlights.
            </Body>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="btn-primary" href="/accounts">
              Add Account
            </Link>
            <Link className="btn-secondary" href="/expenses">
              Add Expense
            </Link>
            <Link className="btn-ghost" href="/income">
              Add Income
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
          {kpiCards.map((card) => (
            <div key={card.title} className="kpi-card border-l-0">
              <H3 className="mb-3">{card.title}</H3>
              <AmountLarge value={card.value} variant={card.variant} />
              <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                <Badge variant="new">Monthly</Badge>
                <span>{card.change} from last month</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-10">
          <section className="card xl:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <H2>Recent Transactions</H2>
              <Link className="btn-ghost" href="/expenses">
                View All
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm text-slate-700">
                <thead>
                  <tr className="text-left text-slate-500">
                    <th className="pb-3">Item</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-100">
                  {recentTransactions.map((tx) => (
                    <tr key={tx.label} className="h-12">
                      <td className="font-semibold text-slate-800">
                        {tx.label}
                      </td>
                      <td className="text-slate-500">{tx.category}</td>
                      <td className="text-slate-500">{tx.date}</td>
                      <td>
                        <Badge
                          variant={
                            tx.status === "Cleared" ? "active" : "inactive"
                          }
                        >
                          {tx.status}
                        </Badge>
                      </td>
                      <td className="text-right">
                        <Amount
                          value={Math.abs(tx.amount)}
                          variant={tx.variant}
                          symbol={tx.amount < 0 ? "-$" : "$"}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <H2 className="mb-4">Quick Actions</H2>
            <div className="grid gap-3">
              <Link className="btn-primary" href="/savings">
                Add Savings Goal
              </Link>
              <Link className="btn-secondary" href="/debt">
                Track Debt Payment
              </Link>
              <Link className="btn-ghost" href="/gic">
                Add GIC Investment
              </Link>
              <Link className="btn-ghost" href="/settings">
                Update Preferences
              </Link>
            </div>
          </section>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="card">
            <H2 className="mb-4">Expense vs Budget</H2>
            <div className="h-52 rounded-2xl bg-linear-to-br from-pink-100 via-lavender-100 to-mint-100 flex items-center justify-center">
              <Body className="text-slate-600">
                Chart coming soon (Phase 3.1)
              </Body>
            </div>
          </section>

          <section className="card">
            <H2 className="mb-4">Net Worth Trend</H2>
            <div className="h-52 rounded-2xl bg-linear-to-br from-lavender-100 via-pink-100 to-peach-100 flex items-center justify-center">
              <Body className="text-slate-600">
                Chart coming soon (Phase 3.1)
              </Body>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
