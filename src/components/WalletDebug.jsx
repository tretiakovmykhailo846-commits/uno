import React from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

const WalletDebug = () => {
  const { publicKey, connected, connecting, wallet, wallets } = useWallet();

  return (
    <div style={{ 
      position: 'fixed', 
      top: '10px', 
      right: '10px', 
      background: 'white', 
      padding: '10px', 
      border: '1px solid #ccc',
      borderRadius: '5px',
      fontSize: '12px',
      zIndex: 999999,
      maxWidth: '300px'
    }}>
      <h4>Wallet Debug Info</h4>
      <p><strong>Connected:</strong> {connected ? 'Yes' : 'No'}</p>
      <p><strong>Connecting:</strong> {connecting ? 'Yes' : 'No'}</p>
      <p><strong>Public Key:</strong> {publicKey ? publicKey.toString().slice(0, 8) + '...' : 'None'}</p>
      <p><strong>Selected Wallet:</strong> {wallet?.adapter?.name || 'None'}</p>
      <p><strong>Available Wallets:</strong> {wallets.length}</p>
      <div style={{ marginTop: '10px' }}>
        <WalletMultiButton style={{ fontSize: '12px', padding: '5px 10px' }} />
      </div>
      <div style={{ marginTop: '5px' }}>
        <strong>Wallets List:</strong>
        <ul style={{ fontSize: '10px', margin: '5px 0', paddingLeft: '15px' }}>
          {wallets.map((w, i) => (
            <li key={i}>{w.adapter.name} - {w.adapter.readyState}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default WalletDebug;
