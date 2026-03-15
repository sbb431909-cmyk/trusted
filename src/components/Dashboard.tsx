import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Wallet, Account, Transaction } from '../types';
import { Wallet as WalletIcon, Plus, Send, ArrowDownToLine, LogOut, Book, History, Settings } from 'lucide-react';
import WalletManager from './WalletManager';
import AccountsList from './AccountsList';
import TransactionsList from './TransactionsList';
import SendTransaction from './SendTransaction';
import './Dashboard.css';

interface DashboardProps {
  session: any;
}

export default function Dashboard({ session }: DashboardProps) {
  const [view, setView] = useState<'accounts' | 'transactions' | 'send'>('accounts');
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [selectedWallet, setSelectedWallet] = useState<Wallet | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showWalletManager, setShowWalletManager] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWallets();
  }, []);

  useEffect(() => {
    if (selectedWallet) {
      loadAccounts();
      loadTransactions();
    }
  }, [selectedWallet]);

  const loadWallets = async () => {
    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setWallets(data);
      if (data.length > 0 && !selectedWallet) {
        setSelectedWallet(data[0]);
      } else if (data.length === 0) {
        setShowWalletManager(true);
      }
    }
    setLoading(false);
  };

  const loadAccounts = async () => {
    if (!selectedWallet) return;

    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .eq('wallet_id', selectedWallet.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setAccounts(data);
    }
  };

  const loadTransactions = async () => {
    if (!selectedWallet) return;

    const { data: accountsData } = await supabase
      .from('accounts')
      .select('id')
      .eq('wallet_id', selectedWallet.id);

    if (accountsData && accountsData.length > 0) {
      const accountIds = accountsData.map(acc => acc.id);

      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .in('account_id', accountIds)
        .order('created_at', { ascending: false })
        .limit(50);

      if (!error && data) {
        setTransactions(data);
      }
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const getTotalBalance = () => {
    return accounts.reduce((sum, acc) => sum + Number(acc.balance), 0);
  };

  if (loading) {
    return (
      <div className="dashboard loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (showWalletManager) {
    return (
      <WalletManager
        onClose={() => {
          setShowWalletManager(false);
          loadWallets();
        }}
      />
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="header-top">
          <div className="wallet-info">
            <WalletIcon size={20} />
            <span className="wallet-name">{selectedWallet?.name || 'No Wallet'}</span>
          </div>
          <button className="icon-button" onClick={handleSignOut}>
            <LogOut size={18} />
          </button>
        </div>

        <div className="balance-section">
          <div className="balance-label">Total Balance</div>
          <div className="balance-amount">${getTotalBalance().toFixed(2)}</div>
        </div>

        <div className="action-buttons">
          <button className="action-btn" onClick={() => setView('send')}>
            <Send size={18} />
            <span>Send</span>
          </button>
          <button className="action-btn">
            <ArrowDownToLine size={18} />
            <span>Receive</span>
          </button>
          <button className="action-btn" onClick={() => setShowWalletManager(true)}>
            <Plus size={18} />
            <span>Add</span>
          </button>
        </div>
      </div>

      <div className="dashboard-nav">
        <button
          className={`nav-item ${view === 'accounts' ? 'active' : ''}`}
          onClick={() => setView('accounts')}
        >
          <WalletIcon size={18} />
          <span>Accounts</span>
        </button>
        <button
          className={`nav-item ${view === 'transactions' ? 'active' : ''}`}
          onClick={() => setView('transactions')}
        >
          <History size={18} />
          <span>History</span>
        </button>
      </div>

      <div className="dashboard-content">
        {view === 'accounts' && (
          <AccountsList
            accounts={accounts}
            onRefresh={loadAccounts}
            walletId={selectedWallet?.id || ''}
          />
        )}
        {view === 'transactions' && (
          <TransactionsList transactions={transactions} accounts={accounts} />
        )}
        {view === 'send' && selectedWallet && (
          <SendTransaction
            accounts={accounts}
            walletId={selectedWallet.id}
            onComplete={() => {
              setView('transactions');
              loadAccounts();
              loadTransactions();
            }}
            onCancel={() => setView('accounts')}
          />
        )}
      </div>
    </div>
  );
}
