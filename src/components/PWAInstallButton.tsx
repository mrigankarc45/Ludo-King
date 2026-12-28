import { Download, Share, Smartphone, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'lobby' | 'menu';
}

export function PWAInstallButton({ variant = 'lobby' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Hide automatically when already launched as an installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'lobby' ? (
        <button
          type="button"
          onClick={handleClick}
          className="flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#6ef27d] to-[#0e9421] border-2 border-[#fff3a6] px-3 py-2 text-xs sm:text-sm font-display font-bold text-white shadow-[0_3px_0_#075912] hover:brightness-105 active:translate-y-0.5 transition cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>Install</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="w-full py-2.5 rounded-xl bg-gradient-to-b from-[#6ef27d] to-[#0e9421] border-2 border-[#fff3a6] font-display font-bold text-sm text-white flex items-center justify-center gap-2 shadow-[0_3px_0_#075912] hover:brightness-105 active:translate-y-0.5 transition cursor-pointer"
        >
          <Smartphone className="w-4 h-4" />
          <span>Install App on Mobile</span>
        </button>
      )}

      {/* Guided installation modal for iOS Safari & browsers without native prompt */}
      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#041430]/80 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="lk-panel-royal animate-lk-pop-in relative w-full max-w-[380px] rounded-3xl p-5 sm:p-6 text-white text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              aria-label="Close install instructions"
              className="absolute right-3.5 top-3.5 w-8 h-8 rounded-full bg-[#09285e] border border-white/25 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-3 pr-8">
              <img
                src="/pwa-192x192.png"
                alt="Ludo King Offline icon"
                className="w-12 h-12 rounded-2xl border-2 border-[#f7c948] shadow shrink-0"
              />
              <div>
                <h3 className="font-display font-bold text-lg text-[#ffe866] leading-tight">
                  Install Ludo King
                </h3>
                <p className="text-xs text-white/75">Plays fullscreen &amp; offline</p>
              </div>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 text-sm text-white/90 bg-[#08214f] border border-[#3a68b8] rounded-2xl p-4 mb-4">
                <p className="flex items-start gap-2">
                  <span className="font-display font-bold text-[#fde047] tabular-nums">1.</span>
                  <span>
                    Open this page in <strong>Safari</strong> and tap the{' '}
                    <Share className="inline w-4 h-4 text-[#60a5fa] -mt-0.5" /> <strong>Share</strong> button.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="font-display font-bold text-[#fde047] tabular-nums">2.</span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="font-display font-bold text-[#fde047] tabular-nums">3.</span>
                  <span>Tap <strong>Add</strong> to launch it like a native app.</span>
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 text-sm text-white/90 bg-[#08214f] border border-[#3a68b8] rounded-2xl p-4 mb-4">
                <p className="flex items-start gap-2">
                  <span className="font-display font-bold text-[#fde047] tabular-nums">1.</span>
                  <span>
                    Open this app URL in <strong>Chrome</strong> or <strong>Edge</strong> on your phone.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="font-display font-bold text-[#fde047] tabular-nums">2.</span>
                  <span>
                    Tap the browser menu (<strong>⋮</strong>) and choose <strong>Install app</strong> or{' '}
                    <strong>Add to Home screen</strong>.
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <span className="font-display font-bold text-[#fde047] tabular-nums">3.</span>
                  <span>Launch straight from your home screen with offline play ready.</span>
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="lk-btn-gold w-full py-2.5 rounded-xl border-2 border-[#fff7c2] font-display font-bold text-sm text-[#4a2600] cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}
