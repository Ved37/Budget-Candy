"use client";

import { useEffect, useMemo, useState } from "react";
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
import { useAuthStore } from "@/lib/authStore";
import { accountQueries, debtQueries, savingsQueries } from "@/lib/db.queries";
import { supabase } from "@/lib/supabase";

type TransactionRow = {
  id: string;
  label: string;
  category: string;
  date: string;
  amount: number;
  variant: "income" | "expense" | "debt" | "savings";
  status: string;
};

const formatDisplayDate = (year: number, month: number) => {
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [totalAssets, setTotalAssets] = useState(0);
  const [totalDebt, setTotalDebt] = useState(0);
  const [netWorth, setNetWorth] = useState(0);
  const [totalSavings, setTotalSavings] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState<
    TransactionRow[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      if (!user) {
        if (isMounted) {
          setTotalAssets(0);
          setTotalDebt(0);
          setNetWorth(0);
          setTotalSavings(0);
          setRecentTransactions([]);
          setIsLoading(false);
        }
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const accounts = await accountQueries.getAccounts(user.id);
        const debts = await debtQueries.getDebts(user.id);
        const savings = await savingsQueries.getTotalSavings(user.id);

        const assets = accounts
          .filter((account) => account.balance >= 0)
          .reduce((sum, account) => sum + (account.balance || 0), 0);
        const accountDebt = accounts
          .filter((account) => account.balance < 0)
          .reduce((sum, account) => sum + Math.abs(account.balance || 0), 0);
        const debtTotal = debts.reduce(
          (sum, debt) => sum + (debt.outstanding_balance || 0),
          0,
        );

        const { data: expenseEntries } = await supabase
          .from("expense_entries")
          .select(
            "id, amount, year, month, expense_items(item_name, expense_categories(category_name))",
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(5);

        const { data: incomeEntries } = await supabase
          .from("income_entries")
          .select(
            "id, amount, year, month, income_sources!inner(user_id, source_name)",
          )
          .eq("income_sources.user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(5);

        const expenseTxs = (expenseEntries || []).map((entry) => {
          const item = entry.expense_items as
            | {
                item_name?: string;
                expense_categories?: Array<{ category_name?: string }>;
              }
            | undefined;
          const categoryName =
            item?.expense_categories?.[0]?.category_name ?? "Expense";
          return {
            id: entry.id,
            label: item?.item_name ?? "Expense",
            category: categoryName,
            date: formatDisplayDate(entry.year, entry.month),
            amount: -Math.abs(entry.amount ?? 0),
            variant: "expense" as const,
            status: "Cleared",
          };
        });

        const incomeTxs = (incomeEntries || []).map((entry) => {
          const source = entry.income_sources as
            | { source_name?: string }
            | undefined;
          return {
            id: entry.id,
            label: source?.source_name ?? "Income",
            category: "Income",
            date: formatDisplayDate(entry.year, entry.month),
            amount: Math.abs(entry.amount ?? 0),
            variant: "income" as const,
            status: "Cleared",
          };
        });

        const combined = [...expenseTxs, ...incomeTxs].sort((a, b) =>
          a.date < b.date ? 1 : -1,
        );

        if (!isMounted) return;

        setTotalAssets(assets);
        setTotalDebt(accountDebt + debtTotal);
        setNetWorth(assets - accountDebt - debtTotal);
        setTotalSavings(savings);
        setRecentTransactions(combined.slice(0, 6));
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load dashboard insights from Supabase.";
        if (isMounted) setError(message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const kpiCards = useMemo(
    () => [
      {
        title: "Total Assets",
        value: totalAssets,
        change: "Current balance",
        variant: "income" as const,
      },
      {
        title: "Total Debt",
        value: totalDebt,
        change: "Outstanding balance",
        variant: "debt" as const,
      },
      {
        title: "Net Worth",
        value: netWorth,
        change: "Assets minus debt",
        variant: "savings" as const,
      },
      {
        title: "Savings",
        value: totalSavings,
        change: "Total savings buckets",
        variant: "savings" as const,
      },
    ],
    [totalAssets, totalDebt, netWorth, totalSavings],
  );

  const displayName =
    user?.user_metadata?.full_name ?? user?.email ?? "Candy Saver";

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <H1 className="mb-2">Welcome back, {displayName}</H1>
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

        {!user && (
          <div className="mb-6 rounded-2xl border-2 border-peach-200 bg-peach-50 p-4">
            <Body className="text-peach-700">
              Sign in to sync live dashboard insights from Supabase.
            </Body>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-2xl border-2 border-peach-200 bg-peach-50 p-4">
            <Body className="text-peach-700">{error}</Body>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
          {kpiCards.map((card) => (
            <div key={card.title} className="kpi-card border-l-0">
              <H3 className="mb-3">{card.title}</H3>
              <AmountLarge value={card.value} variant={card.variant} />
              <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                <Badge variant="new">Live</Badge>
                <span>{card.change}</span>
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

            {isLoading ? (
              <Body className="text-slate-500">Loading activity...</Body>
            ) : (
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
                    {recentTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center">
                          <Body className="text-slate-500">
                            No transactions yet.
                          </Body>
                        </td>
                      </tr>
                    ) : (
                      recentTransactions.map((tx) => (
                        <tr key={tx.id} className="h-12">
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
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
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
