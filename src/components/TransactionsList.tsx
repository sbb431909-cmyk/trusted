import { Transaction, Account } from '../types';
import { ArrowUpRight, ArrowDownLeft, Repeat, Clock, CheckCircle, XCircle } from 'lucide-react';
import './TransactionsList.css';

interface TransactionsListProps {
  transactions: Transaction[];
  accounts: Account[];
}

export default function TransactionsList({ transactions, accounts }: TransactionsListProps) {
  const getAccountById = (id: string) => {
    return accounts.find(acc => acc.id === id);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'send':
        return <ArrowUpRight size={18} />;
      case 'receive':
        return <ArrowDownLeft size={18} />;
      case 'swap':
        return <Repeat size={18} />;
      default:
        return <ArrowUpRight size={18} />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle size={16} className="status-confirmed" />;
      case 'pending':
        return <Clock size={16} className="status-pending" />;
      case 'failed':
        return <XCircle size={16} className="status-failed" />;
      default:
        return <Clock size={16} />;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      const hours = Math.floor(diff / (1000 * 60 * 60));
      if (hours === 0) {
        const minutes = Math.floor(diff / (1000 * 60));
        return `${minutes}m ago`;
      }
      return `${hours}h ago`;
    }
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  if (transactions.length === 0) {
    return (
      <div className="transactions-empty">
        <Clock size={48} className="empty-icon" />
        <p>No transactions yet</p>
        <span className="empty-hint">Your transaction history will appear here</span>
      </div>
    );
  }

  return (
    <div className="transactions-list">
      {transactions.map((tx) => {
        const account = getAccountById(tx.account_id);
        return (
          <div key={tx.id} className={`transaction-item ${tx.type}`}>
            <div className={`tx-icon ${tx.type}`}>
              {getTransactionIcon(tx.type)}
            </div>

            <div className="tx-details">
              <div className="tx-header">
                <span className="tx-type">{tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}</span>
                <div className="tx-status">
                  {getStatusIcon(tx.status)}
                </div>
              </div>

              <div className="tx-address">
                {tx.type === 'send' ? `To: ${tx.to_address.substring(0, 20)}...` : `From: ${tx.from_address.substring(0, 20)}...`}
              </div>

              {tx.notes && <div className="tx-notes">{tx.notes}</div>}

              <div className="tx-meta">
                <span className="tx-date">{formatDate(tx.created_at)}</span>
                {tx.fee > 0 && <span className="tx-fee">Fee: {tx.fee} {tx.currency}</span>}
              </div>
            </div>

            <div className="tx-amount-section">
              <div className={`tx-amount ${tx.type}`}>
                {tx.type === 'send' ? '-' : '+'}{Number(tx.amount).toFixed(4)}
              </div>
              <div className="tx-currency">{tx.currency}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
