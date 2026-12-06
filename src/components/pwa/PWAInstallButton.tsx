import React, { useState } from 'react';
import { Download, Smartphone, CheckCircle2, X, WifiOff } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../../utils/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } =
    usePWAInstall();
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="p-4 bg-[#23422E] text-[#FDF8EE] border-2 border-[#E8A44A] flex items-center gap-3 text-xs">
          <CheckCircle2 className="w-5 h-5 text-[#F4C47C] shrink-0" />
          <div>
            <strong className="block font-serif text-sm">
              Installed on Home Screen (Standalone App Mode)
            </strong>
            <span className="text-[#EBE0C9]">
              Anoin’s Reading space is running as an installed Progressive Web
              App on your device.
            </span>
          </div>
        </div>
      );
    }
    return null;
  }

  const handleInstallTap = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowInstallGuide(true);
    }
  };

  return (
    <>
      {variant === 'card' ? (
        <div className="pixel-frame-gold bg-[#2A1A12] text-[#FDF8EE] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 bg-[#23422E] border-2 border-[#E8A44A] flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5 text-[#F4C47C]" />
            </div>
            <div className="space-y-1">
              <span className="font-pixel text-[10px] text-[#F4C47C] uppercase tracking-wider block">
                ANDROID &amp; MOBILE PWA · OFFLINE-READY
              </span>
              <h4 className="font-serif text-lg font-bold text-[#FDF8EE]">
                Install Anoin’s Reading space on Your Android Home Screen
              </h4>
              <p className="text-xs text-[#EBE0C9] leading-relaxed">
                Launch your pixel library directly from your phone’s home screen
                in full-screen standalone mode—with offline access and local
                IndexedDB book &amp; cover storage.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleInstallTap}
            className="pixel-button min-h-[44px] bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-4 py-2.5 text-xs font-bold flex items-center justify-center gap-2 shrink-0"
          >
            <Download className="w-4 h-4 text-[#F4C47C]" />
            <span>
              {isInstallable ? 'Install App Now' : 'Add to Home Screen'}
            </span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleInstallTap}
          className="pixel-button min-h-[38px] bg-[#5E2129] hover:bg-[#7A2E38] text-[#FDF8EE] border-[#E8A44A] px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          title="Install Anoin’s Reading space on your Android or mobile home screen"
        >
          <Smartphone className="w-3.5 h-3.5 text-[#F4C47C]" />
          <span>{isInstallable ? 'Install App' : 'Install PWA'}</span>
        </button>
      )}

      {showInstallGuide && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C110A]/80 backdrop-blur-[2px]"
          onClick={() => setShowInstallGuide(false)}
        >
          <div
            className="pixel-frame-gold bg-[#FDF8EE] text-[#2A1A12] max-w-md w-full p-5 sm:p-6 space-y-4 shadow-[8px_8px_0_#1C110A]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-[#DCCBA8] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-[#23422E] border-2 border-[#1C110A] flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4 text-[#F4C47C]" />
                </div>
                <div>
                  <span className="font-pixel text-[9px] text-[#7A2E38] uppercase block">
                    PROGRESSIVE WEB APP (PWA)
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#2A1A12]">
                    Add to Your Phone Home Screen
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                aria-label="Close installation guide"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[#593A2B] hover:text-[#2A1A12]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-[#3E271C]">
              <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] space-y-1.5">
                <strong className="font-serif text-sm text-[#2A1A12] block">
                  {isAndroid || !isIOS
                    ? 'On Android (Chrome / Samsung Internet):'
                    : 'On Android Chrome:'}
                </strong>
                <ol className="list-decimal list-inside space-y-1 text-xs leading-relaxed">
                  <li>
                    Open this app directly in <strong>Chrome on Android</strong>.
                  </li>
                  <li>
                    Tap the <strong>⋮ (Three-Dot Menu)</strong> in the top-right
                    corner of Chrome.
                  </li>
                  <li>
                    Tap <strong>“Install app”</strong> or{' '}
                    <strong>“Add to Home screen”</strong>.
                  </li>
                </ol>
              </div>

              <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] space-y-1.5">
                <strong className="font-serif text-sm text-[#2A1A12] block">
                  On iPhone / iPad (Safari):
                </strong>
                <ol className="list-decimal list-inside space-y-1 text-xs leading-relaxed">
                  <li>
                    Tap the <strong>Share</strong> icon in the bottom Safari bar.
                  </li>
                  <li>
                    Scroll down and tap <strong>“Add to Home Screen”</strong>.
                  </li>
                </ol>
              </div>
            </div>

            <div className="pt-2 border-t border-[#EBE0C9] flex justify-end">
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                className="pixel-button min-h-[42px] bg-[#23422E] text-[#FDF8EE] px-5 py-2 text-xs font-bold"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-4 left-4 z-50 flex items-center gap-2 pixel-frame bg-[#2A1A12] text-[#FDF8EE] border-[#E8A44A] px-3.5 py-2 text-xs font-semibold shadow-lg">
      <WifiOff className="w-3.5 h-3.5 text-[#F4C47C] shrink-0" />
      <span>Offline Mode — Your local IndexedDB library is active.</span>
    </div>
  );
};
