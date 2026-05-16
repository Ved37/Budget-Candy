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

const investmentTypes = ["GIC", "TFSA", "RRSP", "Brokerage"] as const;

type InvestmentType = (typeof investmentTypes)[number];

type InvestmentRecord = {
  id: string;
  name: string;
  provider: string;
  type: InvestmentType;
  principal: number;
  rate: number;
  maturityDate: string;
  balance: number;
  isActive: boolean;
};

type InvestmentDraft = Omit<InvestmentRecord, "id">;

const initialInvestments: InvestmentRecord[] = [
  {
    id: "inv-1",
    name: "GIC Winter 2027",
    provider: "Mint Grow",
    type: "GIC",
    principal: 6000,
    rate: 4.2,
    maturityDate: "2027-01-20",
    balance: 6150,
    isActive: true,
  },
  {
    id: "inv-2",
    name: "TFSA Growth",
    provider: "Lavender Wealth",
    type: "TFSA",
    principal: 8200,
    rate: 5.1,
    maturityDate: "2026-12-31",
    balance: 8900,
    isActive: true,
  },
  {
    id: "inv-3",
    name: "RRSP Horizon",
    provider: "Cotton Capital",
    type: "RRSP",
    principal: 12000,
    rate: 4.8,
    maturityDate: "2027-06-30",
    balance: 12880,
    isActive: false,
  },
];

const emptyDraft: InvestmentDraft = {
  name: "",
  provider: "",
  type: "GIC",
  principal: 0,
  rate: 0,
  maturityDate: new Date().toISOString().slice(0, 10),
  balance: 0,
  isActive: true,
};

const formatNumber = (value: number) => (Number.isNaN(value) ? 0 : value);

export default function GicPage() {
  const [investments, setInvestments] =
    useState<InvestmentRecord[]>(initialInvestments);
  const [draft, setDraft] = useState<InvestmentDraft>(emptyDraft);

  const totals = useMemo(() => {
    return investments.reduce(
      (summary, investment) => {
        summary.principal += investment.principal;
        summary.balance += investment.balance;
        summary.activeCount += investment.isActive ? 1 : 0;
        return summary;
      },
      { principal: 0, balance: 0, activeCount: 0 },
    );
  }, [investments]);

  const projectedReturns = useMemo(() => {
    return investments.reduce((sum, investment) => {
      const projected = investment.principal * (investment.rate / 100);
      return sum + projected;
    }, 0);
  }, [investments]);

  const handleDraftChange = (
    key: keyof InvestmentDraft,
    value: string | number | boolean,
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddInvestment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim()) return;

    const newInvestment: InvestmentRecord = {
      id: `inv-${crypto.randomUUID()}`,
      ...draft,
      principal: formatNumber(Number(draft.principal)),
      rate: formatNumber(Number(draft.rate)),
      balance: formatNumber(Number(draft.balance)),
    };

    setInvestments((prev) => [newInvestment, ...prev]);
    setDraft({ ...emptyDraft, maturityDate: draft.maturityDate });
  };

  const maturitySoon = useMemo(() => {
    const upcoming = investments
      .filter((investment) => investment.isActive)
      .sort((a, b) => a.maturityDate.localeCompare(b.maturityDate))
      .slice(0, 3);
    return upcoming;
  }, [investments]);

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <H1 className="mb-2">GIC & Investments</H1>
          <Body className="text-lavender-600">
            Track maturity dates, portfolio balance, and projected returns.
          </Body>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Total Principal</H3>
            <Amount value={totals.principal} variant="savings" />
            <Body className="text-slate-500 mt-2">
              Principal across accounts
            </Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Portfolio Balance</H3>
            <Amount value={totals.balance} variant="savings" />
            <Body className="text-slate-500 mt-2">Including growth</Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Projected Returns</H3>
            <Amount value={projectedReturns} variant="income" />
            <Body className="text-slate-500 mt-2">Annualized estimate</Body>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="card lg:col-span-1 h-min">
            <H2 className="mb-4">Add Investment</H2>
            <form onSubmit={handleAddInvestment} className="space-y-4">
              <div>
                <label htmlFor="investment-name">Investment Name</label>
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
                <label htmlFor="investment-provider">Provider</label>
                <input
                  id="investment-provider"
                  className="input-field mt-2"
                  placeholder="Mint Grow"
                  value={draft.provider}
                  onChange={(event) =>
                    handleDraftChange("provider", event.target.value)
                  }
                  required
                />
              </div>
              <div>
                <label htmlFor="investment-type">Investment Type</label>
                <select
                  id="investment-type"
                  className="input-field mt-2"
                  value={draft.type}
                  onChange={(event) =>
                    handleDraftChange(
                      "type",
                      event.target.value as InvestmentType,
                    )
                  }
                >
                  {investmentTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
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
                <label htmlFor="investment-balance">Current Balance</label>
                <input
                  id="investment-balance"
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
                <label htmlFor="investment-maturity">Maturity Date</label>
                <input
                  id="investment-maturity"
                  className="input-field mt-2"
                  type="date"
                  value={draft.maturityDate}
                  onChange={(event) =>
                    handleDraftChange("maturityDate", event.target.value)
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
                Active investment
              </label>
              <button className="btn-primary w-full" type="submit">
                Save Investment
              </button>
            </form>
          </section>

          <section className="card lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <H2>Portfolio Overview</H2>
              <Badge variant="new">{investments.length} Holdings</Badge>
            </div>

            <div className="space-y-4">
              {investments.map((investment) => (
                <div
                  key={investment.id}
                  className="rounded-2xl border-2 border-lavender-100 bg-lavender-50/40 p-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <H3 className="mb-1">{investment.name}</H3>
                      <Body className="text-slate-500">
                        {investment.provider} • {investment.type}
                      </Body>
                    </div>
                    <div className="text-right">
                      <Amount value={investment.balance} variant="savings" />
                      <div className="mt-2">
                        <Badge
                          variant={investment.isActive ? "active" : "inactive"}
                        >
                          {investment.isActive ? "Active" : "Paused"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-slate-600">
                    <div>
                      <span className="font-semibold">Principal:</span> $
                      {investment.principal}
                    </div>
                    <div>
                      <span className="font-semibold">Rate:</span>{" "}
                      {investment.rate}%
                    </div>
                    <div>
                      <span className="font-semibold">Maturity:</span>{" "}
                      {investment.maturityDate}
                    </div>
                  </div>
                </div>
              ))}
            </div>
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
                    {investment.provider} • {investment.type}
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
