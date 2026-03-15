import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Account } from '../types';
import { Send, X } from 'lucide-react';
import './SendTransaction.css';

interface SendTransactionProps {
  accounts: Account[];
  walletId: string;
  onComplete: () => void;
  onCancel: () => void;
}

export default function SendTransaction({ accounts, walletId, onComplete, onCancel }: SendTransactionProps) {
  const [formData, setFormData] = useState({
    accountId: accounts[0]?.id || '',
    toAddress: '',
    amount: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedAccount = accounts.find(acc => acc.id === formData.accountId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!selectedAccount) throw new Error('Please select an account');

      const amount = parseFloat(formData.amount);
      if (isNaN(amount) || amount <= 0) {
        throw new Error('Invalid amount');
      }

      if (amount > Number(selectedAccount.balance)) {
        throw new Error('Insufficient balance');
      }

      const txHash = `0x${Math.random().toString(16).substring(2, 15)}${Math.random().toString(16).substring(2, 15)}`;

      const { error: txError } = await supabase.from('transactions').insert({
        account_id: formData.accountId,
        type: 'send',
        amount: amount,
        currency: selectedAccount.currency,
        from_address: selectedAccount.address,
        to_address: formData.toAddress,
        tx_hash: txHash,
        status: 'pending',
        fee: amount * 0.001,
        notes: formData.notes,
      });

      if (txError) throw txError;

      const newBalance = Number(selectedAccount.balance) - amount - (amount * 0.001);
      const { error: balanceError } = await supabase
        .from('accounts')
        .update({ balance: newBalance })
        .eq('id', formData.accountId);

      if (balanceError) throw balanceError;

      setTimeout(async () => {
        await supabase
          .from('transactions')
          .update({ status: 'confirmed' })
          .eq('tx_hash', txHash);
      }, 3000);

      onComplete();
    } catch (err: any) {
      setError(err.message || 'Failed to send transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="send-transaction">
      <div className="send-header">
        <h3>Send Crypto</h3>
        <button className="close-btn" onClick={onCancel}>
          <X size={18} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="send-form">
        <div className="form-group">
          <label>From Account</label>
          <select
            value={formData.accountId}
            onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
            required
          >
            {accounts.map(acc => (
              <option key={acc.id} value={acc.id}>
                {acc.name} - {Number(acc.balance).toFixed(4)} {acc.currency}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Recipient Address</label>
          <input
            type="text"
            placeholder="Enter recipient address"
            value={formData.toAddress}
            onChange={(e) => setFormData({ ...formData, toAddress: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label>Amount ({selectedAccount?.currency})</label>
          <input
            type="number"
            step="0.0001"
            placeholder="0.00"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            required
          />
          {selectedAccount && (
            <div className="balance-info">
              Available: {Number(selectedAccount.balance).toFixed(4)} {selectedAccount.currency}
            </div>
          )}
        </div>

        <div className="form-group">
          <label>Notes (Optional)</label>
          <textarea
            placeholder="Add a note for this transaction"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={2}
          />
        </div>

        {formData.amount && (
          <div className="transaction-summary">
            <div className="summary-row">
              <span>Amount</span>
              <span>{formData.amount} {selectedAccount?.currency}</span>
            </div>
            <div className="summary-row">
              <span>Network Fee (0.1%)</span>
              <span>{(parseFloat(formData.amount) * 0.001).toFixed(4)} {selectedAccount?.currency}</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>{(parseFloat(formData.amount) * 1.001).toFixed(4)} {selectedAccount?.currency}</span>
            </div>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}

        <div className="form-actions">
          <button type="button" onClick={onCancel} className="cancel-button">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="send-button">
            {loading ? (
              <span className="button-spinner"></span>
            ) : (
              <>
                <Send size={16} />
                Send
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
