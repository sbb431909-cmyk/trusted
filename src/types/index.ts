export interface Wallet {
  id: string;
  user_id: string;
  name: string;
  encrypted_seed: string;
  created_at: string;
  updated_at: string;
}

export interface Account {
  id: string;
  wallet_id: string;
  name: string;
  currency: string;
  address: string;
  balance: number;
  encrypted_private_key: string;
  is_active: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  account_id: string;
  type: 'send' | 'receive' | 'swap';
  amount: number;
  currency: string;
  from_address: string;
  to_address: string;
  tx_hash: string | null;
  status: 'pending' | 'confirmed' | 'failed';
  fee: number;
  notes: string;
  created_at: string;
}

export interface AddressBookEntry {
  id: string;
  wallet_id: string;
  name: string;
  address: string;
  currency: string;
  notes: string;
  created_at: string;
}
