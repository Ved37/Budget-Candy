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
import { debtQueries } from "@/lib/db.queries";
import type { DebtPriority, DebtType } from "@/lib/database.types";

const debtTypes: DebtType[] = [
  "Credit Card",
  "Student Loan",
  "Personal Loan",
  "Mortgage",
  "Line of Credit",
  "Other",
];

const priorityOptions: DebtPriority[] = ["High", "Medium", "Low"];

type DebtRecord = {
  id: string;
  name: string;
  lender: string;
  type: DebtType;
  balance: number;
  interestRate: number;
  minimumPayment: number;
  extraPayment: number;
  priority: DebtPriority;
};

type DebtDraft = Omit<DebtRecord, "id">;

const emptyDraft: DebtDraft = {
  name: "",
  lender: "",
  type: "Credit Card",
  balance: 0,
  interestRate: 0,
  minimumPayment: 0,
  extraPayment: 0,
  priority: "Medium",
};

const formatNumber = (value: number) => (Number.isNaN(value) ? 0 : value);

const mapDebt = (debt: {
  id: string;
  debt_name: string;
  lender?: string | null;
  debt_type: DebtType;
  outstanding_balance: number;
  annual_interest_rate: number;
  minimum_payment: number;
  extra_payment: number;
  priority: DebtPriority;
}): DebtRecord => ({
  id: debt.id,
  name: debt.debt_name,
  lender: debt.lender ?? "",
  type: debt.debt_type,
  balance: debt.outstanding_balance,
  interestRate: debt.annual_interest_rate,
  minimumPayment: debt.minimum_payment,
  extraPayment: debt.extra_payment,
  priority: debt.priority,
});

export default function DebtPage() {
  const user = useAuthStore((state) => state.user);
  const [debts, setDebts] = useState<DebtRecord[]>([]);
  const [draft, setDraft] = useState<DebtDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<DebtDraft>(emptyDraft);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadDebts = async () => {
      if (!user) {
        if (isMounted) {
          setDebts([]);
          setIsLoading(false);
        }
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await debtQueries.getDebts(user.id);
        if (!isMounted) return;
        setDebts(data.map(mapDebt));
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load debts from Supabase.";
        if (isMounted) setError(message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadDebts();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const totals = useMemo(() => {
    return debts.reduce(
      (summary, debt) => {
        summary.total += debt.balance;
        summary.monthly += debt.minimumPayment + debt.extraPayment;
        if (!summary.byType[debt.type]) summary.byType[debt.type] = 0;
        summary.byType[debt.type] += debt.balance;
        return summary;
      },
      {
        total: 0,
        monthly: 0,
        byType: {} as Record<DebtType, number>,
      },
    );
  }, [debts]);

  const highInterest = useMemo(() => {
    return debts.reduce<DebtRecord | null>((highest, debt) => {
      if (!highest || debt.interestRate > highest.interestRate) return debt;
      return highest;
    }, null);
  }, [debts]);

  const handleDraftChange = (key: keyof DebtDraft, value: string | number) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddDebt = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim() || !user) return;

    setError(null);

    try {
      const created = await debtQueries.createDebt(user.id, {
        debt_name: draft.name,
        lender: draft.lender,
        outstanding_balance: formatNumber(Number(draft.balance)),
        annual_interest_rate: formatNumber(Number(draft.interestRate)),
        minimum_payment: formatNumber(Number(draft.minimumPayment)),
        extra_payment: formatNumber(Number(draft.extraPayment)),
        priority: draft.priority,
        debt_type: draft.type,
        notes: "",
        sort_order: 0,
      });

      setDebts((prev) => [mapDebt(created), ...prev]);
      setDraft(emptyDraft);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to save the debt to Supabase.";
      setError(message);
    }
  };

  const startEdit = (debt: DebtRecord) => {
    setEditingId(debt.id);
    setEditDraft({
      name: debt.name,
      lender: debt.lender,
      type: debt.type,
      balance: debt.balance,
      interestRate: debt.interestRate,
      minimumPayment: debt.minimumPayment,
      extraPayment: debt.extraPayment,
      priority: debt.priority,
    });
  };

  const handleEditChange = (key: keyof DebtDraft, value: string | number) => {
    setEditDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    setError(null);

    try {
      const updated = await debtQueries.updateDebt(editingId, {
        debt_name: editDraft.name,
        lender: editDraft.lender,
        outstanding_balance: formatNumber(Number(editDraft.balance)),
        annual_interest_rate: formatNumber(Number(editDraft.interestRate)),
        minimum_payment: formatNumber(Number(editDraft.minimumPayment)),
        extra_payment: formatNumber(Number(editDraft.extraPayment)),
        priority: editDraft.priority,
        debt_type: editDraft.type,
      });

      setDebts((prev) =>
        prev.map((debt) => (debt.id === editingId ? mapDebt(updated) : debt)),
      );
      setEditingId(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to update the debt in Supabase.";
      setError(message);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditDraft(emptyDraft);
  };

  const confirmDelete = (debtId: string) => {
    setPendingDeleteId(debtId);
  };

  const handleDelete = async (debtId: string) => {
    setError(null);

    try {
      await debtQueries.deleteDebt(debtId);
      setDebts((prev) => prev.filter((debt) => debt.id !== debtId));
      setPendingDeleteId(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to delete the debt in Supabase.";
      setError(message);
    }
  };

  const handleCancelDelete = () => {
    setPendingDeleteId(null);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <H1 className="mb-2">Debt Management</H1>
          <Body className="text-lavender-600">
            Track balances, payoff progress, and your repayment strategy.
          </Body>
        </div>

        {!user && (
          <div className="mb-6 rounded-2xl border-2 border-peach-200 bg-peach-50 p-4">
            <Body className="text-peach-700">
              Sign in to sync debt plans from Supabase.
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
            <H3 className="mb-2">Total Debt</H3>
            <Amount value={totals.total} variant="debt" />
            <Body className="text-slate-500 mt-2">Across active loans</Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Monthly Minimums</H3>
            <Amount value={totals.monthly} variant="expense" />
            <Body className="text-slate-500 mt-2">Required payments</Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">High Interest Focus</H3>
            <Body className="text-slate-700 text-xl font-semibold">
              {highInterest?.name ?? "None"}
            </Body>
            <Body className="text-slate-500 mt-2">Highest APR debt</Body>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="card lg:col-span-1 h-min">
            <H2 className="mb-4">Add Debt</H2>
            <form onSubmit={handleAddDebt} className="space-y-4">
              <div>
                <label htmlFor="debt-name">Debt Name</label>
                <input
                  id="debt-name"
                  className="input-field mt-2"
                  placeholder="Rewards Card"
                  value={draft.name}
                  onChange={(event) =>
                    handleDraftChange("name", event.target.value)
                  }
                  required
                />
              </div>
              <div>
                <label htmlFor="debt-lender">Lender</label>
                <input
                  id="debt-lender"
                  className="input-field mt-2"
                  placeholder="Peach Rewards"
                  value={draft.lender}
                  onChange={(event) =>
                    handleDraftChange("lender", event.target.value)
                  }
                />
              </div>
              <div>
                <label htmlFor="debt-type">Debt Type</label>
                <select
                  id="debt-type"
                  className="input-field mt-2"
                  value={draft.type}
                  onChange={(event) =>
                    handleDraftChange("type", event.target.value as DebtType)
                  }
                >
                  {debtTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="debt-balance">Current Balance</label>
                <input
                  id="debt-balance"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.balance}
                  onChange={(event) =>
                    handleDraftChange("balance", Number(event.target.value))
                  }
                />
              </div>
              <div>
                <label htmlFor="debt-interest">Interest Rate (%)</label>
                <input
                  id="debt-interest"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.interestRate}
                  onChange={(event) =>
                    handleDraftChange(
                      "interestRate",
                      Number(event.target.value),
                    )
                  }
                />
              </div>
              <div>
                <label htmlFor="debt-minimum">Minimum Payment</label>
                <input
                  id="debt-minimum"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.minimumPayment}
                  onChange={(event) =>
                    handleDraftChange(
                      "minimumPayment",
                      Number(event.target.value),
                    )
                  }
                />
              </div>
              <div>
                <label htmlFor="debt-extra">Extra Payment</label>
                <input
                  id="debt-extra"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.extraPayment}
                  onChange={(event) =>
                    handleDraftChange(
                      "extraPayment",
                      Number(event.target.value),
                    )
                  }
                />
              </div>
              <div>
                <label htmlFor="debt-priority">Priority</label>
                <select
                  id="debt-priority"
                  className="input-field mt-2"
                  value={draft.priority}
                  onChange={(event) =>
                    handleDraftChange(
                      "priority",
                      event.target.value as DebtPriority,
                    )
                  }
                >
                  {priorityOptions.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>
              <button className="btn-primary w-full" type="submit">
                Save Debt
              </button>
            </form>
          </section>

          <section className="card lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <H2>Debt Overview</H2>
              <Badge variant="new">{debts.length} Debts</Badge>
            </div>

            {isLoading ? (
              <Body className="text-slate-500">Loading debts...</Body>
            ) : (
              <div className="space-y-4">
                {debts.map((debt) => {
                  const isEditing = editingId === debt.id;
                  const isConfirmingDelete = pendingDeleteId === debt.id;

                  return (
                    <div
                      key={debt.id}
                      className="rounded-2xl border-2 border-peach-100 bg-peach-50/40 p-4"
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <H3 className="mb-1">{debt.name}</H3>
                          <Body className="text-slate-500">
                            {debt.lender || "No lender"} • {debt.type}
                          </Body>
                        </div>
                        <div className="text-right">
                          <Amount value={debt.balance} variant="debt" />
                          <div className="mt-2">
                            <Badge
                              variant={
                                debt.priority === "High"
                                  ? "active"
                                  : debt.priority === "Medium"
                                    ? "medium"
                                    : "low"
                              }
                            >
                              {debt.priority} priority
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor={`edit-name-${debt.id}`}>
                              Debt Name
                            </label>
                            <input
                              id={`edit-name-${debt.id}`}
                              className="input-field mt-2"
                              value={editDraft.name}
                              onChange={(event) =>
                                handleEditChange("name", event.target.value)
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-lender-${debt.id}`}>
                              Lender
                            </label>
                            <input
                              id={`edit-lender-${debt.id}`}
                              className="input-field mt-2"
                              value={editDraft.lender}
                              onChange={(event) =>
                                handleEditChange("lender", event.target.value)
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-type-${debt.id}`}>
                              Debt Type
                            </label>
                            <select
                              id={`edit-type-${debt.id}`}
                              className="input-field mt-2"
                              value={editDraft.type}
                              onChange={(event) =>
                                handleEditChange(
                                  "type",
                                  event.target.value as DebtType,
                                )
                              }
                            >
                              {debtTypes.map((type) => (
                                <option key={type} value={type}>
                                  {type}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label htmlFor={`edit-balance-${debt.id}`}>
                              Balance
                            </label>
                            <input
                              id={`edit-balance-${debt.id}`}
                              className="input-field mt-2"
                              type="number"
                              step="0.01"
                              value={editDraft.balance}
                              onChange={(event) =>
                                handleEditChange(
                                  "balance",
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-rate-${debt.id}`}>
                              Interest Rate (%)
                            </label>
                            <input
                              id={`edit-rate-${debt.id}`}
                              className="input-field mt-2"
                              type="number"
                              step="0.01"
                              value={editDraft.interestRate}
                              onChange={(event) =>
                                handleEditChange(
                                  "interestRate",
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-min-${debt.id}`}>
                              Minimum Payment
                            </label>
                            <input
                              id={`edit-min-${debt.id}`}
                              className="input-field mt-2"
                              type="number"
                              step="0.01"
                              value={editDraft.minimumPayment}
                              onChange={(event) =>
                                handleEditChange(
                                  "minimumPayment",
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-extra-${debt.id}`}>
                              Extra Payment
                            </label>
                            <input
                              id={`edit-extra-${debt.id}`}
                              className="input-field mt-2"
                              type="number"
                              step="0.01"
                              value={editDraft.extraPayment}
                              onChange={(event) =>
                                handleEditChange(
                                  "extraPayment",
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-priority-${debt.id}`}>
                              Priority
                            </label>
                            <select
                              id={`edit-priority-${debt.id}`}
                              className="input-field mt-2"
                              value={editDraft.priority}
                              onChange={(event) =>
                                handleEditChange(
                                  "priority",
                                  event.target.value as DebtPriority,
                                )
                              }
                            >
                              {priorityOptions.map((priority) => (
                                <option key={priority} value={priority}>
                                  {priority}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="flex flex-wrap gap-3 md:col-span-2">
                            <button
                              type="button"
                              className="btn-primary"
                              onClick={handleSaveEdit}
                            >
                              Save Changes
                            </button>
                            <button
                              type="button"
                              className="btn-ghost"
                              onClick={handleCancelEdit}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600">
                          <div>
                            <span className="font-semibold">APR:</span>{" "}
                            {debt.interestRate}%
                          </div>
                          <div>
                            <span className="font-semibold">Minimum:</span> $
                            {debt.minimumPayment}
                          </div>
                          <div>
                            <span className="font-semibold">Extra:</span> $
                            {debt.extraPayment}
                          </div>
                          <div className="md:col-span-3 flex flex-wrap gap-3">
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={() => startEdit(debt)}
                            >
                              Edit Details
                            </button>
                            <button
                              type="button"
                              className="btn-danger"
                              onClick={() => confirmDelete(debt.id)}
                            >
                              Delete
                            </button>
                            {isConfirmingDelete ? (
                              <div className="flex flex-wrap gap-3">
                                <Body className="text-peach-600">
                                  Confirm delete?
                                </Body>
                                <button
                                  type="button"
                                  className="btn-danger"
                                  onClick={() => handleDelete(debt.id)}
                                >
                                  Yes, delete
                                </button>
                                <button
                                  type="button"
                                  className="btn-ghost"
                                  onClick={handleCancelDelete}
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <section className="card">
            <H2 className="mb-4">Payoff Tracker</H2>
            <div className="space-y-3">
              {debtTypes.map((type) => (
                <div
                  key={type}
                  className="rounded-2xl border border-pink-100 bg-pink-50/60 p-3"
                >
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>{type}</span>
                    <Amount value={totals.byType[type] ?? 0} variant="debt" />
                  </div>
                  <div className="progress-track mt-2">
                    <div
                      className="progress-fill"
                      style={{ width: totals.byType[type] ? "40%" : "0%" }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <H2 className="mb-4">Interest Calculator</H2>
            <div className="h-52 rounded-2xl bg-linear-to-br from-peach-100 via-pink-100 to-lavender-100 flex items-center justify-center">
              <Body className="text-slate-600">Calculator coming soon</Body>
            </div>
          </section>
        </div>

        <section className="card mt-6">
          <H2 className="mb-4">Payoff Strategy Suggestions</H2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-lavender-100 bg-lavender-50/50 p-4">
              <H3 className="mb-2">Avalanche Method</H3>
              <Body className="text-slate-600">
                Focus extra payments on the highest APR debt first.
              </Body>
            </div>
            <div className="rounded-2xl border border-mint-100 bg-mint-50/50 p-4">
              <H3 className="mb-2">Snowball Method</H3>
              <Body className="text-slate-600">
                Pay off the smallest balance to build momentum.
              </Body>
            </div>
            <div className="rounded-2xl border border-pink-100 bg-pink-50/60 p-4">
              <H3 className="mb-2">Hybrid Plan</H3>
              <Body className="text-slate-600">
                Combine APR focus with quick wins for motivation.
              </Body>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
