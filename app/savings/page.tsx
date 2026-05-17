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
import { savingsQueries } from "@/lib/db.queries";
import type { DebtPriority } from "@/lib/database.types";

const priorityOptions: DebtPriority[] = ["High", "Medium", "Low"];

type SavingsBucketRecord = {
  id: string;
  name: string;
  purpose: string;
  emoji: string;
  currentBalance: number;
  targetAmount: number;
  monthlyContribution: number;
  priority: DebtPriority;
  isLocked: boolean;
};

type BucketDraft = Omit<SavingsBucketRecord, "id">;

const emptyDraft: BucketDraft = {
  name: "",
  purpose: "",
  emoji: "💰",
  currentBalance: 0,
  targetAmount: 0,
  monthlyContribution: 0,
  priority: "Medium",
  isLocked: false,
};

const formatNumber = (value: number) => (Number.isNaN(value) ? 0 : value);

const mapBucket = (bucket: {
  id: string;
  bucket_name: string;
  purpose?: string | null;
  emoji_icon: string;
  current_balance: number;
  target_amount?: number | null;
  monthly_contribution: number;
  priority: DebtPriority;
  is_locked: boolean;
}): SavingsBucketRecord => ({
  id: bucket.id,
  name: bucket.bucket_name,
  purpose: bucket.purpose ?? "",
  emoji: bucket.emoji_icon,
  currentBalance: bucket.current_balance,
  targetAmount: bucket.target_amount ?? 0,
  monthlyContribution: bucket.monthly_contribution,
  priority: bucket.priority,
  isLocked: bucket.is_locked,
});

export default function SavingsPage() {
  const user = useAuthStore((state) => state.user);
  const [buckets, setBuckets] = useState<SavingsBucketRecord[]>([]);
  const [draft, setDraft] = useState<BucketDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<BucketDraft>(emptyDraft);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadBuckets = async () => {
      if (!user) {
        if (isMounted) {
          setBuckets([]);
          setIsLoading(false);
        }
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await savingsQueries.getBuckets(user.id);
        if (!isMounted) return;
        setBuckets(data.map(mapBucket));
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load savings buckets from Supabase.";
        if (isMounted) setError(message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadBuckets();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const totals = useMemo(() => {
    return buckets.reduce(
      (summary, bucket) => {
        summary.target += bucket.targetAmount;
        summary.saved += bucket.currentBalance;
        summary.activeCount += bucket.isLocked ? 0 : 1;
        return summary;
      },
      { target: 0, saved: 0, activeCount: 0 },
    );
  }, [buckets]);

  const handleDraftChange = (
    key: keyof BucketDraft,
    value: string | number | boolean,
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddGoal = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim() || !user) return;

    setError(null);

    try {
      const created = await savingsQueries.createBucket(user.id, {
        bucket_name: draft.name,
        purpose: draft.purpose,
        emoji_icon: draft.emoji,
        current_balance: formatNumber(Number(draft.currentBalance)),
        target_amount: formatNumber(Number(draft.targetAmount)),
        monthly_contribution: formatNumber(Number(draft.monthlyContribution)),
        priority: draft.priority,
        is_locked: draft.isLocked,
        sort_order: 0,
      });

      setBuckets((prev) => [mapBucket(created), ...prev]);
      setDraft(emptyDraft);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to save the savings bucket to Supabase.";
      setError(message);
    }
  };

  const startEdit = (bucket: SavingsBucketRecord) => {
    setEditingId(bucket.id);
    setEditDraft({
      name: bucket.name,
      purpose: bucket.purpose,
      emoji: bucket.emoji,
      currentBalance: bucket.currentBalance,
      targetAmount: bucket.targetAmount,
      monthlyContribution: bucket.monthlyContribution,
      priority: bucket.priority,
      isLocked: bucket.isLocked,
    });
  };

  const handleEditChange = (
    key: keyof BucketDraft,
    value: string | number | boolean,
  ) => {
    setEditDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    setError(null);

    try {
      const updated = await savingsQueries.updateBucket(editingId, {
        bucket_name: editDraft.name,
        purpose: editDraft.purpose,
        emoji_icon: editDraft.emoji,
        current_balance: formatNumber(Number(editDraft.currentBalance)),
        target_amount: formatNumber(Number(editDraft.targetAmount)),
        monthly_contribution: formatNumber(
          Number(editDraft.monthlyContribution),
        ),
        priority: editDraft.priority,
        is_locked: editDraft.isLocked,
      });

      setBuckets((prev) =>
        prev.map((bucket) =>
          bucket.id === editingId ? mapBucket(updated) : bucket,
        ),
      );
      setEditingId(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to update the savings bucket in Supabase.";
      setError(message);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditDraft(emptyDraft);
  };

  const confirmDelete = (bucketId: string) => {
    setPendingDeleteId(bucketId);
  };

  const handleDelete = async (bucketId: string) => {
    setError(null);

    try {
      await savingsQueries.deleteBucket(bucketId);
      setBuckets((prev) => prev.filter((bucket) => bucket.id !== bucketId));
      setPendingDeleteId(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to delete the savings bucket in Supabase.";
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
          <H1 className="mb-2">Savings Goals</H1>
          <Body className="text-lavender-600">
            Set goals, track progress, and celebrate every milestone.
          </Body>
        </div>

        {!user && (
          <div className="mb-6 rounded-2xl border-2 border-peach-200 bg-peach-50 p-4">
            <Body className="text-peach-700">
              Sign in to sync savings buckets from Supabase.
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
            <H3 className="mb-2">Total Goals Target</H3>
            <Amount value={totals.target} variant="savings" />
            <Body className="text-slate-500 mt-2">Combined targets</Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Total Saved</H3>
            <Amount value={totals.saved} variant="savings" />
            <Body className="text-slate-500 mt-2">Across active goals</Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Active Goals</H3>
            <Body className="text-slate-700 text-xl font-semibold">
              {totals.activeCount}
            </Body>
            <Body className="text-slate-500 mt-2">Currently in progress</Body>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="card lg:col-span-1 h-min">
            <H2 className="mb-4">Create Goal</H2>
            <form onSubmit={handleAddGoal} className="space-y-4">
              <div>
                <label htmlFor="goal-name">Goal Name</label>
                <input
                  id="goal-name"
                  className="input-field mt-2"
                  placeholder="Emergency Cushion"
                  value={draft.name}
                  onChange={(event) =>
                    handleDraftChange("name", event.target.value)
                  }
                  required
                />
              </div>
              <div>
                <label htmlFor="goal-purpose">Purpose</label>
                <input
                  id="goal-purpose"
                  className="input-field mt-2"
                  placeholder="Emergency fund"
                  value={draft.purpose}
                  onChange={(event) =>
                    handleDraftChange("purpose", event.target.value)
                  }
                />
              </div>
              <div>
                <label htmlFor="goal-emoji">Emoji</label>
                <input
                  id="goal-emoji"
                  className="input-field mt-2"
                  value={draft.emoji}
                  onChange={(event) =>
                    handleDraftChange("emoji", event.target.value)
                  }
                />
              </div>
              <div>
                <label htmlFor="goal-target">Target Amount</label>
                <input
                  id="goal-target"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.targetAmount}
                  onChange={(event) =>
                    handleDraftChange(
                      "targetAmount",
                      Number(event.target.value),
                    )
                  }
                />
              </div>
              <div>
                <label htmlFor="goal-saved">Already Saved</label>
                <input
                  id="goal-saved"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.currentBalance}
                  onChange={(event) =>
                    handleDraftChange(
                      "currentBalance",
                      Number(event.target.value),
                    )
                  }
                />
              </div>
              <div>
                <label htmlFor="goal-monthly">Monthly Contribution</label>
                <input
                  id="goal-monthly"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.monthlyContribution}
                  onChange={(event) =>
                    handleDraftChange(
                      "monthlyContribution",
                      Number(event.target.value),
                    )
                  }
                />
              </div>
              <div>
                <label htmlFor="goal-priority">Priority</label>
                <select
                  id="goal-priority"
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
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={draft.isLocked}
                  onChange={(event) =>
                    handleDraftChange("isLocked", event.target.checked)
                  }
                />
                Lock goal
              </label>
              <button className="btn-primary w-full" type="submit">
                Save Goal
              </button>
            </form>
          </section>

          <section className="card lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <H2>Goals Overview</H2>
              <Badge variant="new">{buckets.length} Goals</Badge>
            </div>

            {isLoading ? (
              <Body className="text-slate-500">Loading goals...</Body>
            ) : (
              <div className="space-y-4">
                {buckets.map((goal) => {
                  const progress =
                    goal.targetAmount > 0
                      ? (goal.currentBalance / goal.targetAmount) * 100
                      : 0;
                  const progressLabel = `${Math.min(progress, 100).toFixed(0)}%`;
                  const milestone =
                    progress >= 75
                      ? "Almost there"
                      : progress >= 50
                        ? "Halfway"
                        : "Getting started";

                  const isEditing = editingId === goal.id;
                  const isConfirmingDelete = pendingDeleteId === goal.id;

                  return (
                    <div
                      key={goal.id}
                      className="rounded-2xl border-2 border-lavender-100 bg-lavender-50/40 p-4"
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <H3 className="mb-1">
                            {goal.emoji} {goal.name}
                          </H3>
                          <Body className="text-slate-500">
                            {goal.purpose || "No purpose"}
                          </Body>
                        </div>
                        <div className="text-right">
                          <Amount
                            value={goal.currentBalance}
                            variant="savings"
                          />
                          <div className="mt-2">
                            <Badge
                              variant={goal.isLocked ? "inactive" : "active"}
                            >
                              {goal.isLocked ? "Locked" : "Active"}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label htmlFor={`edit-name-${goal.id}`}>
                              Goal Name
                            </label>
                            <input
                              id={`edit-name-${goal.id}`}
                              className="input-field mt-2"
                              value={editDraft.name}
                              onChange={(event) =>
                                handleEditChange("name", event.target.value)
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-purpose-${goal.id}`}>
                              Purpose
                            </label>
                            <input
                              id={`edit-purpose-${goal.id}`}
                              className="input-field mt-2"
                              value={editDraft.purpose}
                              onChange={(event) =>
                                handleEditChange("purpose", event.target.value)
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-emoji-${goal.id}`}>
                              Emoji
                            </label>
                            <input
                              id={`edit-emoji-${goal.id}`}
                              className="input-field mt-2"
                              value={editDraft.emoji}
                              onChange={(event) =>
                                handleEditChange("emoji", event.target.value)
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-target-${goal.id}`}>
                              Target Amount
                            </label>
                            <input
                              id={`edit-target-${goal.id}`}
                              className="input-field mt-2"
                              type="number"
                              step="0.01"
                              value={editDraft.targetAmount}
                              onChange={(event) =>
                                handleEditChange(
                                  "targetAmount",
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-saved-${goal.id}`}>
                              Current Balance
                            </label>
                            <input
                              id={`edit-saved-${goal.id}`}
                              className="input-field mt-2"
                              type="number"
                              step="0.01"
                              value={editDraft.currentBalance}
                              onChange={(event) =>
                                handleEditChange(
                                  "currentBalance",
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-monthly-${goal.id}`}>
                              Monthly Contribution
                            </label>
                            <input
                              id={`edit-monthly-${goal.id}`}
                              className="input-field mt-2"
                              type="number"
                              step="0.01"
                              value={editDraft.monthlyContribution}
                              onChange={(event) =>
                                handleEditChange(
                                  "monthlyContribution",
                                  Number(event.target.value),
                                )
                              }
                            />
                          </div>
                          <div>
                            <label htmlFor={`edit-priority-${goal.id}`}>
                              Priority
                            </label>
                            <select
                              id={`edit-priority-${goal.id}`}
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
                          <label className="flex items-center gap-3 md:col-span-2">
                            <input
                              type="checkbox"
                              checked={editDraft.isLocked}
                              onChange={(event) =>
                                handleEditChange(
                                  "isLocked",
                                  event.target.checked,
                                )
                              }
                            />
                            Lock goal
                          </label>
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
                        <>
                          <div className="mt-4">
                            <div className="flex items-center justify-between text-sm text-slate-600">
                              <span>{progressLabel} funded</span>
                              <span>{milestone}</span>
                            </div>
                            <div className="progress-track mt-2">
                              <div
                                className={`progress-fill ${progress >= 75 ? "near-complete" : ""}`}
                                style={{ width: `${Math.min(progress, 100)}%` }}
                              ></div>
                            </div>
                            <div className="mt-3 grid grid-cols-2 text-sm text-slate-600">
                              <span>Target: ${goal.targetAmount}</span>
                              <span className="text-right">
                                Remaining: $
                                {Math.max(
                                  goal.targetAmount - goal.currentBalance,
                                  0,
                                )}
                              </span>
                            </div>
                          </div>
                          <div className="mt-4 flex flex-wrap gap-3">
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={() => startEdit(goal)}
                            >
                              Edit Goal
                            </button>
                            <button
                              type="button"
                              className="btn-danger"
                              onClick={() => confirmDelete(goal.id)}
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
                                  onClick={() => handleDelete(goal.id)}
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
                        </>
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
            <H2 className="mb-4">Milestone Tracker</H2>
            <div className="space-y-3">
              {buckets.map((goal) => (
                <div
                  key={goal.id}
                  className="rounded-2xl border border-mint-100 bg-mint-50/60 p-3"
                >
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>{goal.name}</span>
                    <Badge variant="new">Next reward</Badge>
                  </div>
                  <Body className="text-slate-500 mt-2">
                    Celebrate at ${Math.round(goal.targetAmount * 0.5)} saved.
                  </Body>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <H2 className="mb-4">Goal Celebration Ideas</H2>
            <div className="h-52 rounded-2xl bg-linear-to-br from-mint-100 via-lavender-100 to-pink-100 flex items-center justify-center">
              <Body className="text-slate-600">Celebrations coming soon</Body>
            </div>
          </section>
        </div>

        <section className="card mt-6">
          <H2 className="mb-4">Goal Milestones</H2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-pink-100 bg-pink-50/60 p-4">
              <H3 className="mb-2">Starter Milestone</H3>
              <Body className="text-slate-600">
                Reward yourself when you hit 25% of your target.
              </Body>
            </div>
            <div className="rounded-2xl border border-lavender-100 bg-lavender-50/50 p-4">
              <H3 className="mb-2">Momentum Milestone</H3>
              <Body className="text-slate-600">
                Plan a small treat for reaching the halfway mark.
              </Body>
            </div>
            <div className="rounded-2xl border border-mint-100 bg-mint-50/50 p-4">
              <H3 className="mb-2">Victory Milestone</H3>
              <Body className="text-slate-600">
                Celebrate with a full experience when you reach 100%.
              </Body>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
