import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Account } from '../types';
import { Plus, Wallet, TrendingUp } from 'lucide-react';
import './AccountsList.css';

interface AccountsListProps {
  accounts: Account[];
  onRefresh: () => void;
  walletId: string;
}

export default function AccountsList({ accounts, onRefresh, walletId }: AccountsListProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    currency: 'BTC',
    address: '',
  });
  const [loading, setLoading] = useState(false);

  const currencies = [
    { code: 'BTC', name: 'Bitcoin', color: '#f7931a' },
    { code: 'ETH', name: 'Ethereum', color: '#627eea' },
    { code: 'USDT', name: 'Tether', color: '#26a17b' },
    { code: 'BNB', name: 'Binance Coin', color: '#f3ba2f' },
    { code: 'SOL', name: 'Solana', color: '#14f195' },
  ];

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dummyPrivateKey = Math.random().toString(36).substring(2, 15);

      const { error } = await supabase.from('accounts').insert({
        wallet_id: walletId,
        name: formData.name,
        currency: formData.currency,
        address: formData.address,
        balance: 0,
        encrypted_private_key: btoa(dummyPrivateKey),
        is_active: true,
      });

      if (error) throw error;

      setFormData({ name: '', currency: 'BTC', address: '' });
      setShowAddForm(false);
      onRefresh();
    } catch (err: any) {
      alert(err.message || 'Failed to add account');
    } finally {
      setLoading(false);
    }
  };

  const getCurrencyColor = (currency: string) => {
    return currencies.find(c => c.code === currency)?.color || '#6366f1';
  };

  if (showAddForm) {
    return (
      <div className="add-account-form">
        <h3>Add New Account</h3>
        <form onSubmit={handleAddAccount}>
          <div className="form-field">
            <label>Account Name</label>
            <input
              type="text"
              placeholder="e.g., Savings Account"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-field">
            <label>Currency</label>
            <select
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
            >
              {currencies.map(c => (
                <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Address</label>
            <input
              type="text"
              placeholder="Enter wallet address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              required
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={() => setShowAddForm(false)} className="cancel-btn">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Adding...' : 'Add Account'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="accounts-list">
      <div className="list-header">
        <h3>Your Accounts</h3>
        <button className="add-btn" onClick={() => setShowAddForm(true)}>
          <Plus size={16} />
          Add Account
        </button>
      </div>

      {accounts.length === 0 ? (
        <div className="empty-state">
          <Wallet size={48} className="empty-icon" />
          <p>No accounts yet</p>
          <button onClick={() => setShowAddForm(true)} className="primary-btn">
            <Plus size={16} />
            Create Your First Account
          </button>
        </div>
      ) : (
        <div className="accounts-grid">
          {accounts.map((account) => (
            <div key={account.id} className="account-card">
              <div className="account-header">
                <div
                  className="currency-badge"
                  style={{ background: getCurrencyColor(account.currency) }}
                >
                  {account.currency}
                </div>
                <div className={`status-badge ${account.is_active ? 'active' : 'inactive'}`}>
                  {account.is_active ? 'Active' : 'Inactive'}
                </div>
              </div>

              <div className="account-name">{account.name}</div>

              <div className="account-balance">
                <span className="balance-value">{Number(account.balance).toFixed(4)}</span>
                <span className="balance-currency">{account.currency}</span>
              </div>

              <div className="account-address">
                {account.address.substring(0, 16)}...
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
