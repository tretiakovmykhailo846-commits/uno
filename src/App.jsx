import React, { useRef, useEffect } from 'react'
import WalletProvider from './components/WalletProvider'
import BannerSection from './components/BannerSection'
import PresaleSection from './components/PresaleSection'
import FooterSection from './components/FooterSection'
import MovingImage from './components/MovingImage'

function App() {
  const presaleRef = useRef(null);

  // Set document title dynamically from environment variable
  useEffect(() => {
    const tokenName = `$${import.meta.env.VITE_TOKEN_NAME || 'TRENCH'}`;
    document.title = tokenName;
  }, []);

  return (
    <WalletProvider>
      <div className="home bg-gradient-to-b from-[#34AAFF] to-[#A6E0F4] relative z-[3] min-h-screen">
        {/* <div className="relative w-full h-full min-h-screen"> */}
          <BannerSection />
          <PresaleSection ref={presaleRef} />
          <FooterSection />
        {/* </div> */}
        <MovingImage containerRef={presaleRef} />
      </div>
    </WalletProvider>
  )
}

export default App
