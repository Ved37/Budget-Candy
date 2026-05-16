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

const debtTypes = [
  "Credit Card",
  "Student Loan",
  "Auto Loan",
  "Mortgage",
] as const;

type DebtType = (typeof debtTypes)[number];

type DebtRecord = {
  id: string;
  name: string;
  lender: string;
  type: DebtType;
  balance: number;
  interestRate: number;
  minimumPayment: number;
  isActive: boolean;
};

type DebtDraft = Omit<DebtRecord, "id">;

const initialDebts: DebtRecord[] = [
  {
    id: "debt-1",
    name: "Rewards Card",
    lender: "Peach Rewards",
    type: "Credit Card",
    balance: 1260.32,
    interestRate: 19.99,
    minimumPayment: 65,
    isActive: true,
  },
  {
    id: "debt-2",
    name: "Student Loan",
    lender: "Maple Loans",
    type: "Student Loan",
    balance: 14500,
    interestRate: 5.6,
    minimumPayment: 220,
    isActive: true,
  },
  {
    id: "debt-3",
    name: "Auto Loan",
    lender: "Mint Motors",
    type: "Auto Loan",
    balance: 8200,
    interestRate: 6.4,
    minimumPayment: 280,
    isActive: true,
  },
];

const emptyDraft: DebtDraft = {
  name: "",
  lender: "",
  type: "Credit Card",
  balance: 0,
  interestRate: 0,
  minimumPayment: 0,
  isActive: true,
};

const formatNumber = (value: number) => (Number.isNaN(value) ? 0 : value);

export default function DebtPage() {
  const [debts, setDebts] = useState<DebtRecord[]>(initialDebts);
  const [draft, setDraft] = useState<DebtDraft>(emptyDraft);

  const totals = useMemo(() => {
    return debts.reduce(
      (summary, debt) => {
        summary.total += debt.balance;
        summary.monthly += debt.minimumPayment;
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

  const handleDraftChange = (
    key: keyof DebtDraft,
    value: string | number | boolean,
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddDebt = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim()) return;

    const newDebt: DebtRecord = {
      id: `debt-${crypto.randomUUID()}`,
      ...draft,
      balance: formatNumber(Number(draft.balance)),
      interestRate: formatNumber(Number(draft.interestRate)),
      minimumPayment: formatNumber(Number(draft.minimumPayment)),
    };

    setDebts((prev) => [newDebt, ...prev]);
    setDraft(emptyDraft);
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
              {debts.find((debt) => debt.interestRate >= 10)?.name ?? "None"}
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
                  required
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
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={draft.isActive}
                  onChange={(event) =>
                    handleDraftChange("isActive", event.target.checked)
                  }
                />
                Active debt
              </label>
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

            <div className="space-y-4">
              {debts.map((debt) => (
                <div
                  key={debt.id}
                  className="rounded-2xl border-2 border-peach-100 bg-peach-50/40 p-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <H3 className="mb-1">{debt.name}</H3>
                      <Body className="text-slate-500">
                        {debt.lender} • {debt.type}
                      </Body>
                    </div>
                    <div className="text-right">
                      <Amount value={debt.balance} variant="debt" />
                      <div className="mt-2">
                        <Badge variant={debt.isActive ? "active" : "inactive"}>
                          {debt.isActive ? "Active" : "Paused"}
                        </Badge>
                      </div>
                    </div>
                  </div>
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
                      <span className="font-semibold">Status:</span>{" "}
                      {debt.isActive ? "On Track" : "Paused"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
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
