// Utility functions for wallet detection and deep linking

/**
 * Detect if the current device is mobile
 */
export const isMobile = () => {
  if (typeof window === 'undefined') return false;
  
  const userAgent = navigator.userAgent || navigator.vendor || window.opera;
  
  // Check for mobile user agents
  const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
  
  // Also check for touch capability and screen size
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isSmallScreen = window.innerWidth <= 768;
  
  return mobileRegex.test(userAgent) || (isTouchDevice && isSmallScreen);
};

/**
 * Detect if the current device is iOS
 */
export const isIOS = () => {
  if (typeof window === 'undefined') return false;
  
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
};

/**
 * Detect if the current device is Android
 */
export const isAndroid = () => {
  if (typeof window === 'undefined') return false;
  
  return /Android/.test(navigator.userAgent);
};

/**
 * Check if Phantom wallet is installed (desktop)
 */
export const isPhantomInstalled = () => {
  if (typeof window === 'undefined') return false;
  
  // Check for Phantom in window.solana or window.phantom
  return !!(
    (window.solana && window.solana.isPhantom) ||
    (window.phantom && window.phantom.solana && window.phantom.solana.isPhantom)
  );
};

/**
 * Check if we're in a mobile browser that can detect Phantom app
 */
export const canDetectPhantomApp = () => {
  return isMobile() && (isIOS() || isAndroid());
};

/**
 * Get the appropriate Phantom installation URL based on device
 */
export const getPhantomInstallUrl = () => {
  if (isIOS()) {
    return 'https://apps.apple.com/app/phantom-solana-wallet/id1598432977';
  } else if (isAndroid()) {
    return 'https://play.google.com/store/apps/details?id=app.phantom';
  } else {
    // Desktop - Chrome Web Store
    return 'https://chrome.google.com/webstore/detail/phantom/bfnaelmomeimhlpmgjnjophhpkkoljpa';
  }
};

/**
 * Get Phantom deep link for mobile app
 */
export const getPhantomDeepLink = (action = 'connect') => {
  const baseUrl = 'https://phantom.app/ul/';
  const currentUrl = encodeURIComponent(window.location.href);
  
  switch (action) {
    case 'connect':
      return `${baseUrl}v1/connect?app_url=${currentUrl}`;
    case 'browse':
      return `${baseUrl}v1/browse?url=${currentUrl}`;
    default:
      return `${baseUrl}v1/connect?app_url=${currentUrl}`;
  }
};

/**
 * Attempt to open Phantom app on mobile, with multiple methods
 */
export const openPhantomApp = (skipAppStore = false) => {
  if (!isMobile()) {
    console.warn('openPhantomApp should only be called on mobile devices');
    return false;
  }

  const deepLink = getPhantomDeepLink('connect');
  const installUrl = getPhantomInstallUrl();
  
  console.log('📱 Attempting to open Phantom app with deep link:', deepLink);
  
  // Method 1: Try direct window.location (most reliable)
  try {
    window.location.href = deepLink;
    console.log('📱 Attempted direct window.location redirect');
    return true;
  } catch (error) {
    console.log('📱 Direct redirect failed, trying iframe method');
  }
  
  // Method 2: Fallback to iframe method
  const iframe = document.createElement('iframe');
  iframe.style.display = 'none';
  iframe.src = deepLink;
  document.body.appendChild(iframe);
  
  // Clean up iframe after a short delay
  setTimeout(() => {
    if (document.body.contains(iframe)) {
      document.body.removeChild(iframe);
    }
  }, 1000);
  
  // Only redirect to app store if explicitly requested
  if (!skipAppStore) {
    setTimeout(() => {
      // Check if we're still focused (app didn't open)
      if (document.hasFocus() && document.visibilityState === 'visible') {
        console.log('📱 App may not be installed, offering app store option');
        const userWantsToInstall = confirm('Phantom app not found. Would you like to install it from the app store?');
        if (userWantsToInstall) {
          window.open(installUrl, '_blank');
        }
      }
    }, 2500);
  }
  
  return true;
};

/**
 * Try to open Phantom app directly without app store fallback
 */
export const openPhantomAppDirectly = () => {
  if (!isMobile()) {
    console.warn('openPhantomAppDirectly should only be called on mobile devices');
    return false;
  }

  // Use the improved openPhantomApp with skipAppStore = true
  return openPhantomApp(true);
};

/**
 * Handle Phantom wallet connection based on device and installation status
 */
export const handlePhantomConnection = (directAppOnly = false) => {
  if (isMobile()) {
    // Mobile: Try to open Phantom app
    if (directAppOnly) {
      return openPhantomAppDirectly();
    } else {
      return openPhantomApp();
    }
  } else {
    // Desktop: Check if extension is installed
    if (isPhantomInstalled()) {
      // Extension is installed, let the wallet adapter handle connection
      return true;
    } else {
      // Extension not installed, redirect to Chrome Web Store
      window.open(getPhantomInstallUrl(), '_blank');
      return false;
    }
  }
};

/**
 * Get user-friendly message based on device and installation status
 */
export const getPhantomStatusMessage = () => {
  if (isMobile()) {
    return {
      notInstalled: 'Phantom app is not installed. You will be redirected to install it.',
      installed: 'Opening Phantom app...',
      connecting: 'Connecting to Phantom app...'
    };
  } else {
    return {
      notInstalled: 'Phantom extension is not installed. You will be redirected to install it.',
      installed: 'Phantom extension detected. Click to connect.',
      connecting: 'Connecting to Phantom extension...'
    };
  }
};
