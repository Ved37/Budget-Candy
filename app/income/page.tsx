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

const incomeFrequencies = [
  "Weekly",
  "Biweekly",
  "Monthly",
  "Quarterly",
] as const;

type IncomeFrequency = (typeof incomeFrequencies)[number];

type IncomeSource = {
  id: string;
  name: string;
  payer: string;
  frequency: IncomeFrequency;
  amount: number;
  isActive: boolean;
};

type IncomeDraft = Omit<IncomeSource, "id">;

const initialSources: IncomeSource[] = [
  {
    id: "inc-1",
    name: "Primary Salary",
    payer: "Candy Studio",
    frequency: "Biweekly",
    amount: 3200,
    isActive: true,
  },
  {
    id: "inc-2",
    name: "Freelance Design",
    payer: "Sparkle Collective",
    frequency: "Monthly",
    amount: 850,
    isActive: true,
  },
  {
    id: "inc-3",
    name: "Investment Dividends",
    payer: "Mint Growth",
    frequency: "Quarterly",
    amount: 620,
    isActive: false,
  },
];

const emptyDraft: IncomeDraft = {
  name: "",
  payer: "",
  frequency: "Monthly",
  amount: 0,
  isActive: true,
};

const formatAmount = (value: number) => (Number.isNaN(value) ? 0 : value);

export default function IncomePage() {
  const [sources, setSources] = useState<IncomeSource[]>(initialSources);
  const [draft, setDraft] = useState<IncomeDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<IncomeDraft>(emptyDraft);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const totals = useMemo(() => {
    return sources.reduce(
      (summary, source) => {
        if (!source.isActive) return summary;
        summary.monthly += source.amount;
        return summary;
      },
      { monthly: 0 },
    );
  }, [sources]);

  const handleDraftChange = (
    key: keyof IncomeDraft,
    value: string | number | boolean,
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddSource = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim()) return;

    const newSource: IncomeSource = {
      id: `inc-${crypto.randomUUID()}`,
      ...draft,
      amount: formatAmount(Number(draft.amount)),
    };

    setSources((prev) => [newSource, ...prev]);
    setDraft(emptyDraft);
  };

  const startEdit = (source: IncomeSource) => {
    setEditingId(source.id);
    setEditDraft({
      name: source.name,
      payer: source.payer,
      frequency: source.frequency,
      amount: source.amount,
      isActive: source.isActive,
    });
  };

  const handleEditChange = (
    key: keyof IncomeDraft,
    value: string | number | boolean,
  ) => {
    setEditDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveEdit = () => {
    if (!editingId) return;
    setSources((prev) =>
      prev.map((source) =>
        source.id === editingId
          ? {
              ...source,
              ...editDraft,
              amount: formatAmount(Number(editDraft.amount)),
            }
          : source,
      ),
    );
    setEditingId(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditDraft(emptyDraft);
  };

  const confirmDelete = (sourceId: string) => {
    setPendingDeleteId(sourceId);
  };

  const handleDelete = (sourceId: string) => {
    setSources((prev) => prev.filter((source) => source.id !== sourceId));
    setPendingDeleteId(null);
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
            <H3 className="mb-2">Next Payout</H3>
            <Body className="text-slate-700 text-xl font-semibold">
              May 15, 2026
            </Body>
            <Body className="text-slate-500 mt-2">Primary Salary</Body>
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
                <label htmlFor="income-payer">Payer / Employer</label>
                <input
                  id="income-payer"
                  className="input-field mt-2"
                  placeholder="Candy Studio"
                  value={draft.payer}
                  onChange={(event) =>
                    handleDraftChange("payer", event.target.value)
                  }
                  required
                />
              </div>
              <div>
                <label htmlFor="income-frequency">Frequency</label>
                <select
                  id="income-frequency"
                  className="input-field mt-2"
                  value={draft.frequency}
                  onChange={(event) =>
                    handleDraftChange(
                      "frequency",
                      event.target.value as IncomeFrequency,
                    )
                  }
                >
                  {incomeFrequencies.map((freq) => (
                    <option key={freq} value={freq}>
                      {freq}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="income-amount">Monthly Amount</label>
                <input
                  id="income-amount"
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
                  checked={draft.isActive}
                  onChange={(event) =>
                    handleDraftChange("isActive", event.target.checked)
                  }
                />
                Active source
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
                          {source.payer} • {source.frequency}
                        </Body>
                      </div>
                      <div className="text-right">
                        <Amount value={source.amount} variant="income" />
                        <div className="mt-2">
                          <Badge
                            variant={source.isActive ? "active" : "inactive"}
                          >
                            {source.isActive ? "Active" : "Paused"}
                          </Badge>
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
                          <label htmlFor={`edit-income-payer-${source.id}`}>
                            Payer
                          </label>
                          <input
                            id={`edit-income-payer-${source.id}`}
                            className="input-field mt-2"
                            value={editDraft.payer}
                            onChange={(event) =>
                              handleEditChange("payer", event.target.value)
                            }
                          />
                        </div>
                        <div>
                          <label htmlFor={`edit-income-frequency-${source.id}`}>
                            Frequency
                          </label>
                          <select
                            id={`edit-income-frequency-${source.id}`}
                            className="input-field mt-2"
                            value={editDraft.frequency}
                            onChange={(event) =>
                              handleEditChange(
                                "frequency",
                                event.target.value as IncomeFrequency,
                              )
                            }
                          >
                            {incomeFrequencies.map((freq) => (
                              <option key={freq} value={freq}>
                                {freq}
                              </option>
                            ))}
                          </select>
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
                            value={editDraft.amount}
                            onChange={(event) =>
                              handleEditChange(
                                "amount",
                                Number(event.target.value),
                              )
                            }
                          />
                        </div>
                        <label className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={editDraft.isActive}
                            onChange={(event) =>
                              handleEditChange("isActive", event.target.checked)
                            }
                          />
                          Active source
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
                          Edit Details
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
          </section>
        </div>
      </div>
    </div>
  );
}
