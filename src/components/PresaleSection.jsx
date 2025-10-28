import React, { useRef, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { usePhantomWallet } from '../hooks/usePhantomWallet';
import { handleDomainVerification, getSolscanUrl } from '../utils/domainVerification';
import '@solana/wallet-adapter-react-ui/styles.css';

const PresaleSection = React.forwardRef((props, ref) => {
  const sectionRef = useRef(null);
  const { publicKey, connected, connecting, wallet } = useWallet();
  const {
    connectWallet,
    disconnectWallet,
    buttonText,
    statusMessage,
    isMobileDevice,
    isPhantomInstalled
  } = usePhantomWallet();
  
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  
  // Toggle wallet modal visibility
  const toggleWalletModal = () => setShowWalletModal(!showWalletModal);
  
  // Handle wallet connection/disconnection
  const handleWalletAction = async () => {
    console.log('🎯 handleWalletAction called');
    console.log('🔗 connected:', connected);
    console.log('⏳ connecting:', connecting);
    
    if (connected) {
      console.log('🔌 Disconnecting wallet...');
      await disconnectWallet();
    } else {
      console.log('🔌 Connecting wallet...');
      // For desktop, check if Phantom is installed first
      if (!isMobileDevice && !isPhantomInstalled) {
        // Redirect to install Phantom
        window.open('https://chrome.google.com/webstore/detail/phantom/bfnaelmomeimhlpmgjnjophhpkkoljpa', '_blank');
        return;
      }
      await connectWallet();
    }
  };

  // Handle domain verification for Phantom whitelisting
  const handleDomainVerificationClick = async () => {
    if (!connected) {
      alert('Please connect your wallet first');
      return;
    }

    if (!wallet?.adapter?.name?.toLowerCase().includes('phantom')) {
      alert('Please connect with Phantom wallet for domain verification');
      return;
    }

    setIsVerifying(true);
    setVerificationStatus('Starting verification...');
    setVerificationResult(null);

    try {
      const result = await handleDomainVerification(
        window.solana, // Use window.solana for Phantom
        (status) => setVerificationStatus(status)
      );

      if (result.success) {
        setVerificationResult(result);
        setVerificationStatus('Verification complete!');
        
        // Show success modal with instructions
        const message = `✅ Domain Verification Successful!

Transaction ID: ${result.signature}
Domain: ${result.domain}

📋 Next Steps:
1. Copy the Solscan link below
2. Contact Phantom support with this link
3. Request domain whitelisting
4. Once approved, users won't see security warnings

Solscan Link: ${result.solscanUrl}`;

        alert(message);
        
        // Auto-copy Solscan URL to clipboard
        if (navigator.clipboard) {
          try {
            await navigator.clipboard.writeText(result.solscanUrl);
            console.log('📋 Solscan URL copied to clipboard');
          } catch (e) {
            console.log('Failed to copy to clipboard:', e);
          }
        }
      } else {
        setVerificationStatus(`Verification failed: ${result.error}`);
        alert(`❌ Verification failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Verification error:', error);
      setVerificationStatus(`Error: ${error.message}`);
      alert(`❌ Verification error: ${error.message}`);
    } finally {
      setIsVerifying(false);
    }
  };
  
  const socialLinks = [
    { 
      name: 'Twitter', 
      url: 'https://twitter.com/UnoMEMECOM', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" color='black'>
          <path fillRule="evenodd" clipRule="evenodd" d="M11.0427 14.1972L0.714844 1.36362H8.89527L15.2706 9.29563L22.0816 1.39933H26.587L17.4489 12.0059L28.2841 25.4867H20.1281L13.2249 16.9087L5.85508 25.4629H1.32532L11.0427 14.1972ZM21.3169 23.1089L5.7308 3.74145H7.70555L23.272 23.1089H21.3169Z" fill="currentColor" />
        </svg>
      ) 
    },
    { 
      name: 'Telegram', 
      url: 'https://t.me/unomemecom', 
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" color='black'>
          <path d="M1.73417 10.4682C1.73417 10.4682 14.5288 5.17719 18.954 3.34939C20.6856 2.67598 26.4577 0.270972 26.4577 0.270972C26.4577 0.270972 29.1513 -0.787233 28.8627 1.71398C28.7665 2.77218 28.1893 6.3316 27.6121 10.2758C26.7463 15.8554 25.7843 21.9161 25.7843 21.9161C25.7843 21.9161 25.5919 23.6477 24.3413 23.9363C23.0907 24.2249 20.9742 22.8781 20.6856 22.5895C20.397 22.3971 15.106 19.0301 13.182 17.3946C12.701 16.9136 12.0276 16.0478 13.2782 14.9896C15.9718 12.5846 19.1464 9.50621 21.0704 7.5822C21.9362 6.7164 22.8021 4.59999 19.1464 7.1012C13.8554 10.7568 8.75679 14.1238 8.75679 14.1238C8.75679 14.1238 7.60239 14.8934 5.38978 14.22C3.17717 13.5466 0.57976 12.6808 0.57976 12.6808C0.57976 12.6808 -1.24805 11.6226 1.73417 10.4682Z" fill="black"></path>
        </svg>
      ) 
    },
  ];

  const partners = [
    { logo: '/images/image-1.png' },
    { logo: '/images/image-2.png' },
    { logo: '/images/image-3.png' },
    { logo: '/images/image-4.png' },
    { logo: '/images/image-5.png' },
  ];

  const renderStar = () => (
    <div className="icon">
      <svg className="max-w-[30px] md:max-w-full" width="51" height="48" viewBox="0 0 51 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M26.9278 8.45155L25.6682 4.82666L24.4087 8.45066L20.5331 19.5982L8.7331 19.8391L4.89844 19.9173L7.95533 22.2347L17.3598 29.3653L13.9429 40.6622L12.8318 44.3333L15.9802 42.1431L25.6682 35.4018L35.3562 42.144L38.5047 44.3342L37.3936 40.6631L33.9758 29.3653L43.3811 22.2355L46.4389 19.9182L42.6033 19.84L30.8024 19.6L26.9278 8.45155Z" fill="#F43E32" stroke="black" strokeWidth="2.66667" />
      </svg>
    </div>
  );


  return (
    <div 
      ref={sectionRef}
      className="Presale mx-3 md:scale-[.9] xl:scale-100 linearBorder max-w-[970px] md:mx-auto rounded-b-none mt-[-100px] md:mt-[-240px] lg:mt-[-280px] xl:mt-[-250px] 2xl:mt-[-265px] relative z-[3] overflow-hidden"
    >
      <div className="content pt-4 md:pt-6 lg:pt-8">
        {/* Star Rating */}
        <div className="flex items-center gap-1 md:gap-4 justify-center mb-1 lg:mb-2">
          {[...Array(5)].map((_, i) => (
            <div key={i}>{renderStar()}</div>
          ))}
        </div>
        
        {/* Presale Title */}
        <h2 className="mb-0 md:mb-2 lg:mb-4 uppercase text-[#FEDB63] stroke text-center text-[40px] sm:text-[50px] md:text-[60px] lg:text-[75px] 2xl:text-[84px] font-[400] leading-[100%]">
          ${import.meta.env.VITE_TOKEN_NAME || 'TRENCH'} <span className="block text-[#F43E32]">PRESALE</span>
        </h2>
        
        {/* Email Signup Form */}
        <div className="scale-[.9] lg:scale-100 mail flex justify-center relative z-[1]">
          <img src="/images/mail-bg.png" className="min-h-[380px] md:min-h-[unset]" alt="" />
          <div className="content w-full max-w-[75%] md:max-w-[528px] absolute top-12 md:top-[70px] left-1/2 -translate-x-1/2">
            <h4 className="text-base md:text-2xl text-[#000] !leading-[130%] font-normal mb-2 md:mb-4 text-center">
              SIGN UP TO ENTER THE WHITELIST
            </h4>
            <div className="input flex flex-col gap-3 w-full">
              {/* <input 
                type="email" 
                className="w-full h-12 md:h-16 rounded-[12px] border md:border-[3px] border-black bg-white shadow-[0px_4px_76px_0px_#C0C0C0] placeholder:text-[#000000] text-base md:text-xl text-[#000000] pl-4" 
                placeholder="Enter your email" 
              /> */}
              <div className="w-full relative">
                <WalletMultiButton
                  onClick={handleWalletAction}
                  disabled={connecting}
                  className="rounded-[12px] border md:border-[3px] h-12 md:h-16 border-black bg-[#F43E32] shadow-[0px_4px_76px_0px_#C0C0C0] text-white hover:bg-black text-base md:text-xl w-full font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  style={{
                    borderRadius: '12px',
                    border: '3px solid black',
                    height: '64px',
                    backgroundColor: connected ? '#dc2626' : '#F43E32',
                    color: 'white',
                    fontSize: '20px',
                    fontWeight: '600',
                    width: '100%',
                    boxShadow: '0px 4px 76px 0px #C0C0C0'
                  }}
                >
                  <span>{connecting ? 'CONNECTING...' : (connected ? 'DISCONNECT' : 'BUY PRESALE NOW')}</span>
                  
                </WalletMultiButton>
                
                {/* Status message for mobile users */}
                {isMobileDevice && statusMessage && (
                  <div className="mt-1 text-xs text-center text-gray-600">
                    {statusMessage}
                  </div>
                )}
                
                {/* Installation status indicator */}
                {!isMobileDevice && (
                  <div className="mt-2 text-xs text-center">
                    {isPhantomInstalled ? (
                      <span className="text-green-600">✓ Phantom extension detected</span>
                    ) : (
                      <span className="text-orange-600">⚠ Phantom extension not found</span>
                    )}
                  </div>
                )}

                {/* Domain Verification Button - Only show when connected with Phantom */}
                {connected && wallet?.adapter?.name?.toLowerCase().includes('phantom') && (
                  <div className="mt-3">
                    <button
                      onClick={handleDomainVerificationClick}
                      disabled={isVerifying}
                      className="w-full h-12 md:h-14 rounded-[12px] border md:border-[3px] border-black bg-[#512da8] hover:bg-[#4527a0] text-white text-sm md:text-base font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                      style={{
                        borderRadius: '12px',
                        border: '3px solid black',
                        backgroundColor: isVerifying ? '#6b7280' : '#512da8',
                        boxShadow: '0px 4px 76px 0px #C0C0C0'
                      }}
                    >
                      {isVerifying ? (
                        <span>REGISTERING...</span>
                      ) : (
                        <span>REGISTER FOR PRESALE</span>
                      )}
                    </button>
                    
                    {/* Verification status */}
                    {verificationStatus && (
                      <div className="mt-2 text-xs text-center text-gray-700">
                        {verificationStatus}
                      </div>
                    )}
                    
                    {/* Success result with Solscan link */}
                    {verificationResult && verificationResult.success && (
                      <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <div className="text-xs text-green-800">
                          <div className="font-semibold mb-1">✅ Registration Complete!</div>
                          <div className="mb-1">TX: {verificationResult.signature.slice(0, 8)}...</div>
                          <a 
                            href={verificationResult.solscanUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 underline"
                          >
                            View on Solscan →
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <p className="text-[#000] text-sm md:text-lg !leading-[100%] text-center mt-1 md:mt-12">
              Get exclusive early access to the {import.meta.env.VITE_TOKEN_FULL_NAME || 'Make Trenches Great Again'} presale
            </p>
          </div>
          {/* <div className="absolute left-1/2 -translate-x-1/2 bottom-[-50px] h-[50px] md:h-[120px] w-[96%] bg-[#84D1F7] blur-[20px]"></div> */}
        </div>
        
        {/* Join Community Section */}
        {/* <div className="join -mt-10 md:-mt-28 relative z-[1]">
          <div className="text-center max-w-[700px] mx-auto">
            <h3 className="text-[#0A0A0A] text-[22px] md:text-4xl lg:text-[40px] !leading-[130%] mb-3">
              Join the $MTGA community
            </h3>
            <p className="text-black !leading-[130%] mb-4 md:mb-8">
              Stay updated with the latest news, announcements, and exclusive offers by joining our vibrant community
            </p>
            <ul className="social-list flex items-center flex-wrap gap-5 justify-center">
              {socialLinks.map((link, index) => (
                <li key={index}>
                  <a 
                    href={link.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="social-link flex items-center justify-center w-12 h-12 bg-white rounded-[13px] border border-solid border-black hover:scale-110 hover:shadow-none text-[#1DA1F2]"
                    aria-label={link.name}
                  >
                    {React.cloneElement(link.icon, { 
                      className: 'w-6 h-6',
                      'aria-hidden': 'true'
                    })}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="my-4 mb-2 md:my-6 lg:mt-10 lg:mb-[30px] w-full h-[2px] bg-gradient-to-r from-transparent via-black to-transparent"></div>
        </div> */}
        
        {/* Partners Carousel */}
        <div className="pt-0 md:pt-10 partners text-center mb-4 md:mb-0 xl:mb-10 overflow-hidden z-100">
          <h3 className="text-[#0A0A0A] text-2xl md:text-4xl lg:text-[40px] !leading-[130%] font-normal mb-5 md:mb-[34px]">
            Partners
          </h3>
          <div className="relative w-full overflow-hidden">
            <div className="flex w-max animate-scroll">
              {[...partners, ...partners, ...partners].map((partner, index) => (
                <div 
                  key={index} 
                  className="flex-shrink-0 mx-2 md:mx-4 min-h-[45px] px-5 md:min-h-[52px] w-[150px] md:w-[164px] flex items-center justify-center rounded-[6px] border-2 border-black bg-white shadow-[3px_3px_0_0_#000]"
                >
                  <div className="relative w-full h-full flex items-center justify-center">
                    <img 
                      src={partner.logo} 
                      alt={`Partner ${index % partners.length + 1}`} 
                      className="max-h-8 md:max-h-10 w-auto object-contain"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        const span = document.createElement('span');
                        span.className = 'text-black font-semibold text-sm';
                        span.textContent = `Partner ${index % partners.length + 1}`;
                        e.target.parentNode.appendChild(span);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default PresaleSection;
