"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Amount,
  Badge,
  Body,
  H1,
  H2,
  H3,
} from "@/components/common/Typography";
import { useAuthStore } from "@/lib/authStore";
import { expenseQueries } from "@/lib/db.queries";

type ExpenseCategoryOption = {
  id: string;
  name: string;
};

type ExpenseRecord = {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  date: string;
  amount: number;
  isRecurring: boolean;
};

type ExpenseDraft = {
  name: string;
  categoryId: string;
  date: string;
  amount: number;
  isRecurring: boolean;
};

const todayIso = new Date().toISOString().slice(0, 10);

const emptyDraft: ExpenseDraft = {
  name: "",
  categoryId: "",
  date: todayIso,
  amount: 0,
  isRecurring: false,
};

const formatAmount = (value: number) => (Number.isNaN(value) ? 0 : value);

const getYearMonth = (dateString: string) => {
  const date = new Date(dateString);
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
  };
};

export default function ExpensesPage() {
  const user = useAuthStore((state) => state.user);
  const [categories, setCategories] = useState<ExpenseCategoryOption[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [draft, setDraft] = useState<ExpenseDraft>(emptyDraft);
  const [filters, setFilters] = useState({
    categoryId: "All",
    startDate: "",
    endDate: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadExpenses = async () => {
      if (!user) {
        if (isMounted) {
          setCategories([]);
          setExpenses([]);
          setIsLoading(false);
        }
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const categoryData = await expenseQueries.getCategories(user.id, true);
        const mappedCategories = categoryData.map((category) => ({
          id: category.id,
          name: category.category_name,
        }));

        if (!isMounted) return;
        setCategories(mappedCategories);

        const itemsByCategory = await Promise.all(
          mappedCategories.map(async (category) => ({
            category,
            items: await expenseQueries.getExpenseItems(category.id),
          })),
        );

        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;

        const expenseRecords: ExpenseRecord[] = [];

        for (const { category, items } of itemsByCategory) {
          for (const item of items) {
            const entry = await expenseQueries.getExpenseEntry(
              item.id,
              currentYear,
              currentMonth,
            );

            expenseRecords.push({
              id: item.id,
              name: item.item_name,
              categoryId: category.id,
              categoryName: category.name,
              date: entry
                ? `${entry.year}-${String(entry.month).padStart(2, "0")}-01`
                : todayIso,
              amount: entry?.amount ?? 0,
              isRecurring: item.is_recurring,
            });
          }
        }

        if (!isMounted) return;
        setExpenses(expenseRecords);

        if (mappedCategories.length > 0) {
          setDraft((prev) =>
            prev.categoryId
              ? prev
              : { ...prev, categoryId: mappedCategories[0].id },
          );
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load expenses from Supabase.";
        if (isMounted) setError(message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadExpenses();

    return () => {
      isMounted = false;
    };
  }, [user]);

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
      if (
        filters.categoryId !== "All" &&
        expense.categoryId !== filters.categoryId
      ) {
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

  const handleAddExpense = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim() || !user || !draft.categoryId) return;

    setError(null);

    try {
      const createdItem = await expenseQueries.createExpenseItem(
        user.id,
        draft.categoryId,
        {
          category_id: draft.categoryId,
          item_name: draft.name,
          is_recurring: draft.isRecurring,
          sort_order: 0,
        },
      );

      const { year, month } = getYearMonth(draft.date);
      const entry = await expenseQueries.setExpenseEntry(
        user.id,
        createdItem.id,
        year,
        month,
        formatAmount(Number(draft.amount)),
      );

      const categoryName =
        categories.find((category) => category.id === draft.categoryId)?.name ??
        "Uncategorized";

      const newExpense: ExpenseRecord = {
        id: createdItem.id,
        name: createdItem.item_name,
        categoryId: draft.categoryId,
        categoryName,
        date: `${entry.year}-${String(entry.month).padStart(2, "0")}-01`,
        amount: entry.amount,
        isRecurring: createdItem.is_recurring,
      };

      setExpenses((prev) => [newExpense, ...prev]);
      setDraft({
        ...emptyDraft,
        categoryId: draft.categoryId,
        date: draft.date,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to save the expense to Supabase.";
      setError(message);
    }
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

        {!user && (
          <div className="mb-6 rounded-2xl border-2 border-peach-200 bg-peach-50 p-4">
            <Body className="text-peach-700">
              Sign in to sync expenses from Supabase.
            </Body>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-2xl border-2 border-peach-200 bg-peach-50 p-4">
            <Body className="text-peach-700">{error}</Body>
          </div>
        )}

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
              {new Set(expenses.map((expense) => expense.categoryId)).size}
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
                  value={draft.categoryId}
                  onChange={(event) =>
                    handleDraftChange("categoryId", event.target.value)
                  }
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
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
                  value={filters.categoryId}
                  onChange={(event) =>
                    handleFilterChange("categoryId", event.target.value)
                  }
                >
                  <option value="All">All</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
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

            {isLoading ? (
              <Body className="text-slate-500">Loading expenses...</Body>
            ) : (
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
                        <td className="text-slate-500">
                          {expense.categoryName}
                        </td>
                        <td className="text-slate-500">{expense.date}</td>
                        <td>
                          <Badge
                            variant={expense.isRecurring ? "medium" : "low"}
                          >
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
            )}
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
