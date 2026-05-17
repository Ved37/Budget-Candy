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
import { gicQueries } from "@/lib/db.queries";
import type { CompoundingFrequency } from "@/lib/database.types";

const compoundingOptions: CompoundingFrequency[] = [
  "Monthly",
  "Quarterly",
  "Annually",
];

type GicRecord = {
  id: string;
  name: string;
  principal: number;
  rate: number;
  compounding: CompoundingFrequency;
  monthlyDeposit: number;
  startDate: string;
  termMonths: number;
  notes: string;
};

type GicDraft = Omit<GicRecord, "id">;

const emptyDraft: GicDraft = {
  name: "",
  principal: 0,
  rate: 0,
  compounding: "Monthly",
  monthlyDeposit: 0,
  startDate: new Date().toISOString().slice(0, 10),
  termMonths: 60,
  notes: "",
};

const formatNumber = (value: number) => (Number.isNaN(value) ? 0 : value);

const mapGic = (account: {
  id: string;
  gic_name: string;
  principal: number;
  annual_interest_rate: number;
  compounding_frequency: CompoundingFrequency;
  monthly_deposit: number;
  start_date: string;
  term_months: number;
  notes?: string | null;
}): GicRecord => ({
  id: account.id,
  name: account.gic_name,
  principal: account.principal,
  rate: account.annual_interest_rate,
  compounding: account.compounding_frequency,
  monthlyDeposit: account.monthly_deposit,
  startDate: account.start_date,
  termMonths: account.term_months,
  notes: account.notes ?? "",
});

const getMaturityDate = (startDate: string, termMonths: number) => {
  const start = new Date(startDate);
  const maturity = new Date(start.getTime());
  maturity.setMonth(maturity.getMonth() + termMonths);
  return maturity.toISOString().slice(0, 10);
};

export default function GicPage() {
  const user = useAuthStore((state) => state.user);
  const [accounts, setAccounts] = useState<GicRecord[]>([]);
  const [draft, setDraft] = useState<GicDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<GicDraft>(emptyDraft);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadAccounts = async () => {
      if (!user) {
        if (isMounted) {
          setAccounts([]);
          setIsLoading(false);
        }
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await gicQueries.getGICAccounts(user.id);
        if (!isMounted) return;
        setAccounts(data.map(mapGic));
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load GIC accounts from Supabase.";
        if (isMounted) setError(message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadAccounts();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const totals = useMemo(() => {
    return accounts.reduce(
      (summary, account) => {
        summary.principal += account.principal;
        const projectedReturn =
          account.principal * (account.rate / 100) * (account.termMonths / 12);
        const projectedDeposits = account.monthlyDeposit * account.termMonths;
        summary.projected +=
          account.principal + projectedReturn + projectedDeposits;
        return summary;
      },
      { principal: 0, projected: 0 },
    );
  }, [accounts]);

  const projectedReturns = useMemo(() => {
    return accounts.reduce((sum, account) => {
      const projected =
        account.principal * (account.rate / 100) * (account.termMonths / 12);
      return sum + projected;
    }, 0);
  }, [accounts]);

  const handleDraftChange = (key: keyof GicDraft, value: string | number) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddInvestment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim() || !user) return;

    setError(null);

    try {
      const created = await gicQueries.createGICAccount(user.id, {
        gic_name: draft.name,
        principal: formatNumber(Number(draft.principal)),
        annual_interest_rate: formatNumber(Number(draft.rate)),
        compounding_frequency: draft.compounding,
        monthly_deposit: formatNumber(Number(draft.monthlyDeposit)),
        start_date: draft.startDate,
        term_months: Number(draft.termMonths),
        notes: draft.notes,
      });

      setAccounts((prev) => [mapGic(created), ...prev]);
      setDraft({ ...emptyDraft, startDate: draft.startDate });
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to save the GIC account to Supabase.";
      setError(message);
    }
  };

  const startEdit = (account: GicRecord) => {
    setEditingId(account.id);
    setEditDraft({
      name: account.name,
      principal: account.principal,
      rate: account.rate,
      compounding: account.compounding,
      monthlyDeposit: account.monthlyDeposit,
      startDate: account.startDate,
      termMonths: account.termMonths,
      notes: account.notes,
    });
  };

  const handleEditChange = (key: keyof GicDraft, value: string | number) => {
    setEditDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    setError(null);

    try {
      const updated = await gicQueries.updateGICAccount(editingId, {
        gic_name: editDraft.name,
        principal: formatNumber(Number(editDraft.principal)),
        annual_interest_rate: formatNumber(Number(editDraft.rate)),
        compounding_frequency: editDraft.compounding,
        monthly_deposit: formatNumber(Number(editDraft.monthlyDeposit)),
        start_date: editDraft.startDate,
        term_months: Number(editDraft.termMonths),
        notes: editDraft.notes,
      });

      setAccounts((prev) =>
        prev.map((account) =>
          account.id === editingId ? mapGic(updated) : account,
        ),
      );
      setEditingId(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to update the GIC account in Supabase.";
      setError(message);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditDraft(emptyDraft);
  };

  const confirmDelete = (accountId: string) => {
    setPendingDeleteId(accountId);
  };

  const handleDelete = async (accountId: string) => {
    setError(null);

    try {
      await gicQueries.deleteGICAccount(accountId);
      setAccounts((prev) => prev.filter((account) => account.id !== accountId));
      setPendingDeleteId(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to delete the GIC account in Supabase.";
      setError(message);
    }
  };

  const handleCancelDelete = () => {
    setPendingDeleteId(null);
  };

  const maturitySoon = useMemo(() => {
    return accounts
      .map((account) => ({
        ...account,
        maturityDate: getMaturityDate(account.startDate, account.termMonths),
      }))
      .sort((a, b) => a.maturityDate.localeCompare(b.maturityDate))
      .slice(0, 3);
  }, [accounts]);

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <H1 className="mb-2">GIC & Investments</H1>
          <Body className="text-lavender-600">
            Track maturity dates, portfolio balance, and projected returns.
          </Body>
        </div>

        {!user && (
          <div className="mb-6 rounded-2xl border-2 border-peach-200 bg-peach-50 p-4">
            <Body className="text-peach-700">
              Sign in to sync GIC holdings from Supabase.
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
            <H3 className="mb-2">Total Principal</H3>
            <Amount value={totals.principal} variant="savings" />
            <Body className="text-slate-500 mt-2">
              Principal across accounts
            </Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Projected Balance</H3>
            <Amount value={totals.projected} variant="savings" />
            <Body className="text-slate-500 mt-2">
              Principal + projected returns
            </Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Projected Returns</H3>
            <Amount value={projectedReturns} variant="income" />
            <Body className="text-slate-500 mt-2">Term-based estimate</Body>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="card lg:col-span-1 h-min">
            <H2 className="mb-4">Add Investment</H2>
            <form onSubmit={handleAddInvestment} className="space-y-4">
              <div>
                <label htmlFor="investment-name">GIC Name</label>
                <input
                  id="investment-name"
                  className="input-field mt-2"
                  placeholder="GIC Winter 2027"
                  value={draft.name}
                  onChange={(event) =>
                    handleDraftChange("name", event.target.value)
                  }
                  required
                />
              </div>
              <div>
                <label htmlFor="investment-principal">Principal</label>
                <input
                  id="investment-principal"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.principal}
                  onChange={(event) =>
                    handleDraftChange("principal", Number(event.target.value))
                  }
                />
              </div>
              <div>
                <label htmlFor="investment-rate">Interest Rate (%)</label>
                <input
                  id="investment-rate"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.rate}
                  onChange={(event) =>
                    handleDraftChange("rate", Number(event.target.value))
                  }
                />
              </div>
              <div>
                <label htmlFor="investment-compounding">Compounding</label>
                <select
                  id="investment-compounding"
                  className="input-field mt-2"
                  value={draft.compounding}
                  onChange={(event) =>
                    handleDraftChange(
                      "compounding",
                      event.target.value as CompoundingFrequency,
                    )
                  }
                >
                  {compoundingOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="investment-deposit">Monthly Deposit</label>
                <input
                  id="investment-deposit"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.monthlyDeposit}
                  onChange={(event) =>
                    handleDraftChange(
                      "monthlyDeposit",
                      Number(event.target.value),
                    )
                  }
                />
              </div>
              <div>
                <label htmlFor="investment-start">Start Date</label>
                <input
                  id="investment-start"
                  className="input-field mt-2"
                  type="date"
                  value={draft.startDate}
                  onChange={(event) =>
                    handleDraftChange("startDate", event.target.value)
                  }
                />
              </div>
              <div>
                <label htmlFor="investment-term">Term (months)</label>
                <input
                  id="investment-term"
                  className="input-field mt-2"
                  type="number"
                  value={draft.termMonths}
                  onChange={(event) =>
                    handleDraftChange("termMonths", Number(event.target.value))
                  }
                />
              </div>
              <div>
                <label htmlFor="investment-notes">Notes</label>
                <textarea
                  id="investment-notes"
                  className="input-field mt-2 min-h-24"
                  value={draft.notes}
                  onChange={(event) =>
                    handleDraftChange("notes", event.target.value)
                  }
                />
              </div>
              <button className="btn-primary w-full" type="submit">
                Save Investment
              </button>
            </form>
          </section>

          <section className="card lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <H2>Portfolio Overview</H2>
              <Badge variant="new">{accounts.length} Holdings</Badge>
            </div>

            {isLoading ? (
              <Body className="text-slate-500">Loading holdings...</Body>
            ) : (
              <div className="space-y-4">
                {accounts.map((account) => {
                  const maturityDate = getMaturityDate(
                    account.startDate,
                    account.termMonths,
                  );
                  const isEditing = editingId === account.id;
                  const isConfirmingDelete = pendingDeleteId === account.id;

                  return (
                    <div
                      key={account.id}
                      className="rounded-2xl border-2 border-lavender-100 bg-lavender-50/40 p-4"
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <H3 className="mb-1">{account.name}</H3>
                          <Body className="text-slate-500">
                            {account.compounding} • {account.termMonths} months
                          </Body>
                        </div>
                        <div className="text-right">
                          <Amount value={account.principal} variant="savings" />
                          <div className="mt-2">
                            <Badge variant="new">Matures {maturityDate}</Badge>
                          </div>
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor={`edit-name-${account.id}`}>
                              GIC Name
                            </label>
                            <input
                              id={`edit-name-${account.id}`}
                              className="input-field mt-2"
                              value={editDraft.name}
                              onChange={(event) =>
                                handleEditChange("name", event.target.value)
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-principal-${account.id}`}>
                              Principal
                            </label>
                            <input
                              id={`edit-principal-${account.id}`}
                              className="input-field mt-2"
                              type="number"
                              step="0.01"
                              value={editDraft.principal}
                              onChange={(event) =>
                                handleEditChange(
                                  "principal",
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-rate-${account.id}`}>
                              Interest Rate (%)
                            </label>
                            <input
                              id={`edit-rate-${account.id}`}
                              className="input-field mt-2"
                              type="number"
                              step="0.01"
                              value={editDraft.rate}
                              onChange={(event) =>
                                handleEditChange(
                                  "rate",
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-comp-${account.id}`}>
                              Compounding
                            </label>
                            <select
                              id={`edit-comp-${account.id}`}
                              className="input-field mt-2"
                              value={editDraft.compounding}
                              onChange={(event) =>
                                handleEditChange(
                                  "compounding",
                                  event.target.value as CompoundingFrequency,
                                )
                              }
                            >
                              {compoundingOptions.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label htmlFor={`edit-deposit-${account.id}`}>
                              Monthly Deposit
                            </label>
                            <input
                              id={`edit-deposit-${account.id}`}
                              className="input-field mt-2"
                              type="number"
                              step="0.01"
                              value={editDraft.monthlyDeposit}
                              onChange={(event) =>
                                handleEditChange(
                                  "monthlyDeposit",
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-start-${account.id}`}>
                              Start Date
                            </label>
                            <input
                              id={`edit-start-${account.id}`}
                              className="input-field mt-2"
                              type="date"
                              value={editDraft.startDate}
                              onChange={(event) =>
                                handleEditChange(
                                  "startDate",
                                  event.target.value,
                                )
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-term-${account.id}`}>
                              Term (months)
                            </label>
                            <input
                              id={`edit-term-${account.id}`}
                              className="input-field mt-2"
                              type="number"
                              value={editDraft.termMonths}
                              onChange={(event) =>
                                handleEditChange(
                                  "termMonths",
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label htmlFor={`edit-notes-${account.id}`}>
                              Notes
                            </label>
                            <textarea
                              id={`edit-notes-${account.id}`}
                              className="input-field mt-2 min-h-24"
                              value={editDraft.notes}
                              onChange={(event) =>
                                handleEditChange("notes", event.target.value)
                              }
                            />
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
                            <span className="font-semibold">Principal:</span> $
                            {account.principal}
                          </div>
                          <div>
                            <span className="font-semibold">Rate:</span>{" "}
                            {account.rate}%
                          </div>
                          <div>
                            <span className="font-semibold">Monthly:</span> $
                            {account.monthlyDeposit}
                          </div>
                          <div className="md:col-span-3 flex flex-wrap gap-3">
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={() => startEdit(account)}
                            >
                              Edit Details
                            </button>
                            <button
                              type="button"
                              className="btn-danger"
                              onClick={() => confirmDelete(account.id)}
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
                                  onClick={() => handleDelete(account.id)}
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
            <H2 className="mb-4">Upcoming Maturities</H2>
            <div className="space-y-3">
              {maturitySoon.map((investment) => (
                <div
                  key={investment.id}
                  className="rounded-2xl border border-pink-100 bg-pink-50/60 p-3"
                >
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>{investment.name}</span>
                    <Badge variant="new">{investment.maturityDate}</Badge>
                  </div>
                  <Body className="text-slate-500 mt-2">
                    {investment.compounding} • {investment.termMonths} months
                  </Body>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <H2 className="mb-4">Projected Returns</H2>
            <div className="h-52 rounded-2xl bg-linear-to-br from-lavender-100 via-pink-100 to-mint-100 flex items-center justify-center">
              <Body className="text-slate-600">
                Projection chart coming soon
              </Body>
            </div>
          </section>
        </div>

        <section className="card mt-6">
          <H2 className="mb-4">Portfolio Notes</H2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-lavender-100 bg-lavender-50/50 p-4">
              <H3 className="mb-2">Reinvestment Plan</H3>
              <Body className="text-slate-600">
                Auto-roll GICs into the highest available rate.
              </Body>
            </div>
            <div className="rounded-2xl border border-mint-100 bg-mint-50/50 p-4">
              <H3 className="mb-2">Diversification</H3>
              <Body className="text-slate-600">
                Balance equities, fixed income, and cash reserves.
              </Body>
            </div>
            <div className="rounded-2xl border border-pink-100 bg-pink-50/60 p-4">
              <H3 className="mb-2">Liquidity</H3>
              <Body className="text-slate-600">
                Keep at least 3 months of expenses accessible.
              </Body>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
