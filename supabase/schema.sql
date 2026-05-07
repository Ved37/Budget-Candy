-- Budget Candy App - Supabase Database Schema
-- Created: May 6, 2026
-- Description: Complete database schema for the personal finance application

-- ============================================================================
-- 1. PROFILES TABLE (extends Supabase auth.users)
-- ============================================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  employment_status TEXT CHECK (employment_status IN ('unemployed', 'employed', 'self-employed')) DEFAULT 'unemployed',
  currency TEXT DEFAULT 'CAD',
  date_format TEXT DEFAULT 'YYYY-MM-DD',
  first_day_of_week INTEGER CHECK (first_day_of_week IN (0, 1)) DEFAULT 0, -- 0=Sunday, 1=Monday
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 2. ACCOUNTS TABLE (Bank accounts, credit cards, etc.)
-- ============================================================================
CREATE TABLE IF NOT EXISTS accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_name TEXT NOT NULL,
  institution_name TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('Chequing', 'Savings', 'TFSA', 'RRSP', 'Investment', 'Credit Card', 'Other')),
  balance NUMERIC(12, 2) NOT NULL DEFAULT 0,
  notes TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 3. CASH HOLDINGS TABLE (Physical cash, foreign currency, etc.)
-- ============================================================================
CREATE TABLE IF NOT EXISTS cash_holdings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  location TEXT,
  currency TEXT NOT NULL DEFAULT 'CAD',
  amount NUMERIC(12, 2) NOT NULL,
  cad_equivalent NUMERIC(12, 2) NOT NULL DEFAULT 0,
  exchange_rate NUMERIC(10, 6) DEFAULT 1.0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 4. INCOME SOURCES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS income_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_name TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('Employment', 'Passive', 'Government', 'Investment', 'Gig', 'Other')),
  is_active BOOLEAN DEFAULT FALSE,
  is_future BOOLEAN DEFAULT FALSE, -- For "Future Job Income" feature
  monthly_amount NUMERIC(12, 2) DEFAULT 0,
  start_date DATE,
  notes TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 5. INCOME ENTRIES TABLE (Monthly income values)
-- ============================================================================
CREATE TABLE IF NOT EXISTS income_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NOT NULL REFERENCES income_sources(id) ON DELETE CASCADE,
  year INT NOT NULL,
  month INT NOT NULL CHECK (month >= 1 AND month <= 12),
  amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(source_id, year, month)
);

-- ============================================================================
-- 6. EXPENSE CATEGORIES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS expense_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  category_name TEXT NOT NULL,
  icon_emoji TEXT,
  color_hex TEXT DEFAULT '#FF6BA0',
  is_default BOOLEAN DEFAULT FALSE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, category_name)
);

-- ============================================================================
-- 7. EXPENSE ITEMS TABLE (Line items within categories)
-- ============================================================================
CREATE TABLE IF NOT EXISTS expense_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES expense_categories(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  is_recurring BOOLEAN DEFAULT FALSE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 8. EXPENSE ENTRIES TABLE (Monthly expense values)
-- ============================================================================
CREATE TABLE IF NOT EXISTS expense_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES expense_items(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  year INT NOT NULL,
  month INT NOT NULL CHECK (month >= 1 AND month <= 12),
  amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(item_id, year, month)
);

-- ============================================================================
-- 9. GIC ACCOUNTS TABLE (Guaranteed Investment Certificates)
-- ============================================================================
CREATE TABLE IF NOT EXISTS gic_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  gic_name TEXT NOT NULL,
  principal NUMERIC(12, 2) NOT NULL,
  annual_interest_rate NUMERIC(6, 3) NOT NULL,
  compounding_frequency TEXT NOT NULL CHECK (compounding_frequency IN ('Monthly', 'Quarterly', 'Annually')) DEFAULT 'Monthly',
  monthly_deposit NUMERIC(12, 2) DEFAULT 0,
  start_date DATE NOT NULL,
  term_months INT DEFAULT 60,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 10. GIC NOTES TABLE (Monthly notes for GIC schedule)
-- ============================================================================
CREATE TABLE IF NOT EXISTS gic_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gic_id UUID NOT NULL REFERENCES gic_accounts(id) ON DELETE CASCADE,
  year INT NOT NULL,
  month INT NOT NULL CHECK (month >= 1 AND month <= 12),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(gic_id, year, month)
);

-- ============================================================================
-- 11. DEBTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS debts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  debt_name TEXT NOT NULL,
  lender TEXT,
  outstanding_balance NUMERIC(12, 2) NOT NULL,
  annual_interest_rate NUMERIC(6, 3) NOT NULL DEFAULT 0,
  minimum_payment NUMERIC(12, 2) DEFAULT 0,
  extra_payment NUMERIC(12, 2) DEFAULT 0,
  priority TEXT CHECK (priority IN ('High', 'Medium', 'Low')) DEFAULT 'Medium',
  debt_type TEXT CHECK (debt_type IN ('Credit Card', 'Student Loan', 'Personal Loan', 'Mortgage', 'Line of Credit', 'Other')) DEFAULT 'Other',
  notes TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 12. SAVINGS BUCKETS TABLE (Savings goals)
-- ============================================================================
CREATE TABLE IF NOT EXISTS savings_buckets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bucket_name TEXT NOT NULL,
  purpose TEXT,
  emoji_icon TEXT DEFAULT '💰',
  current_balance NUMERIC(12, 2) NOT NULL DEFAULT 0,
  target_amount NUMERIC(12, 2),
  monthly_contribution NUMERIC(12, 2) DEFAULT 0,
  priority TEXT CHECK (priority IN ('High', 'Medium', 'Low')) DEFAULT 'Medium',
  is_locked BOOLEAN DEFAULT FALSE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 13. SAVINGS TRANSACTIONS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS savings_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket_id UUID NOT NULL REFERENCES savings_buckets(id) ON DELETE CASCADE,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('Deposit', 'Withdrawal')),
  amount NUMERIC(12, 2) NOT NULL,
  transaction_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 14. INVESTMENT SETTINGS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS investment_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  monthly_salary_net NUMERIC(12, 2) DEFAULT 0,
  investment_percentage NUMERIC(5, 2) DEFAULT 20, -- 0-50%
  monthly_investment_amount NUMERIC(12, 2) DEFAULT 0,
  expected_annual_return NUMERIC(5, 2) DEFAULT 7, -- %
  investment_horizon_years INT DEFAULT 30,
  is_active BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 15. INVESTMENT VEHICLES TABLE (TFSA, RRSP, etc.)
-- ============================================================================
CREATE TABLE IF NOT EXISTS investment_vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  investment_settings_id UUID NOT NULL REFERENCES investment_settings(id) ON DELETE CASCADE,
  vehicle_name TEXT NOT NULL CHECK (vehicle_name IN ('TFSA', 'RRSP', 'Non-Registered', 'Emergency Top-Up', 'Crypto/Alt')),
  monthly_allocation NUMERIC(12, 2) DEFAULT 0,
  allocation_percentage NUMERIC(5, 2) DEFAULT 0, -- 0-100%
  estimated_annual_return NUMERIC(5, 2) DEFAULT 7, -- %
  notes TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_holdings ENABLE ROW LEVEL SECURITY;
ALTER TABLE income_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE income_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE gic_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE gic_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE debts ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_buckets ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE investment_vehicles ENABLE ROW LEVEL SECURITY;

-- Profiles RLS - Users can only see/modify their own profile
CREATE POLICY "Users see own profile" ON profiles
  FOR ALL USING (auth.uid() = id);

-- Accounts RLS - Users can only see/modify their own accounts
CREATE POLICY "Users see own accounts" ON accounts
  FOR ALL USING (auth.uid() = user_id);

-- Cash Holdings RLS
CREATE POLICY "Users see own cash" ON cash_holdings
  FOR ALL USING (auth.uid() = user_id);

-- Income Sources RLS
CREATE POLICY "Users see own income sources" ON income_sources
  FOR ALL USING (auth.uid() = user_id);

-- Income Entries RLS (allow through source_id relationship)
CREATE POLICY "Users see own income entries" ON income_entries
  FOR ALL USING (
    source_id IN (
      SELECT id FROM income_sources WHERE user_id = auth.uid()
    )
  );

-- Expense Categories RLS (read defaults + own categories, but only manage own)
CREATE POLICY "Users read categories" ON expense_categories
  FOR SELECT USING (auth.uid() = user_id OR (user_id IS NULL AND is_default = TRUE));

CREATE POLICY "Users insert categories" ON expense_categories
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update categories" ON expense_categories
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users delete categories" ON expense_categories
  FOR DELETE USING (auth.uid() = user_id);

-- Expense Items RLS (items always belong to a user)
CREATE POLICY "Users manage expense items" ON expense_items
  FOR ALL USING (
    auth.uid() = user_id AND category_id IN (
      SELECT id FROM expense_categories WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = user_id AND category_id IN (
      SELECT id FROM expense_categories WHERE user_id = auth.uid()
    )
  );

-- Expense Entries RLS (entries always belong to a user)
CREATE POLICY "Users manage expense entries" ON expense_entries
  FOR ALL USING (
    auth.uid() = user_id AND item_id IN (
      SELECT id FROM expense_items WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    auth.uid() = user_id AND item_id IN (
      SELECT id FROM expense_items WHERE user_id = auth.uid()
    )
  );

-- GIC Accounts RLS
CREATE POLICY "Users see own GIC accounts" ON gic_accounts
  FOR ALL USING (auth.uid() = user_id);

-- GIC Notes RLS
CREATE POLICY "Users see own GIC notes" ON gic_notes
  FOR ALL USING (
    gic_id IN (
      SELECT id FROM gic_accounts WHERE user_id = auth.uid()
    )
  );

-- Debts RLS
CREATE POLICY "Users see own debts" ON debts
  FOR ALL USING (auth.uid() = user_id);

-- Savings Buckets RLS
CREATE POLICY "Users see own savings buckets" ON savings_buckets
  FOR ALL USING (auth.uid() = user_id);

-- Savings Transactions RLS
CREATE POLICY "Users see own savings transactions" ON savings_transactions
  FOR ALL USING (
    bucket_id IN (
      SELECT id FROM savings_buckets WHERE user_id = auth.uid()
    )
  );

-- Investment Settings RLS
CREATE POLICY "Users see own investment settings" ON investment_settings
  FOR ALL USING (auth.uid() = user_id);

-- Investment Vehicles RLS
CREATE POLICY "Users see own investment vehicles" ON investment_vehicles
  FOR ALL USING (
    investment_settings_id IN (
      SELECT id FROM investment_settings WHERE user_id = auth.uid()
    )
  );

-- ============================================================================
-- INDEXES (for performance)
-- ============================================================================

CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_cash_holdings_user_id ON cash_holdings(user_id);
CREATE INDEX idx_income_sources_user_id ON income_sources(user_id);
CREATE INDEX idx_income_entries_source_id ON income_entries(source_id);
CREATE INDEX idx_income_entries_year_month ON income_entries(year, month);
CREATE INDEX idx_expense_categories_user_id ON expense_categories(user_id);
CREATE INDEX idx_expense_items_user_id ON expense_items(user_id);
CREATE INDEX idx_expense_items_category_id ON expense_items(category_id);
CREATE INDEX idx_expense_entries_user_id ON expense_entries(user_id);
CREATE INDEX idx_expense_entries_item_id ON expense_entries(item_id);
CREATE INDEX idx_expense_entries_year_month ON expense_entries(year, month);
CREATE UNIQUE INDEX idx_expense_categories_default_name ON expense_categories(category_name)
WHERE user_id IS NULL;
CREATE INDEX idx_gic_accounts_user_id ON gic_accounts(user_id);
CREATE INDEX idx_gic_notes_gic_id ON gic_notes(gic_id);
CREATE INDEX idx_gic_notes_year_month ON gic_notes(year, month);
CREATE INDEX idx_debts_user_id ON debts(user_id);
CREATE INDEX idx_debts_priority ON debts(priority);
CREATE INDEX idx_savings_buckets_user_id ON savings_buckets(user_id);
CREATE INDEX idx_savings_transactions_bucket_id ON savings_transactions(bucket_id);
CREATE INDEX idx_investment_settings_user_id ON investment_settings(user_id);
CREATE INDEX idx_investment_vehicles_settings_id ON investment_vehicles(investment_settings_id);

-- ============================================================================
-- DEFAULT EXPENSE CATEGORIES (system-wide)
-- ============================================================================

-- Note: These are seeded as templates with user_id = NULL

INSERT INTO expense_categories (user_id, category_name, icon_emoji, color_hex, is_default, sort_order) VALUES
  (NULL, 'Housing', '🏠', '#FF6BA0', TRUE, 1),
  (NULL, 'Food', '🍔', '#FFB3D0', TRUE, 2),
  (NULL, 'Transport', '🚗', '#A06EFF', TRUE, 3),
  (NULL, 'Health', '💊', '#30CC8A', TRUE, 4),
  (NULL, 'Personal', '👕', '#FF8040', TRUE, 5),
  (NULL, 'Subscriptions', '📺', '#7038D4', TRUE, 6),
  (NULL, 'Education', '📚', '#5526A8', TRUE, 7),
  (NULL, 'Leisure', '🎮', '#8B52F5', TRUE, 8),
  (NULL, 'Financial', '💳', '#E0306E', TRUE, 9),
  (NULL, 'Misc', '📦', '#B82259', TRUE, 10)
ON CONFLICT (category_name) WHERE user_id IS NULL DO NOTHING;

-- Copy template categories to each new profile
CREATE OR REPLACE FUNCTION seed_default_expense_categories()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO expense_categories (user_id, category_name, icon_emoji, color_hex, is_default, sort_order)
  SELECT NEW.id, category_name, icon_emoji, color_hex, TRUE, sort_order
  FROM expense_categories
  WHERE user_id IS NULL AND is_default = TRUE
  ON CONFLICT (user_id, category_name) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS seed_default_expense_categories_on_profile ON profiles;
CREATE TRIGGER seed_default_expense_categories_on_profile
AFTER INSERT ON profiles
FOR EACH ROW
EXECUTE FUNCTION seed_default_expense_categories();

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
