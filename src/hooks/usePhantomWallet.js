import { useState, useCallback, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { 
  isMobile, 
  isPhantomInstalled, 
  handlePhantomConnection,
  openPhantomAppDirectly,
  getPhantomStatusMessage 
} from '../utils/walletUtils';

/**
 * Custom hook for handling Phantom wallet connection with proper mobile/desktop detection
 */
export const usePhantomWallet = () => {
  const { select, connect, disconnect, publicKey, connected, connecting, wallet, wallets } = useWallet();
  const { setVisible, visible } = useWalletModal();
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const messages = getPhantomStatusMessage();

  // Check installation status and auto-select Phantom on mount
  useEffect(() => {
    if (isMobile()) {
      setConnectionStatus('mobile');
      setStatusMessage('Ready to connect via Phantom app');
    } else if (isPhantomInstalled()) {
      setConnectionStatus('installed');
      setStatusMessage(messages.installed);
      
      // Auto-select Phantom wallet if not already selected
      const phantomWallet = wallets.find(w => 
        w.adapter.name === 'Phantom' || 
        w.adapter.name.toLowerCase().includes('phantom')
      );
      
      if (phantomWallet && (!wallet || wallet.adapter.name !== phantomWallet.adapter.name)) {
        console.log('🎯 Auto-selecting Phantom wallet on mount...');
        select(phantomWallet.adapter.name);
      }
    } else {
      setConnectionStatus('not-installed');
      setStatusMessage(messages.notInstalled);
    }
  }, [wallets, wallet, select, messages]);

  // Update status when wallet connection state changes
  useEffect(() => {
    if (connected) {
      setConnectionStatus('connected');
      setStatusMessage('Wallet connected successfully');
      setIsConnecting(false);
    } else if (connecting) {
      setConnectionStatus('connecting');
      setStatusMessage(messages.connecting);
    }
  }, [connected, connecting, messages]);

  /**
   * Handle wallet connection with proper device detection
   */
  const connectWallet = useCallback(async () => {
    console.log('🚀 connectWallet called');
    console.log('📱 isMobile():', isMobile());
    console.log('👻 isPhantomInstalled():', isPhantomInstalled());
    console.log('🔗 connected:', connected);
    console.log('⏳ connecting:', connecting);
    
    try {
      setIsConnecting(true);
      setConnectionStatus('connecting');

      if (isMobile()) {
        console.log('📱 Mobile device detected - opening Phantom app directly');
        setStatusMessage('Opening Phantom app...');
        
        // Try to open Phantom app directly (no app store fallback)
        const appOpened = openPhantomAppDirectly();
        
        if (appOpened) {
          setStatusMessage('Phantom app opened. Please complete connection and return.');
          setTimeout(() => {
            if (!connected) {
              setStatusMessage('Waiting for connection... Please check Phantom app.');
              setIsConnecting(false);
            }
          }, 4000);
        } else {
          setStatusMessage('Unable to open Phantom app. Please install Phantom first.');
          setIsConnecting(false);
        }
      } else {
        // Desktop: Direct Phantom connection
        console.log('💻 Desktop device detected');
        
        if (isPhantomInstalled()) {
          console.log('✅ Phantom extension detected');
          setStatusMessage('Connecting to Phantom...');
          
          // Check if Phantom wallet is already selected
          if (wallet && (wallet.adapter.name === 'Phantom' || wallet.adapter.name.toLowerCase().includes('phantom'))) {
            console.log('🎯 Phantom wallet already selected, connecting directly...');
            
            try {
              await connect();
              console.log('✅ Direct connection successful');
              setStatusMessage('Connected to Phantom');
            } catch (connectError) {
              console.error('❌ Connection failed:', connectError);
              setStatusMessage('Please approve connection in Phantom extension');
              setIsConnecting(false);
            }
          } else {
            // Find and select Phantom wallet first
            const phantomWallet = wallets.find(w => 
              w.adapter.name === 'Phantom' || 
              w.adapter.name.toLowerCase().includes('phantom')
            );
            
            if (phantomWallet) {
              console.log('🎯 Selecting Phantom wallet first...');
              select(phantomWallet.adapter.name);
              
              // Wait a moment for selection to complete, then connect
              setTimeout(async () => {
                try {
                  await connect();
                  console.log('✅ Connection successful after selection');
                  setStatusMessage('Connected to Phantom');
                } catch (connectError) {
                  console.error('❌ Connection failed after selection:', connectError);
                  setStatusMessage('Please approve connection in Phantom extension');
                  setIsConnecting(false);
                }
              }, 200);
            } else {
              console.log('❌ Phantom wallet not found in available wallets');
              setStatusMessage('Phantom wallet not available');
              setIsConnecting(false);
            }
          }
        } else {
          console.log('❌ Phantom extension not detected');
          setStatusMessage('Redirecting to install Phantom extension...');
          handlePhantomConnection();
          setIsConnecting(false);
        }
      }
    } catch (error) {
      console.error('❌ Wallet connection error:', error);
      
      // Handle specific error types
      if (error.name === 'WalletNotReadyError') {
        setStatusMessage('Phantom wallet is not ready. Please install or enable it.');
        handlePhantomConnection();
      } else if (error.name === 'WalletNotSelectedError') {
        setStatusMessage('Please select a wallet to connect.');
        setVisible(true);
      } else if (error.name === 'WalletConnectionError') {
        setStatusMessage('Failed to connect to Phantom wallet. Please try again.');
      } else {
        setStatusMessage('Connection failed. Please try again.');
      }
      
      setConnectionStatus('error');
      setIsConnecting(false);
    }
  }, [connect, connected, connecting, messages, setVisible, wallet, wallets, select]);

  /**
   * Handle wallet disconnection
   */
  const disconnectWallet = useCallback(async () => {
    try {
      await disconnect();
      setConnectionStatus(isMobile() ? 'mobile' : (isPhantomInstalled() ? 'installed' : 'not-installed'));
      setStatusMessage('Wallet disconnected');
    } catch (error) {
      console.error('Wallet disconnection error:', error);
      setStatusMessage('Failed to disconnect wallet');
    }
  }, [disconnect]);

  /**
   * Check if wallet connection is available
   */
  const isWalletAvailable = useCallback(() => {
    return isMobile() || isPhantomInstalled();
  }, []);

  /**
   * Get connection button text based on current state
   */
  const getButtonText = useCallback(() => {
    if (connected) return 'DISCONNECT';
    if (isConnecting || connecting) return 'CONNECTING...';
    if (isMobile()) return 'CONNECT PHANTOM APP';
    if (isPhantomInstalled()) return 'BUY PRESALE NOW';
    return 'INSTALL PHANTOM';
  }, [connected, isConnecting, connecting]);

  return {
    // Wallet state
    publicKey,
    connected,
    connecting: connecting || isConnecting,
    
    // Connection methods
    connectWallet,
    disconnectWallet,
    
    // Status information
    connectionStatus,
    statusMessage,
    isWalletAvailable: isWalletAvailable(),
    
    // UI helpers
    buttonText: getButtonText(),
    isMobileDevice: isMobile(),
    isPhantomInstalled: !isMobile() && isPhantomInstalled()
  };
};
