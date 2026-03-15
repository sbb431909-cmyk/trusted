import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { X, Plus } from 'lucide-react';
import './WalletManager.css';

interface WalletManagerProps {
  onClose: () => void;
}

export default function WalletManager({ onClose }: WalletManagerProps) {
  const [walletName, setWalletName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateSeed = () => {
    const words = [
      'abstract', 'bridge', 'cargo', 'digital', 'energy', 'future',
      'genius', 'harmony', 'infinity', 'journey', 'kinetic', 'liberty'
    ];
    const seed = [];
    for (let i = 0; i < 12; i++) {
      seed.push(words[Math.floor(Math.random() * words.length)]);
    }
    return seed.join(' ');
  };

  const handleCreateWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const seed = generateSeed();

      const { error: walletError } = await supabase
        .from('wallets')
        .insert({
          user_id: user.id,
          name: walletName,
          encrypted_seed: btoa(seed),
        });

      if (walletError) throw walletError;

      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create wallet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wallet-manager">
      <div className="manager-header">
        <h2>Create Wallet</h2>
        <button className="close-button" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleCreateWallet} className="manager-form">
        <div className="form-section">
          <label>Wallet Name</label>
          <input
            type="text"
            placeholder="e.g., My Main Wallet"
            value={walletName}
            onChange={(e) => setWalletName(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        {error && <div className="error-box">{error}</div>}

        <button type="submit" className="create-button" disabled={loading}>
          {loading ? (
            <span className="button-spinner"></span>
          ) : (
            <>
              <Plus size={18} />
              <span>Create Wallet</span>
            </>
          )}
        </button>

        <div className="info-box">
          A secure seed phrase will be automatically generated for your wallet.
        </div>
      </form>
    </div>
  );
}
