"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Amount,
  Badge,
  Body,
  H1,
  H2,
  H3,
} from "@/components/common/Typography";

const expenseCategories = [
  "Essentials",
  "Housing",
  "Transportation",
  "Lifestyle",
  "Savings",
] as const;

type ExpenseCategory = (typeof expenseCategories)[number];

type ExpenseRecord = {
  id: string;
  name: string;
  category: ExpenseCategory;
  date: string;
  amount: number;
  isRecurring: boolean;
};

type ExpenseDraft = Omit<ExpenseRecord, "id">;

const initialExpenses: ExpenseRecord[] = [
  {
    id: "exp-1",
    name: "Grocery Market",
    category: "Essentials",
    date: "2026-05-06",
    amount: 168.2,
    isRecurring: true,
  },
  {
    id: "exp-2",
    name: "Metro Pass",
    category: "Transportation",
    date: "2026-05-05",
    amount: 120,
    isRecurring: true,
  },
  {
    id: "exp-3",
    name: "Streaming Bundle",
    category: "Lifestyle",
    date: "2026-05-03",
    amount: 24.99,
    isRecurring: true,
  },
  {
    id: "exp-4",
    name: "Dinner Out",
    category: "Lifestyle",
    date: "2026-05-02",
    amount: 64.5,
    isRecurring: false,
  },
];

const emptyDraft: ExpenseDraft = {
  name: "",
  category: "Essentials",
  date: new Date().toISOString().slice(0, 10),
  amount: 0,
  isRecurring: false,
};

const formatAmount = (value: number) => (Number.isNaN(value) ? 0 : value);

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(initialExpenses);
  const [draft, setDraft] = useState<ExpenseDraft>(emptyDraft);
  const [filters, setFilters] = useState({
    category: "All",
    startDate: "",
    endDate: "",
  });

  const totals = useMemo(() => {
    return expenses.reduce(
      (summary, expense) => {
        summary.total += expense.amount;
        if (expense.isRecurring) summary.recurring += expense.amount;
        return summary;
      },
      { total: 0, recurring: 0 },
    );
  }, [expenses]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      if (filters.category !== "All" && expense.category !== filters.category) {
        return false;
      }
      if (filters.startDate && expense.date < filters.startDate) return false;
      if (filters.endDate && expense.date > filters.endDate) return false;
      return true;
    });
  }, [expenses, filters]);

  const handleDraftChange = (
    key: keyof ExpenseDraft,
    value: string | number | boolean,
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim()) return;

    const newExpense: ExpenseRecord = {
      id: `exp-${crypto.randomUUID()}`,
      ...draft,
      amount: formatAmount(Number(draft.amount)),
    };

    setExpenses((prev) => [newExpense, ...prev]);
    setDraft({ ...emptyDraft, date: draft.date });
  };

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <H1 className="mb-2">Expense Tracking</H1>
          <Body className="text-lavender-600">
            Track spending, monitor categories, and keep recurring bills in
            check.
          </Body>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Total Monthly Spend</H3>
            <Amount value={totals.total} variant="expense" />
            <Body className="text-slate-500 mt-2">
              Based on current entries
            </Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Recurring Spend</H3>
            <Amount value={totals.recurring} variant="expense" />
            <Body className="text-slate-500 mt-2">Bills & subscriptions</Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Active Categories</H3>
            <Body className="text-slate-700 text-xl font-semibold">
              {new Set(expenses.map((expense) => expense.category)).size}
            </Body>
            <Body className="text-slate-500 mt-2">Categories in use</Body>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="card lg:col-span-1 h-min">
            <H2 className="mb-4">Add Expense</H2>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label htmlFor="expense-name">Expense Name</label>
                <input
                  id="expense-name"
                  className="input-field mt-2"
                  placeholder="Grocery Market"
                  value={draft.name}
                  onChange={(event) =>
                    handleDraftChange("name", event.target.value)
                  }
                  required
                />
              </div>
              <div>
                <label htmlFor="expense-category">Category</label>
                <select
                  id="expense-category"
                  className="input-field mt-2"
                  value={draft.category}
                  onChange={(event) =>
                    handleDraftChange(
                      "category",
                      event.target.value as ExpenseCategory,
                    )
                  }
                >
                  {expenseCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="expense-date">Date</label>
                <input
                  id="expense-date"
                  className="input-field mt-2"
                  type="date"
                  value={draft.date}
                  onChange={(event) =>
                    handleDraftChange("date", event.target.value)
                  }
                />
              </div>
              <div>
                <label htmlFor="expense-amount">Amount</label>
                <input
                  id="expense-amount"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.amount}
                  onChange={(event) =>
                    handleDraftChange("amount", Number(event.target.value))
                  }
                />
              </div>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={draft.isRecurring}
                  onChange={(event) =>
                    handleDraftChange("isRecurring", event.target.checked)
                  }
                />
                Recurring expense
              </label>
              <button className="btn-primary w-full" type="submit">
                Save Expense
              </button>
            </form>
          </section>

          <section className="card lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <H2>Expense Overview</H2>
              <Badge variant="new">{filteredExpenses.length} Items</Badge>
            </div>

            <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label htmlFor="filter-category">Category</label>
                <select
                  id="filter-category"
                  className="input-field mt-2"
                  value={filters.category}
                  onChange={(event) =>
                    handleFilterChange("category", event.target.value)
                  }
                >
                  <option value="All">All</option>
                  {expenseCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="filter-start">Start Date</label>
                <input
                  id="filter-start"
                  className="input-field mt-2"
                  type="date"
                  value={filters.startDate}
                  onChange={(event) =>
                    handleFilterChange("startDate", event.target.value)
                  }
                />
              </div>
              <div>
                <label htmlFor="filter-end">End Date</label>
                <input
                  id="filter-end"
                  className="input-field mt-2"
                  type="date"
                  value={filters.endDate}
                  onChange={(event) =>
                    handleFilterChange("endDate", event.target.value)
                  }
                />
              </div>
            </div>

            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="min-w-full text-sm text-slate-700">
                <thead>
                  <tr className="text-left text-slate-500">
                    <th className="pb-3">Expense</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Date</th>
                    <th className="pb-3">Type</th>
                    <th className="pb-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-100">
                  {filteredExpenses.map((expense) => (
                    <tr key={expense.id} className="h-12">
                      <td className="font-semibold text-slate-800">
                        {expense.name}
                      </td>
                      <td className="text-slate-500">{expense.category}</td>
                      <td className="text-slate-500">{expense.date}</td>
                      <td>
                        <Badge variant={expense.isRecurring ? "medium" : "low"}>
                          {expense.isRecurring ? "Recurring" : "One-time"}
                        </Badge>
                      </td>
                      <td className="text-right">
                        <Amount value={expense.amount} variant="expense" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <section className="card">
            <H2 className="mb-4">Expense Breakdown</H2>
            <div className="h-52 rounded-2xl bg-linear-to-br from-peach-100 via-pink-100 to-lavender-100 flex items-center justify-center">
              <Body className="text-slate-600">
                Chart coming soon (Phase 3.4)
              </Body>
            </div>
          </section>
          <section className="card">
            <H2 className="mb-4">Budget vs Actual</H2>
            <div className="h-52 rounded-2xl bg-linear-to-br from-pink-100 via-peach-100 to-mint-100 flex items-center justify-center">
              <Body className="text-slate-600">
                Chart coming soon (Phase 3.4)
              </Body>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
