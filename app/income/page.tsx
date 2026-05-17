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
import { incomeQueries } from "@/lib/db.queries";
import type { IncomeSourceType } from "@/lib/database.types";

const incomeSourceTypes: IncomeSourceType[] = [
  "Employment",
  "Passive",
  "Government",
  "Investment",
  "Gig",
  "Other",
];

type IncomeSourceRecord = {
  id: string;
  name: string;
  type: IncomeSourceType;
  monthlyAmount: number;
  isActive: boolean;
  isFuture: boolean;
  startDate?: string;
  notes?: string;
};

type IncomeDraft = Omit<IncomeSourceRecord, "id">;

const emptyDraft: IncomeDraft = {
  name: "",
  type: "Employment",
  monthlyAmount: 0,
  isActive: true,
  isFuture: false,
  startDate: "",
  notes: "",
};

const formatAmount = (value: number) => (Number.isNaN(value) ? 0 : value);

const mapIncomeSource = (source: {
  id: string;
  source_name: string;
  source_type: IncomeSourceType;
  monthly_amount: number;
  is_active: boolean;
  is_future: boolean;
  start_date?: string | null;
  notes?: string | null;
}): IncomeSourceRecord => ({
  id: source.id,
  name: source.source_name,
  type: source.source_type,
  monthlyAmount: source.monthly_amount,
  isActive: source.is_active,
  isFuture: source.is_future,
  startDate: source.start_date ?? "",
  notes: source.notes ?? "",
});

export default function IncomePage() {
  const user = useAuthStore((state) => state.user);
  const [sources, setSources] = useState<IncomeSourceRecord[]>([]);
  const [draft, setDraft] = useState<IncomeDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<IncomeDraft>(emptyDraft);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadSources = async () => {
      if (!user) {
        if (isMounted) {
          setSources([]);
          setIsLoading(false);
        }
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await incomeQueries.getIncomeSources(user.id);
        if (!isMounted) return;
        setSources(data.map(mapIncomeSource));
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load income sources from Supabase.";
        if (isMounted) setError(message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadSources();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const totals = useMemo(() => {
    return sources.reduce(
      (summary, source) => {
        if (!source.isActive) return summary;
        summary.monthly += source.monthlyAmount;
        return summary;
      },
      { monthly: 0 },
    );
  }, [sources]);

  const upcomingStartDate = useMemo(() => {
    const dates = sources
      .map((source) => source.startDate)
      .filter((date): date is string => Boolean(date));

    if (dates.length === 0) return null;

    return dates.sort()[0] ?? null;
  }, [sources]);

  const handleDraftChange = (
    key: keyof IncomeDraft,
    value: string | number | boolean,
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddSource = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim() || !user) return;

    setError(null);

    try {
      const created = await incomeQueries.createIncomeSource(user.id, {
        source_name: draft.name,
        source_type: draft.type,
        monthly_amount: formatAmount(Number(draft.monthlyAmount)),
        is_active: draft.isActive,
        is_future: draft.isFuture,
        start_date: draft.startDate || undefined,
        notes: draft.notes || undefined,
        sort_order: 0,
      });

      setSources((prev) => [mapIncomeSource(created), ...prev]);
      setDraft(emptyDraft);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to save the income source to Supabase.";
      setError(message);
    }
  };

  const startEdit = (source: IncomeSourceRecord) => {
    setEditingId(source.id);
    setEditDraft({
      name: source.name,
      type: source.type,
      monthlyAmount: source.monthlyAmount,
      isActive: source.isActive,
      isFuture: source.isFuture,
      startDate: source.startDate ?? "",
      notes: source.notes ?? "",
    });
  };

  const handleEditChange = (
    key: keyof IncomeDraft,
    value: string | number | boolean,
  ) => {
    setEditDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    setError(null);

    try {
      const updated = await incomeQueries.updateIncomeSource(editingId, {
        source_name: editDraft.name,
        source_type: editDraft.type,
        monthly_amount: formatAmount(Number(editDraft.monthlyAmount)),
        is_active: editDraft.isActive,
        is_future: editDraft.isFuture,
        start_date: editDraft.startDate || undefined,
        notes: editDraft.notes || undefined,
      });

      setSources((prev) =>
        prev.map((source) =>
          source.id === editingId ? mapIncomeSource(updated) : source,
        ),
      );
      setEditingId(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to update the income source in Supabase.";
      setError(message);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditDraft(emptyDraft);
  };

  const confirmDelete = (sourceId: string) => {
    setPendingDeleteId(sourceId);
  };

  const handleDelete = async (sourceId: string) => {
    setError(null);

    try {
      await incomeQueries.deleteIncomeSource(sourceId);
      setSources((prev) => prev.filter((source) => source.id !== sourceId));
      setPendingDeleteId(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to delete the income source in Supabase.";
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
          <H1 className="mb-2">Income Tracking</H1>
          <Body className="text-lavender-600">
            Capture every income stream and track your monthly earning power.
          </Body>
        </div>

        {!user && (
          <div className="mb-6 rounded-2xl border-2 border-peach-200 bg-peach-50 p-4">
            <Body className="text-peach-700">
              Sign in to sync income sources from Supabase.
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
            <H3 className="mb-2">Active Monthly Income</H3>
            <Amount value={totals.monthly} variant="income" />
            <Body className="text-slate-500 mt-2">Based on active sources</Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Income Sources</H3>
            <Body className="text-slate-700 text-xl font-semibold">
              {sources.length}
            </Body>
            <Body className="text-slate-500 mt-2">Total tracked streams</Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Upcoming Start</H3>
            <Body className="text-slate-700 text-xl font-semibold">
              {upcomingStartDate ?? "No start dates"}
            </Body>
            <Body className="text-slate-500 mt-2">
              Future income start date
            </Body>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="card lg:col-span-1 h-min">
            <H2 className="mb-4">Add Income Source</H2>
            <form onSubmit={handleAddSource} className="space-y-4">
              <div>
                <label htmlFor="income-name">Source Name</label>
                <input
                  id="income-name"
                  className="input-field mt-2"
                  placeholder="Primary Salary"
                  value={draft.name}
                  onChange={(event) =>
                    handleDraftChange("name", event.target.value)
                  }
                  required
                />
              </div>
              <div>
                <label htmlFor="income-type">Source Type</label>
                <select
                  id="income-type"
                  className="input-field mt-2"
                  value={draft.type}
                  onChange={(event) =>
                    handleDraftChange(
                      "type",
                      event.target.value as IncomeSourceType,
                    )
                  }
                >
                  {incomeSourceTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="income-start">Start Date</label>
                <input
                  id="income-start"
                  className="input-field mt-2"
                  type="date"
                  value={draft.startDate}
                  onChange={(event) =>
                    handleDraftChange("startDate", event.target.value)
                  }
                />
              </div>
              <div>
                <label htmlFor="income-amount">Monthly Amount</label>
                <input
                  id="income-amount"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.monthlyAmount}
                  onChange={(event) =>
                    handleDraftChange(
                      "monthlyAmount",
                      Number(event.target.value),
                    )
                  }
                />
              </div>
              <div>
                <label htmlFor="income-notes">Notes</label>
                <textarea
                  id="income-notes"
                  className="input-field mt-2 min-h-24"
                  value={draft.notes}
                  onChange={(event) =>
                    handleDraftChange("notes", event.target.value)
                  }
                />
              </div>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={draft.isActive}
                  onChange={(event) =>
                    handleDraftChange("isActive", event.target.checked)
                  }
                />
                Active source
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={draft.isFuture}
                  onChange={(event) =>
                    handleDraftChange("isFuture", event.target.checked)
                  }
                />
                Future income
              </label>
              <button className="btn-primary w-full" type="submit">
                Save Income Source
              </button>
            </form>
          </section>

          <section className="card lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <H2>Income Sources</H2>
              <Badge variant="new">{sources.length} Sources</Badge>
            </div>

            {isLoading ? (
              <Body className="text-slate-500">Loading income sources...</Body>
            ) : (
              <div className="space-y-4">
                {sources.map((source) => {
                  const isEditing = editingId === source.id;
                  const isConfirmingDelete = pendingDeleteId === source.id;

                  return (
                    <div
                      key={source.id}
                      className="rounded-2xl border-2 border-mint-100 bg-mint-50/40 p-4"
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <H3 className="mb-1">{source.name}</H3>
                          <Body className="text-slate-500">
                            {source.type}
                            {source.startDate
                              ? ` • Starts ${source.startDate}`
                              : ""}
                          </Body>
                        </div>
                        <div className="text-right">
                          <Amount
                            value={source.monthlyAmount}
                            variant="income"
                          />
                          <div className="mt-2 flex items-center justify-end gap-2">
                            <Badge
                              variant={source.isActive ? "active" : "inactive"}
                            >
                              {source.isActive ? "Active" : "Paused"}
                            </Badge>
                            {source.isFuture ? (
                              <Badge variant="new">Future</Badge>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor={`edit-income-name-${source.id}`}>
                              Source Name
                            </label>
                            <input
                              id={`edit-income-name-${source.id}`}
                              className="input-field mt-2"
                              value={editDraft.name}
                              onChange={(event) =>
                                handleEditChange("name", event.target.value)
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-income-type-${source.id}`}>
                              Source Type
                            </label>
                            <select
                              id={`edit-income-type-${source.id}`}
                              className="input-field mt-2"
                              value={editDraft.type}
                              onChange={(event) =>
                                handleEditChange(
                                  "type",
                                  event.target.value as IncomeSourceType,
                                )
                              }
                            >
                              {incomeSourceTypes.map((type) => (
                                <option key={type} value={type}>
                                  {type}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label htmlFor={`edit-income-start-${source.id}`}>
                              Start Date
                            </label>
                            <input
                              id={`edit-income-start-${source.id}`}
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
                            <label htmlFor={`edit-income-amount-${source.id}`}>
                              Monthly Amount
                            </label>
                            <input
                              id={`edit-income-amount-${source.id}`}
                              className="input-field mt-2"
                              type="number"
                              step="0.01"
                              value={editDraft.monthlyAmount}
                              onChange={(event) =>
                                handleEditChange(
                                  "monthlyAmount",
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label htmlFor={`edit-income-notes-${source.id}`}>
                              Notes
                            </label>
                            <textarea
                              id={`edit-income-notes-${source.id}`}
                              className="input-field mt-2 min-h-24"
                              value={editDraft.notes}
                              onChange={(event) =>
                                handleEditChange("notes", event.target.value)
                              }
                            />
                          </div>
                          <label className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={editDraft.isActive}
                              onChange={(event) =>
                                handleEditChange(
                                  "isActive",
                                  event.target.checked,
                                )
                              }
                            />
                            Active source
                          </label>
                          <label className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={editDraft.isFuture}
                              onChange={(event) =>
                                handleEditChange(
                                  "isFuture",
                                  event.target.checked,
                                )
                              }
                            />
                            Future income
                          </label>
                          <div className="flex flex-wrap gap-3">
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
                        <div className="mt-4 flex flex-wrap gap-3">
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => startEdit(source)}
                          >
                            Edit Source
                          </button>
                          <button
                            type="button"
                            className="btn-danger"
                            onClick={() => confirmDelete(source.id)}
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
                                onClick={() => handleDelete(source.id)}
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
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
