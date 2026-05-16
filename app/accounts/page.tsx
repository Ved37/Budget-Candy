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

const accountTypes = ["Bank", "Credit Card", "Investment", "GIC"] as const;

type AccountType = (typeof accountTypes)[number];

type AccountRecord = {
  id: string;
  name: string;
  institution: string;
  type: AccountType;
  balance: number;
  isActive: boolean;
};

type AccountDraft = Omit<AccountRecord, "id">;

const initialAccounts: AccountRecord[] = [
  {
    id: "acc-1",
    name: "Everyday Checking",
    institution: "Cotton Candy Bank",
    type: "Bank",
    balance: 4820.45,
    isActive: true,
  },
  {
    id: "acc-2",
    name: "Dream Saver",
    institution: "Lavender Credit Union",
    type: "Investment",
    balance: 18250.0,
    isActive: true,
  },
  {
    id: "acc-3",
    name: "Rewards Card",
    institution: "Peach Rewards",
    type: "Credit Card",
    balance: -1260.32,
    isActive: true,
  },
  {
    id: "acc-4",
    name: "GIC Winter 2027",
    institution: "Mint Grow",
    type: "GIC",
    balance: 6500,
    isActive: false,
  },
];

const emptyDraft: AccountDraft = {
  name: "",
  institution: "",
  type: "Bank",
  balance: 0,
  isActive: true,
};

const formatBalance = (value: number) => (Number.isNaN(value) ? 0 : value);

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<AccountRecord[]>(initialAccounts);
  const [draft, setDraft] = useState<AccountDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<AccountDraft>(emptyDraft);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const totals = useMemo(() => {
    return accounts.reduce(
      (summary, account) => {
        const balance = account.balance;
        if (balance >= 0) {
          summary.assets += balance;
        } else {
          summary.debt += Math.abs(balance);
        }
        return summary;
      },
      { assets: 0, debt: 0 },
    );
  }, [accounts]);

  const handleDraftChange = (
    key: keyof AccountDraft,
    value: string | number | boolean,
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddAccount = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim()) return;

    const newAccount: AccountRecord = {
      id: `acc-${crypto.randomUUID()}`,
      ...draft,
      balance: formatBalance(Number(draft.balance)),
    };

    setAccounts((prev) => [newAccount, ...prev]);
    setDraft(emptyDraft);
  };

  const startEdit = (account: AccountRecord) => {
    setEditingId(account.id);
    setEditDraft({
      name: account.name,
      institution: account.institution,
      type: account.type,
      balance: account.balance,
      isActive: account.isActive,
    });
  };

  const handleEditChange = (
    key: keyof AccountDraft,
    value: string | number | boolean,
  ) => {
    setEditDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveEdit = () => {
    if (!editingId) return;
    setAccounts((prev) =>
      prev.map((account) =>
        account.id === editingId
          ? {
              ...account,
              ...editDraft,
              balance: formatBalance(Number(editDraft.balance)),
            }
          : account,
      ),
    );
    setEditingId(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditDraft(emptyDraft);
  };

  const confirmDelete = (accountId: string) => {
    setPendingDeleteId(accountId);
  };

  const handleDelete = (accountId: string) => {
    setAccounts((prev) => prev.filter((account) => account.id !== accountId));
    setPendingDeleteId(null);
  };

  const handleCancelDelete = () => {
    setPendingDeleteId(null);
  };

  const balanceVariant = (account: AccountRecord) => {
    if (account.type === "Credit Card") return "debt";
    if (account.type === "Investment" || account.type === "GIC")
      return "savings";
    return account.balance >= 0 ? "income" : "debt";
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 via-lavender-50 to-mint-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <H1 className="mb-2">Accounts Management</H1>
          <Body className="text-lavender-600">
            Track balances across bank accounts, cards, investments, and GICs.
          </Body>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Total Assets</H3>
            <Amount value={totals.assets} variant="income" />
            <Body className="text-slate-500 mt-2">Active accounts only</Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Total Debt</H3>
            <Amount value={totals.debt} variant="debt" />
            <Body className="text-slate-500 mt-2">Credit cards & loans</Body>
          </div>
          <div className="kpi-card border-l-0">
            <H3 className="mb-2">Net Position</H3>
            <Amount value={totals.assets - totals.debt} variant="savings" />
            <Body className="text-slate-500 mt-2">Assets minus debt</Body>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="card lg:col-span-1 h-min">
            <H2 className="mb-4">Add Account</H2>
            <form onSubmit={handleAddAccount} className="space-y-4">
              <div>
                <label htmlFor="account-name">Account Name</label>
                <input
                  id="account-name"
                  className="input-field mt-2"
                  placeholder="Everyday Checking"
                  value={draft.name}
                  onChange={(event) =>
                    handleDraftChange("name", event.target.value)
                  }
                  required
                />
              </div>
              <div>
                <label htmlFor="account-institution">Institution</label>
                <input
                  id="account-institution"
                  className="input-field mt-2"
                  placeholder="Cotton Candy Bank"
                  value={draft.institution}
                  onChange={(event) =>
                    handleDraftChange("institution", event.target.value)
                  }
                  required
                />
              </div>
              <div>
                <label htmlFor="account-type">Account Type</label>
                <select
                  id="account-type"
                  className="input-field mt-2"
                  value={draft.type}
                  onChange={(event) =>
                    handleDraftChange("type", event.target.value as AccountType)
                  }
                >
                  {accountTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="account-balance">Current Balance</label>
                <input
                  id="account-balance"
                  className="input-field mt-2"
                  type="number"
                  step="0.01"
                  value={draft.balance}
                  onChange={(event) =>
                    handleDraftChange("balance", Number(event.target.value))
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
                Active account
              </label>
              <button className="btn-primary w-full" type="submit">
                Save Account
              </button>
            </form>
          </section>

          <section className="card lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <H2>Accounts Overview</H2>
              <Badge variant="new">{accounts.length} Accounts</Badge>
            </div>

            <div className="space-y-4">
              {accounts.map((account) => {
                const isEditing = editingId === account.id;
                const isConfirmingDelete = pendingDeleteId === account.id;

                return (
                  <div
                    key={account.id}
                    className="rounded-2xl border-2 border-pink-100 bg-pink-50/40 p-4"
                  >
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <H3 className="mb-1">{account.name}</H3>
                        <Body className="text-slate-500">
                          {account.institution} • {account.type}
                        </Body>
                      </div>
                      <div className="text-right">
                        <Amount
                          value={Math.abs(account.balance)}
                          variant={balanceVariant(account)}
                          symbol={account.balance < 0 ? "-$" : "$"}
                        />
                        <div className="mt-2">
                          <Badge
                            variant={account.isActive ? "active" : "inactive"}
                          >
                            {account.isActive ? "Active" : "Paused"}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor={`edit-name-${account.id}`}>
                            Account Name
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
                          <label htmlFor={`edit-institution-${account.id}`}>
                            Institution
                          </label>
                          <input
                            id={`edit-institution-${account.id}`}
                            className="input-field mt-2"
                            value={editDraft.institution}
                            onChange={(event) =>
                              handleEditChange(
                                "institution",
                                event.target.value,
                              )
                            }
                          />
                        </div>
                        <div>
                          <label htmlFor={`edit-type-${account.id}`}>
                            Account Type
                          </label>
                          <select
                            id={`edit-type-${account.id}`}
                            className="input-field mt-2"
                            value={editDraft.type}
                            onChange={(event) =>
                              handleEditChange(
                                "type",
                                event.target.value as AccountType,
                              )
                            }
                          >
                            {accountTypes.map((type) => (
                              <option key={type} value={type}>
                                {type}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor={`edit-balance-${account.id}`}>
                            Balance
                          </label>
                          <input
                            id={`edit-balance-${account.id}`}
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
                        <label className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={editDraft.isActive}
                            onChange={(event) =>
                              handleEditChange("isActive", event.target.checked)
                            }
                          />
                          Active account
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
