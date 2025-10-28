import { Connection, Transaction, TransactionInstruction, PublicKey } from "@solana/web3.js";

/**
 * Domain verification utility for Phantom wallet whitelisting
 * Creates a memo transaction to prove domain ownership
 */

// Memo program ID on Solana mainnet
const MEMO_PROGRAM_ID = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");

/**
 * Get the current domain for verification
 */
export const getCurrentDomain = () => {
  if (typeof window === 'undefined') return 'localhost';
  return window.location.hostname;
};

/**
 * Create and send a domain verification memo transaction
 * @param {Object} wallet - Phantom wallet provider
 * @param {string} customDomain - Optional custom domain (defaults to current domain)
 * @returns {Promise<string>} Transaction signature
 */
export const sendDomainVerificationMemo = async (wallet, customDomain = null) => {
  if (!wallet?.isPhantom) {
    throw new Error("Phantom wallet not detected");
  }

  if (!wallet.publicKey) {
    throw new Error("Wallet not connected");
  }

  // Use custom domain or current domain
  const domain = customDomain || getCurrentDomain();
  const memoText = `verify:${domain}`;
  
  console.log('🔐 Creating domain verification memo:', memoText);

  // Create connection to Solana mainnet with fallback RPC endpoints
  const RPC_ENDPOINTS = [
    'https://mainnet.helius-rpc.com/?api-key=demo',
    'https://solana-mainnet.g.alchemy.com/v2/demo',
    'https://rpc.hellomoon.io/mainnet',
    'https://api.mainnet-beta.solana.com'
  ];

  let connection;
  
  // First try to use wallet's RPC if available (Phantom has its own RPC)
  if (wallet.connection && wallet.connection.rpcEndpoint) {
    console.log('🔗 Using wallet\'s RPC endpoint:', wallet.connection.rpcEndpoint);
    connection = wallet.connection;
  } else {
    // Try different RPC endpoints to avoid rate limiting
    for (const endpoint of RPC_ENDPOINTS) {
      try {
        console.log(`🔗 Trying RPC endpoint: ${endpoint}`);
        connection = new Connection(endpoint, 'confirmed');
        break;
      } catch (e) {
        console.log(`Failed to connect to ${endpoint}, trying next...`);
      }
    }

    if (!connection) {
      connection = new Connection(RPC_ENDPOINTS[0], 'confirmed');
    }
  }

  // Create memo instruction
  const memoInstruction = new TransactionInstruction({
    keys: [],
    programId: MEMO_PROGRAM_ID,
    data: Buffer.from(memoText, "utf8"),
  });

  // Create transaction
  const transaction = new Transaction().add(memoInstruction);
  
  // Get latest blockhash with retry logic
  let blockhash, lastValidBlockHeight;
  let retryCount = 0;
  const maxRetries = 3;

  while (retryCount < maxRetries) {
    try {
      console.log(`🔄 Attempting to get blockhash (attempt ${retryCount + 1}/${maxRetries})...`);
      const result = await connection.getLatestBlockhash();
      blockhash = result.blockhash;
      lastValidBlockHeight = result.lastValidBlockHeight;
      break;
    } catch (error) {
      retryCount++;
      console.log(`❌ Blockhash attempt ${retryCount} failed:`, error.message);
      
      if (retryCount >= maxRetries) {
        throw new Error(`Failed to get blockhash after ${maxRetries} attempts. This might be due to RPC rate limiting. Please try again in a few minutes.`);
      }
      
      // Try next RPC endpoint if available
      if (retryCount < RPC_ENDPOINTS.length) {
        console.log(`🔄 Trying next RPC endpoint: ${RPC_ENDPOINTS[retryCount]}`);
        connection = new Connection(RPC_ENDPOINTS[retryCount], 'confirmed');
      }
      
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
    }
  }

  transaction.recentBlockhash = blockhash;
  transaction.feePayer = wallet.publicKey;

  console.log('📝 Transaction created, requesting signature...');

  let signature;

  try {
    // Try the newer signAndSendTransaction method first (Phantom v2.0+)
    if (wallet.signAndSendTransaction) {
      console.log('🚀 Using signAndSendTransaction method');
      const signatureResult = await wallet.signAndSendTransaction(transaction);
      signature = signatureResult.signature || signatureResult;
    } else {
      // Fallback to older method
      console.log('🔄 Using legacy signTransaction method');
      const signedTransaction = await wallet.signTransaction(transaction);
      const rawTransaction = signedTransaction.serialize();
      signature = await connection.sendRawTransaction(rawTransaction);
    }

    console.log('⏳ Confirming transaction...');
    
    // Confirm transaction
    await connection.confirmTransaction(
      {
        signature,
        blockhash,
        lastValidBlockHeight
      },
      "confirmed"
    );

    console.log('✅ Domain verification transaction confirmed:', signature);
    return signature;

  } catch (error) {
    console.error('❌ Domain verification failed:', error);
    throw new Error(`Verification failed: ${error.message}`);
  }
};

/**
 * Generate Solscan URL for a transaction
 * @param {string} signature - Transaction signature
 * @returns {string} Solscan URL
 */
export const getSolscanUrl = (signature) => {
  return `https://solscan.io/tx/${signature}`;
};

/**
 * Generate verification instructions for Phantom support
 * @param {string} signature - Transaction signature
 * @param {string} domain - Domain being verified
 * @returns {Object} Verification details
 */
export const getVerificationInstructions = (signature, domain) => {
  const solscanUrl = getSolscanUrl(signature);
  
  return {
    signature,
    domain,
    solscanUrl,
    instructions: `
Domain Verification Complete! 

Transaction ID: ${signature}
Domain: ${domain}
Solscan Link: ${solscanUrl}

Next Steps:
1. Copy the Solscan link above
2. Contact Phantom support with this transaction link
3. Request domain whitelisting for your presale site
4. Once approved, users won't see security warnings

This transaction proves you control the domain and can be safely whitelisted.
    `.trim()
  };
};

/**
 * Handle the complete verification process with user feedback
 * @param {Object} wallet - Phantom wallet provider
 * @param {Function} onProgress - Progress callback function
 * @returns {Promise<Object>} Verification result
 */
export const handleDomainVerification = async (wallet, onProgress = () => {}) => {
  try {
    const domain = getCurrentDomain();
    
    onProgress('Connecting to wallet...');
    
    if (!wallet.connected) {
      await wallet.connect();
    }

    onProgress('Creating verification transaction...');
    
    const signature = await sendDomainVerificationMemo(wallet, domain);
    
    onProgress('Transaction confirmed!');
    
    const verificationDetails = getVerificationInstructions(signature, domain);
    
    return {
      success: true,
      ...verificationDetails
    };

  } catch (error) {
    console.error('Domain verification error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};
