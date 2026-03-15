/*
  # Wallet Extension Database Schema

  ## Overview
  This migration creates the core database structure for a cryptocurrency wallet extension.
  It includes tables for user wallets, accounts, transactions, and address book entries.

  ## New Tables

  ### 1. `wallets`
  Main wallet container for each user
  - `id` (uuid, primary key) - Unique wallet identifier
  - `user_id` (uuid, references auth.users) - Owner of the wallet
  - `name` (text) - Wallet name (e.g., "My Main Wallet")
  - `encrypted_seed` (text) - Encrypted seed phrase for wallet recovery
  - `created_at` (timestamptz) - Wallet creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `accounts`
  Individual accounts within a wallet (different cryptocurrencies or addresses)
  - `id` (uuid, primary key) - Unique account identifier
  - `wallet_id` (uuid, references wallets) - Parent wallet
  - `name` (text) - Account name (e.g., "Bitcoin Main", "Ethereum Savings")
  - `currency` (text) - Currency type (BTC, ETH, USDT, etc.)
  - `address` (text) - Public address
  - `balance` (numeric) - Current balance
  - `encrypted_private_key` (text) - Encrypted private key
  - `is_active` (boolean) - Whether account is active
  - `created_at` (timestamptz) - Account creation timestamp

  ### 3. `transactions`
  Transaction history for all accounts
  - `id` (uuid, primary key) - Unique transaction identifier
  - `account_id` (uuid, references accounts) - Associated account
  - `type` (text) - Transaction type (send, receive, swap)
  - `amount` (numeric) - Transaction amount
  - `currency` (text) - Currency of transaction
  - `from_address` (text) - Sender address
  - `to_address` (text) - Recipient address
  - `tx_hash` (text) - Blockchain transaction hash
  - `status` (text) - Transaction status (pending, confirmed, failed)
  - `fee` (numeric) - Transaction fee
  - `notes` (text) - Optional notes
  - `created_at` (timestamptz) - Transaction timestamp

  ### 4. `address_book`
  Saved addresses for quick access
  - `id` (uuid, primary key) - Unique entry identifier
  - `wallet_id` (uuid, references wallets) - Parent wallet
  - `name` (text) - Contact name
  - `address` (text) - Saved address
  - `currency` (text) - Currency type
  - `notes` (text) - Optional notes
  - `created_at` (timestamptz) - Entry creation timestamp

  ## Security

  1. Row Level Security (RLS) enabled on all tables
  2. Users can only access their own wallet data
  3. All policies check authentication and ownership
  4. Separate policies for SELECT, INSERT, UPDATE, DELETE operations

  ## Important Notes

  - All sensitive data (seed phrases, private keys) should be encrypted before storage
  - Balance updates should be handled through application logic
  - Transaction records are immutable once created (no UPDATE policy)
*/

-- Create wallets table
CREATE TABLE IF NOT EXISTS wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  encrypted_seed text NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create accounts table
CREATE TABLE IF NOT EXISTS accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id uuid REFERENCES wallets(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  currency text NOT NULL,
  address text NOT NULL,
  balance numeric DEFAULT 0 NOT NULL,
  encrypted_private_key text NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid REFERENCES accounts(id) ON DELETE CASCADE NOT NULL,
  type text NOT NULL CHECK (type IN ('send', 'receive', 'swap')),
  amount numeric NOT NULL,
  currency text NOT NULL,
  from_address text NOT NULL,
  to_address text NOT NULL,
  tx_hash text,
  status text DEFAULT 'pending' NOT NULL CHECK (status IN ('pending', 'confirmed', 'failed')),
  fee numeric DEFAULT 0 NOT NULL,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create address_book table
CREATE TABLE IF NOT EXISTS address_book (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id uuid REFERENCES wallets(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  address text NOT NULL,
  currency text NOT NULL,
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_accounts_wallet_id ON accounts(wallet_id);
CREATE INDEX IF NOT EXISTS idx_transactions_account_id ON transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_address_book_wallet_id ON address_book(wallet_id);

-- Enable Row Level Security
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE address_book ENABLE ROW LEVEL SECURITY;

-- Wallets policies
CREATE POLICY "Users can view own wallets"
  ON wallets FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own wallets"
  ON wallets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own wallets"
  ON wallets FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own wallets"
  ON wallets FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Accounts policies
CREATE POLICY "Users can view own accounts"
  ON accounts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM wallets
      WHERE wallets.id = accounts.wallet_id
      AND wallets.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create own accounts"
  ON accounts FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM wallets
      WHERE wallets.id = accounts.wallet_id
      AND wallets.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own accounts"
  ON accounts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM wallets
      WHERE wallets.id = accounts.wallet_id
      AND wallets.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM wallets
      WHERE wallets.id = accounts.wallet_id
      AND wallets.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own accounts"
  ON accounts FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM wallets
      WHERE wallets.id = accounts.wallet_id
      AND wallets.user_id = auth.uid()
    )
  );

-- Transactions policies
CREATE POLICY "Users can view own transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM accounts
      JOIN wallets ON wallets.id = accounts.wallet_id
      WHERE accounts.id = transactions.account_id
      AND wallets.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create own transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM accounts
      JOIN wallets ON wallets.id = accounts.wallet_id
      WHERE accounts.id = transactions.account_id
      AND wallets.user_id = auth.uid()
    )
  );

-- Address book policies
CREATE POLICY "Users can view own address book"
  ON address_book FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM wallets
      WHERE wallets.id = address_book.wallet_id
      AND wallets.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create address book entries"
  ON address_book FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM wallets
      WHERE wallets.id = address_book.wallet_id
      AND wallets.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update address book entries"
  ON address_book FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM wallets
      WHERE wallets.id = address_book.wallet_id
      AND wallets.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM wallets
      WHERE wallets.id = address_book.wallet_id
      AND wallets.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete address book entries"
  ON address_book FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM wallets
      WHERE wallets.id = address_book.wallet_id
      AND wallets.user_id = auth.uid()
    )
  );