/**
 * Database Type Definitions
 * Auto-generated from Supabase schema
 * Last updated: May 6, 2026
 */

/**
 * Note: input types are declared as type aliases (not empty interfaces)
 * to satisfy eslint @typescript-eslint/no-empty-object-type.
 */

// ============================================================================
// PROFILE
// ============================================================================
export interface Profile {
  id: string; // UUID
  full_name: string;
  email: string;
  employment_status: "unemployed" | "employed" | "self-employed";
  currency: string;
  date_format: string;
  first_day_of_week: 0 | 1; // 0=Sunday, 1=Monday
  created_at: string;
  updated_at: string;
}

// ============================================================================
// ACCOUNTS
// ============================================================================
export type AccountType =
  | "Chequing"
  | "Savings"
  | "TFSA"
  | "RRSP"
  | "Investment"
  | "Credit Card"
  | "Other";

export interface Account {
  id: string;
  user_id: string;
  account_name: string;
  institution_name: string;
  account_type: AccountType;
  balance: number;
  notes?: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type AccountInput = Omit<
  Account,
  "id" | "user_id" | "created_at" | "updated_at"
>;

// ============================================================================
// CASH HOLDINGS
// ============================================================================
export interface CashHolding {
  id: string;
  user_id: string;
  description: string;
  location?: string;
  currency: string;
  amount: number;
  cad_equivalent: number;
  exchange_rate: number;
  created_at: string;
  updated_at: string;
}

export type CashHoldingInput = Omit<
  CashHolding,
  "id" | "user_id" | "created_at" | "updated_at"
>;

// ============================================================================
// INCOME SOURCES
// ============================================================================
export type IncomeSourceType =
  | "Employment"
  | "Passive"
  | "Government"
  | "Investment"
  | "Gig"
  | "Other";

export interface IncomeSource {
  id: string;
  user_id: string;
  source_name: string;
  source_type: IncomeSourceType;
  is_active: boolean;
  is_future: boolean;
  monthly_amount: number;
  start_date?: string; // Date format YYYY-MM-DD
  notes?: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type IncomeSourceInput = Omit<
  IncomeSource,
  "id" | "user_id" | "created_at" | "updated_at"
>;

// ============================================================================
// INCOME ENTRIES (Monthly values)
// ============================================================================
export interface IncomeEntry {
  id: string;
  source_id: string;
  year: number;
  month: number;
  amount: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export type IncomeEntryInput = Omit<
  IncomeEntry,
  "id" | "created_at" | "updated_at"
>;

// ============================================================================
// EXPENSE CATEGORIES
// ============================================================================
export interface ExpenseCategory {
  id: string;
  user_id: string | null;
  category_name: string;
  icon_emoji?: string;
  color_hex: string;
  is_default: boolean;
  sort_order: number;
  created_at: string;
}

export type ExpenseCategoryInput = Omit<
  ExpenseCategory,
  "id" | "user_id" | "created_at"
>;

// ============================================================================
// EXPENSE ITEMS
// ============================================================================
export interface ExpenseItem {
  id: string;
  category_id: string;
  user_id: string;
  item_name: string;
  is_recurring: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type ExpenseItemInput = Omit<
  ExpenseItem,
  "id" | "user_id" | "created_at" | "updated_at"
>;

// ============================================================================
// EXPENSE ENTRIES (Monthly values)
// ============================================================================
export interface ExpenseEntry {
  id: string;
  item_id: string;
  user_id: string;
  year: number;
  month: number;
  amount: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export type ExpenseEntryInput = Omit<
  ExpenseEntry,
  "id" | "user_id" | "created_at" | "updated_at"
>;

// ============================================================================
// GIC ACCOUNTS
// ============================================================================
export type CompoundingFrequency = "Monthly" | "Quarterly" | "Annually";

export interface GICAccount {
  id: string;
  user_id: string;
  gic_name: string;
  principal: number;
  annual_interest_rate: number;
  compounding_frequency: CompoundingFrequency;
  monthly_deposit: number;
  start_date: string; // Date format YYYY-MM-DD
  term_months: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export type GICAccountInput = Omit<
  GICAccount,
  "id" | "user_id" | "created_at" | "updated_at"
>;

// ============================================================================
// GIC NOTES
// ============================================================================
export interface GICNote {
  id: string;
  gic_id: string;
  year: number;
  month: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export type GICNoteInput = Omit<GICNote, "id" | "created_at" | "updated_at">;

// ============================================================================
// DEBTS
// ============================================================================
export type DebtPriority = "High" | "Medium" | "Low";
export type DebtType =
  | "Credit Card"
  | "Student Loan"
  | "Personal Loan"
  | "Mortgage"
  | "Line of Credit"
  | "Other";

export interface Debt {
  id: string;
  user_id: string;
  debt_name: string;
  lender?: string;
  outstanding_balance: number;
  annual_interest_rate: number;
  minimum_payment: number;
  extra_payment: number;
  priority: DebtPriority;
  debt_type: DebtType;
  notes?: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type DebtInput = Omit<
  Debt,
  "id" | "user_id" | "created_at" | "updated_at"
>;

// ============================================================================
// SAVINGS BUCKETS
// ============================================================================
export interface SavingsBucket {
  id: string;
  user_id: string;
  bucket_name: string;
  purpose?: string;
  emoji_icon: string;
  current_balance: number;
  target_amount?: number;
  monthly_contribution: number;
  priority: DebtPriority;
  is_locked: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type SavingsBucketInput = Omit<
  SavingsBucket,
  "id" | "user_id" | "created_at" | "updated_at"
>;

// ============================================================================
// SAVINGS TRANSACTIONS
// ============================================================================
export type TransactionType = "Deposit" | "Withdrawal";

export interface SavingsTransaction {
  id: string;
  bucket_id: string;
  transaction_type: TransactionType;
  amount: number;
  transaction_date: string; // Date format YYYY-MM-DD
  notes?: string;
  created_at: string;
}

export type SavingsTransactionInput = Omit<
  SavingsTransaction,
  "id" | "created_at"
>;

// ============================================================================
// INVESTMENT SETTINGS
// ============================================================================
export interface InvestmentSettings {
  id: string;
  user_id: string;
  monthly_salary_net: number;
  investment_percentage: number; // 0-50
  monthly_investment_amount: number;
  expected_annual_return: number; // %
  investment_horizon_years: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type InvestmentSettingsInput = Omit<
  InvestmentSettings,
  "id" | "user_id" | "created_at" | "updated_at"
>;

// ============================================================================
// INVESTMENT VEHICLES
// ============================================================================
export type VehicleName =
  | "TFSA"
  | "RRSP"
  | "Non-Registered"
  | "Emergency Top-Up"
  | "Crypto/Alt";

export interface InvestmentVehicle {
  id: string;
  investment_settings_id: string;
  vehicle_name: VehicleName;
  monthly_allocation: number;
  allocation_percentage: number; // 0-100
  estimated_annual_return: number; // %
  notes?: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type InvestmentVehicleInput = Omit<
  InvestmentVehicle,
  "id" | "created_at" | "updated_at"
>;

// ============================================================================
// AGGREGATED TYPES (for API responses)
// ============================================================================

/**
 * Monthly financial snapshot
 */
export interface MonthlySnapshot {
  year: number;
  month: number;
  totalIncome: number;
  totalExpenses: number;
  netCashFlow: number;
  totalAssets: number;
  totalDebt: number;
  netWorth: number;
}

/**
 * Dashboard KPI card data
 */
export interface KPICard {
  label: string;
  value: number;
  formattedValue: string;
  trend?: number; // percentage change from previous period
  trendDirection?: "up" | "down" | "neutral";
}

/**
 * Debt payoff summary
 */
export interface DebtPayoffSummary {
  totalDebt: number;
  monthlyPayment: number;
  estimatedMonthsToPayoff: number;
  estimatedPayoffDate: string;
  strategy: "avalanche" | "snowball";
}

/**
 * Savings goal progress
 */
export interface SavingsProgress {
  bucketId: string;
  bucketName: string;
  currentBalance: number;
  targetAmount: number;
  progressPercentage: number;
  monthsToGoal: number;
}

/**
 * GIC schedule row (calculated)
 */
export interface GICScheduleRow {
  month: number;
  year: number;
  deposit: number;
  interestEarned: number;
  runningTotal: number;
  notes?: string;
}

/**
 * Debt payoff schedule row (calculated)
 */
export interface DebtPayoffScheduleRow {
  month: number;
  year: number;
  startingBalance: number;
  paymentMade: number;
  interestCharged: number;
  principalPaid: number;
  remainingBalance: number;
  cumulativePaid: number;
  percentPaidOff: number;
}
