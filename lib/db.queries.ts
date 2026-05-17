/**
 * Supabase Query & Mutation Helpers
 * Provides typed database operations for all tables
 */

import { createClient } from "@supabase/supabase-js";
import type {
  Account,
  AccountInput,
  CashHolding,
  CashHoldingInput,
  IncomeSource,
  IncomeSourceInput,
  IncomeEntry,
  ExpenseCategory,
  ExpenseCategoryInput,
  ExpenseItem,
  ExpenseItemInput,
  ExpenseEntry,
  Debt,
  DebtInput,
  SavingsBucket,
  SavingsBucketInput,
  SavingsTransaction,
  SavingsTransactionInput,
  InvestmentSettings,
  InvestmentSettingsInput,
  GICAccount,
  GICAccountInput,
  Profile,
} from "./database.types";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

// ============================================================================
// PROFILE QUERIES
// ============================================================================

export const profileQueries = {
  async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) throw error;
    return data;
  },

  async updateProfile(
    userId: string,
    updates: Partial<Profile>,
  ): Promise<Profile> {
    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async createProfile(
    profile: Omit<Profile, "created_at" | "updated_at">,
  ): Promise<Profile> {
    const { data, error } = await supabase
      .from("profiles")
      .insert([profile])
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};

// ============================================================================
// ACCOUNT QUERIES
// ============================================================================

export const accountQueries = {
  async getAccounts(userId: string): Promise<Account[]> {
    const { data, error } = await supabase
      .from("accounts")
      .select("*")
      .eq("user_id", userId)
      .order("sort_order", { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async getAccount(accountId: string): Promise<Account | null> {
    const { data, error } = await supabase
      .from("accounts")
      .select("*")
      .eq("id", accountId)
      .single();

    if (error && error.code !== "PGRST116") throw error;
    return data || null;
  },

  async createAccount(userId: string, account: AccountInput): Promise<Account> {
    const { data, error } = await supabase
      .from("accounts")
      .insert([{ ...account, user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateAccount(
    accountId: string,
    updates: Partial<AccountInput>,
  ): Promise<Account> {
    const { data, error } = await supabase
      .from("accounts")
      .update(updates)
      .eq("id", accountId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteAccount(accountId: string): Promise<void> {
    const { error } = await supabase
      .from("accounts")
      .delete()
      .eq("id", accountId);

    if (error) throw error;
  },

  async getTotalAssets(userId: string): Promise<number> {
    const { data, error } = await supabase
      .from("accounts")
      .select("balance")
      .eq("user_id", userId)
      .eq("is_active", true);

    if (error) throw error;
    return (data || []).reduce((sum, acc) => sum + (acc.balance || 0), 0);
  },
};

// ============================================================================
// CASH HOLDINGS QUERIES
// ============================================================================

export const cashQueries = {
  async getCashHoldings(userId: string): Promise<CashHolding[]> {
    const { data, error } = await supabase
      .from("cash_holdings")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async createCashHolding(
    userId: string,
    holding: CashHoldingInput,
  ): Promise<CashHolding> {
    const { data, error } = await supabase
      .from("cash_holdings")
      .insert([{ ...holding, user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateCashHolding(
    holdingId: string,
    updates: Partial<CashHoldingInput>,
  ): Promise<CashHolding> {
    const { data, error } = await supabase
      .from("cash_holdings")
      .update(updates)
      .eq("id", holdingId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteCashHolding(holdingId: string): Promise<void> {
    const { error } = await supabase
      .from("cash_holdings")
      .delete()
      .eq("id", holdingId);

    if (error) throw error;
  },

  async getTotalCashCAD(userId: string): Promise<number> {
    const { data, error } = await supabase
      .from("cash_holdings")
      .select("cad_equivalent")
      .eq("user_id", userId);

    if (error) throw error;
    return (data || []).reduce(
      (sum, item) => sum + (item.cad_equivalent || 0),
      0,
    );
  },
};

// ============================================================================
// INCOME QUERIES
// ============================================================================

export const incomeQueries = {
  async getIncomeSources(userId: string): Promise<IncomeSource[]> {
    const { data, error } = await supabase
      .from("income_sources")
      .select("*")
      .eq("user_id", userId)
      .order("sort_order", { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async createIncomeSource(
    userId: string,
    source: IncomeSourceInput,
  ): Promise<IncomeSource> {
    const { data, error } = await supabase
      .from("income_sources")
      .insert([{ ...source, user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateIncomeSource(
    sourceId: string,
    updates: Partial<IncomeSourceInput>,
  ): Promise<IncomeSource> {
    const { data, error } = await supabase
      .from("income_sources")
      .update(updates)
      .eq("id", sourceId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteIncomeSource(sourceId: string): Promise<void> {
    const { error } = await supabase
      .from("income_sources")
      .delete()
      .eq("id", sourceId);

    if (error) throw error;
  },

  async getIncomeEntry(
    sourceId: string,
    year: number,
    month: number,
  ): Promise<IncomeEntry | null> {
    const { data, error } = await supabase
      .from("income_entries")
      .select("*")
      .eq("source_id", sourceId)
      .eq("year", year)
      .eq("month", month)
      .single();

    if (error && error.code !== "PGRST116") throw error;
    return data || null;
  },

  async setIncomeEntry(
    sourceId: string,
    year: number,
    month: number,
    amount: number,
    notes?: string,
  ): Promise<IncomeEntry> {
    const existing = await this.getIncomeEntry(sourceId, year, month);

    if (existing) {
      const { data, error } = await supabase
        .from("income_entries")
        .update({ amount, notes })
        .eq("id", existing.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } else {
      const { data, error } = await supabase
        .from("income_entries")
        .insert([{ source_id: sourceId, year, month, amount, notes }])
        .select()
        .single();

      if (error) throw error;
      return data;
    }
  },

  async getMonthlyIncomeTotal(
    userId: string,
    year: number,
    month: number,
  ): Promise<number> {
    const { data, error } = await supabase
      .from("income_entries")
      .select("amount, income_sources(user_id)")
      .eq("year", year)
      .eq("month", month);

    if (error) throw error;

    return (data || [])
      .filter(
        (entry) =>
          (entry as unknown as { income_sources: { user_id: string } })
            ?.income_sources?.user_id === userId,
      )
      .reduce((sum, entry) => sum + (entry.amount || 0), 0);
  },
};

// ============================================================================
// EXPENSE QUERIES
// ============================================================================

export const expenseQueries = {
  async getCategories(
    userId: string,
    includeDefaults: boolean = true,
  ): Promise<ExpenseCategory[]> {
    let query = supabase.from("expense_categories").select("*");

    if (includeDefaults) {
      query = query.or(`user_id.eq.${userId},is_default.eq.true`);
    } else {
      query = query.eq("user_id", userId);
    }

    const { data, error } = await query.order("sort_order", {
      ascending: true,
    });

    if (error) throw error;
    return data || [];
  },

  async createCategory(
    userId: string,
    category: ExpenseCategoryInput,
  ): Promise<ExpenseCategory> {
    const { data, error } = await supabase
      .from("expense_categories")
      .insert([{ ...category, user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getExpenseItems(categoryId: string): Promise<ExpenseItem[]> {
    const { data, error } = await supabase
      .from("expense_items")
      .select("*")
      .eq("category_id", categoryId)
      .order("sort_order", { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async createExpenseItem(
    userId: string,
    categoryId: string,
    item: ExpenseItemInput,
  ): Promise<ExpenseItem> {
    const { data, error } = await supabase
      .from("expense_items")
      .insert([{ ...item, category_id: categoryId, user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async setExpenseEntry(
    userId: string,
    itemId: string,
    year: number,
    month: number,
    amount: number,
    notes?: string,
  ): Promise<ExpenseEntry> {
    const existing = await expenseQueries.getExpenseEntry(itemId, year, month);

    if (existing) {
      const { data, error } = await supabase
        .from("expense_entries")
        .update({ amount, notes })
        .eq("id", existing.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } else {
      const { data, error } = await supabase
        .from("expense_entries")
        .insert([
          { item_id: itemId, user_id: userId, year, month, amount, notes },
        ])
        .select()
        .single();

      if (error) throw error;
      return data;
    }
  },

  async getExpenseEntry(
    itemId: string,
    year: number,
    month: number,
  ): Promise<ExpenseEntry | null> {
    const { data, error } = await supabase
      .from("expense_entries")
      .select("*")
      .eq("item_id", itemId)
      .eq("year", year)
      .eq("month", month)
      .single();

    if (error && error.code !== "PGRST116") throw error;
    return data || null;
  },

  async getMonthlyExpenseTotal(
    userId: string,
    year: number,
    month: number,
  ): Promise<number> {
    const { data, error } = await supabase
      .from("expense_entries")
      .select(
        "amount, expense_items(category_id, expense_categories(user_id, is_default))",
      )
      .eq("year", year)
      .eq("month", month);

    if (error) throw error;

    return (data || [])
      .filter((entry) => {
        const typedEntry = entry as unknown as {
          amount: number;
          expense_items: {
            category_id: string;
            expense_categories: Array<{
              user_id: string;
              is_default: boolean;
            }>;
          };
        };

        const categories = typedEntry.expense_items?.expense_categories || [];
        return categories.some(
          (cat) => cat.user_id === userId || cat.is_default === true,
        );
      })
      .reduce((sum, entry) => sum + (entry.amount || 0), 0);
  },
};

// ============================================================================
// DEBT QUERIES
// ============================================================================

export const debtQueries = {
  async getDebts(userId: string): Promise<Debt[]> {
    const { data, error } = await supabase
      .from("debts")
      .select("*")
      .eq("user_id", userId)
      .order("sort_order", { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async createDebt(userId: string, debt: DebtInput): Promise<Debt> {
    const { data, error } = await supabase
      .from("debts")
      .insert([{ ...debt, user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateDebt(debtId: string, updates: Partial<DebtInput>): Promise<Debt> {
    const { data, error } = await supabase
      .from("debts")
      .update(updates)
      .eq("id", debtId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteDebt(debtId: string): Promise<void> {
    const { error } = await supabase.from("debts").delete().eq("id", debtId);

    if (error) throw error;
  },

  async getTotalDebt(userId: string): Promise<number> {
    const { data, error } = await supabase
      .from("debts")
      .select("outstanding_balance")
      .eq("user_id", userId);

    if (error) throw error;
    return (data || []).reduce(
      (sum, debt) => sum + (debt.outstanding_balance || 0),
      0,
    );
  },
};

// ============================================================================
// SAVINGS BUCKET QUERIES
// ============================================================================

export const savingsQueries = {
  async getBuckets(userId: string): Promise<SavingsBucket[]> {
    const { data, error } = await supabase
      .from("savings_buckets")
      .select("*")
      .eq("user_id", userId)
      .order("sort_order", { ascending: true });

    if (error) throw error;
    return data || [];
  },

  async createBucket(
    userId: string,
    bucket: SavingsBucketInput,
  ): Promise<SavingsBucket> {
    const { data, error } = await supabase
      .from("savings_buckets")
      .insert([{ ...bucket, user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateBucket(
    bucketId: string,
    updates: Partial<SavingsBucketInput>,
  ): Promise<SavingsBucket> {
    const { data, error } = await supabase
      .from("savings_buckets")
      .update(updates)
      .eq("id", bucketId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteBucket(bucketId: string): Promise<void> {
    const { error } = await supabase
      .from("savings_buckets")
      .delete()
      .eq("id", bucketId);

    if (error) throw error;
  },

  async getTotalSavings(userId: string): Promise<number> {
    const { data, error } = await supabase
      .from("savings_buckets")
      .select("current_balance")
      .eq("user_id", userId);

    if (error) throw error;
    return (data || []).reduce(
      (sum, bucket) => sum + (bucket.current_balance || 0),
      0,
    );
  },

  async addTransaction(
    bucketId: string,
    transaction: SavingsTransactionInput,
  ): Promise<SavingsTransaction> {
    const { data, error } = await supabase
      .from("savings_transactions")
      .insert([{ ...transaction, bucket_id: bucketId }])
      .select()
      .single();

    if (error) throw error;

    // Update bucket balance
    const bucket = await supabase
      .from("savings_buckets")
      .select("current_balance")
      .eq("id", bucketId)
      .single();
    if (bucket.data) {
      const newBalance =
        bucket.data.current_balance +
        (transaction.transaction_type === "Deposit"
          ? transaction.amount
          : -transaction.amount);

      await supabase
        .from("savings_buckets")
        .update({ current_balance: newBalance })
        .eq("id", bucketId);
    }

    return data;
  },
};

// ============================================================================
// GIC ACCOUNT QUERIES
// ============================================================================

export const gicQueries = {
  async getGICAccounts(userId: string): Promise<GICAccount[]> {
    const { data, error } = await supabase
      .from("gic_accounts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async createGICAccount(
    userId: string,
    account: GICAccountInput,
  ): Promise<GICAccount> {
    const { data, error } = await supabase
      .from("gic_accounts")
      .insert([{ ...account, user_id: userId }])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateGICAccount(
    accountId: string,
    updates: Partial<GICAccountInput>,
  ): Promise<GICAccount> {
    const { data, error } = await supabase
      .from("gic_accounts")
      .update(updates)
      .eq("id", accountId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteGICAccount(accountId: string): Promise<void> {
    const { error } = await supabase
      .from("gic_accounts")
      .delete()
      .eq("id", accountId);

    if (error) throw error;
  },
};

// ============================================================================
// INVESTMENT QUERIES
// ============================================================================

export const investmentQueries = {
  async getInvestmentSettings(
    userId: string,
  ): Promise<InvestmentSettings | null> {
    const { data, error } = await supabase
      .from("investment_settings")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error && error.code !== "PGRST116") throw error;
    return data || null;
  },

  async updateInvestmentSettings(
    userId: string,
    settings: Partial<InvestmentSettingsInput>,
  ): Promise<InvestmentSettings> {
    const existing = await this.getInvestmentSettings(userId);

    if (existing) {
      const { data, error } = await supabase
        .from("investment_settings")
        .update(settings)
        .eq("user_id", userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } else {
      const { data, error } = await supabase
        .from("investment_settings")
        .insert([{ ...settings, user_id: userId } as InvestmentSettings])
        .select()
        .single();

      if (error) throw error;
      return data;
    }
  },
};
