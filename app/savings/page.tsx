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

const goalCategories = [
  "Emergency",
  "Vacation",
  "Home",
  "Education",
  "Lifestyle",
] as const;

type GoalCategory = (typeof goalCategories)[number];

type SavingsGoal = {
  id: string;
  name: string;
  category: GoalCategory;
  target: number;
  saved: number;
  dueDate: string;
  isActive: boolean;
};

type GoalDraft = Omit<SavingsGoal, "id">;

const initialGoals: SavingsGoal[] = [
  {
    id: "goal-1",
    name: "Emergency Cushion",
    category: "Emergency",
    target: 5000,
    saved: 2100,
    dueDate: "2026-11-30",
    isActive: true,
  },
  {
    id: "goal-2",
    name: "Paris Getaway",
    category: "Vacation",
    target: 3200,
    saved: 1400,
    dueDate: "2026-08-15",
    isActive: true,
  },
  {
    id: "goal-3",
    name: "Home Refresh",
    category: "Home",
    target: 4200,
    saved: 600,
    dueDate: "2027-01-10",
    isActive: false,
  },
];

const emptyDraft: GoalDraft = {
  name: "",
  category: "Emergency",
  target: 0,
  saved: 0,
  dueDate: new Date().toISOString().slice(0, 10),
  isActive: true,
};

const formatNumber = (value: number) => (Number.isNaN(value) ? 0 : value);

export default function SavingsPage() {
  const [goals, setGoals] = useState<SavingsGoal[]>(initialGoals);
  const [draft, setDraft] = useState<GoalDraft>(emptyDraft);

  const totals = useMemo(() => {
    return goals.reduce(
      (summary, goal) => {
        summary.target += goal.target;
        summary.saved += goal.saved;
        summary.activeCount += goal.isActive ? 1 : 0;
        return summary;
      },
      { target: 0, saved: 0, activeCount: 0 },
    );
  }, [goals]);

  const handleDraftChange = (
    key: keyof GoalDraft,
    value: string | number | boolean,
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddGoal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim()) return;

    const newGoal: SavingsGoal = {
      id: `goal-${crypto.randomUUID()}`,
      ...draft,
      target: formatNumber(Number(draft.target)),
      saved: formatNumber(Number(draft.saved)),
    };

    setGoals((prev) => [newGoal, ...prev]);
    setDraft({ ...emptyDraft, dueDate: draft.dueDate });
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
                <label htmlFor="goal-category">Category</label>
                <select
                  id="goal-category"
                  className="input-field mt-2"
                  value={draft.category}
                  onChange={(event) =>
                    handleDraftChange(
                      "category",
                      event.target.value as GoalCategory,
                    )
                  }
                >
                  {goalCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="goal-target">Target Amount</label>
                <input
                  id="goal-target"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.target}
                  onChange={(event) =>
                    handleDraftChange("target", Number(event.target.value))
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
                  value={draft.saved}
                  onChange={(event) =>
                    handleDraftChange("saved", Number(event.target.value))
                  }
                />
              </div>
              <div>
                <label htmlFor="goal-date">Target Date</label>
                <input
                  id="goal-date"
                  className="input-field mt-2"
                  type="date"
                  value={draft.dueDate}
                  onChange={(event) =>
                    handleDraftChange("dueDate", event.target.value)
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
                Active goal
              </label>
              <button className="btn-primary w-full" type="submit">
                Save Goal
              </button>
            </form>
          </section>

          <section className="card lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <H2>Goals Overview</H2>
              <Badge variant="new">{goals.length} Goals</Badge>
            </div>

            <div className="space-y-4">
              {goals.map((goal) => {
                const progress =
                  goal.target > 0 ? (goal.saved / goal.target) * 100 : 0;
                const progressLabel = `${Math.min(progress, 100).toFixed(0)}%`;
                const milestone =
                  progress >= 75
                    ? "Almost there"
                    : progress >= 50
                      ? "Halfway"
                      : "Getting started";

                return (
                  <div
                    key={goal.id}
                    className="rounded-2xl border-2 border-lavender-100 bg-lavender-50/40 p-4"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <H3 className="mb-1">{goal.name}</H3>
                        <Body className="text-slate-500">
                          {goal.category} • Target by {goal.dueDate}
                        </Body>
                      </div>
                      <div className="text-right">
                        <Amount value={goal.saved} variant="savings" />
                        <div className="mt-2">
                          <Badge
                            variant={goal.isActive ? "active" : "inactive"}
                          >
                            {goal.isActive ? "Active" : "Paused"}
                          </Badge>
                        </div>
                      </div>
                    </div>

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
                        <span>Target: ${goal.target}</span>
                        <span className="text-right">
                          Remaining: ${Math.max(goal.target - goal.saved, 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <section className="card">
            <H2 className="mb-4">Milestone Tracker</H2>
            <div className="space-y-3">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className="rounded-2xl border border-mint-100 bg-mint-50/60 p-3"
                >
                  <div className="flex items-center justify-between text-sm text-slate-600">
                    <span>{goal.name}</span>
                    <Badge variant="new">Next reward</Badge>
                  </div>
                  <Body className="text-slate-500 mt-2">
                    Celebrate at ${Math.round(goal.target * 0.5)} saved.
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
