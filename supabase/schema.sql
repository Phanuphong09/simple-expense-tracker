
-- =========================================
-- SIMPLE EXPENSE TRACKER
-- Database Schema
-- =========================================

-- Create expenses table
CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title VARCHAR(255) NOT NULL,

    amount DECIMAL(12, 2) NOT NULL
        CHECK (amount > 0),

    category VARCHAR(100) NOT NULL,

    type VARCHAR(20) NOT NULL DEFAULT 'expense'
        CHECK (type IN ('income', 'expense')),

    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,

    note TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.expenses
ENABLE ROW LEVEL SECURITY;

-- Create index for date filtering
CREATE INDEX IF NOT EXISTS idx_expenses_expense_date
ON public.expenses (expense_date DESC);

-- Create index for category filtering
CREATE INDEX IF NOT EXISTS idx_expenses_category
ON public.expenses (category);

-- Create index for transaction type
CREATE INDEX IF NOT EXISTS idx_expenses_type
ON public.expenses (type);
