import React, { useMemo, useState, useCallback } from 'react';
import {
  ConnectionProvider,
  WalletProvider as SolanaWalletProvider,
} from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { clusterApiUrl } from '@solana/web3.js';
import { 
  isMobile, 
  isPhantomInstalled, 
  handlePhantomConnection,
  getPhantomInstallUrl 
} from '../utils/walletUtils';

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css';
import '../styles/walletModal.css';

const WalletProvider = ({ children }) => {
  const [network] = useState(WalletAdapterNetwork.Mainnet);
  const endpoint = useMemo(() => clusterApiUrl(network), [network]);
  
  // Initialize wallets with Phantom adapter
  const wallets = useMemo(
    () => {
      return [
        new PhantomWalletAdapter(),
      ];
    },
    [network]
  );

  // Auto-connect if previously connected (disabled for better UX)
  const autoConnect = useMemo(() => false, []);
  
  // Enhanced error handling with device detection
  const onError = useCallback((error) => {
    console.error('Wallet error:', error);
    
    switch (error.name) {
      case 'WalletNotReadyError':
        // Phantom is not installed or not ready
        if (isMobile()) {
          console.log('Mobile device detected, attempting to open Phantom app');
          handlePhantomConnection();
        } else {
          console.log('Desktop device detected, redirecting to extension install');
          window.open(getPhantomInstallUrl(), '_blank');
        }
        break;
        
      case 'WalletConnectionError':
        console.error('Failed to connect to wallet:', error.message);
        // Could show a toast notification here
        break;
        
      case 'WalletNotSelectedError':
        console.log('No wallet selected, this is handled by the UI');
        // This is expected when no wallet is selected, don't treat as error
        break;
        
      case 'WalletDisconnectionError':
        console.error('Failed to disconnect wallet:', error.message);
        break;
        
      case 'WalletAccountError':
        console.error('Wallet account error:', error.message);
        break;
        
      case 'WalletPublicKeyError':
        console.error('Wallet public key error:', error.message);
        break;
        
      case 'WalletSignTransactionError':
        console.error('Failed to sign transaction:', error.message);
        break;
        
      default:
        console.error('Unknown wallet error:', error);
        // Fallback: try to handle as installation issue
        if (error.message && error.message.includes('not found')) {
          handlePhantomConnection();
        }
        break;
    }
  }, []);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <SolanaWalletProvider 
        wallets={wallets} 
        autoConnect={autoConnect}
        onError={onError}
      >
        <WalletModalProvider
          className="wallet-modal"
          modalProps={{
            className: 'wallet-modal-content',
            style: { zIndex: 1000000 }
          }}
        >
          {children}
        </WalletModalProvider>
      </SolanaWalletProvider>
    </ConnectionProvider>
  );
};

export default WalletProvider;
