import React, { useState, useEffect } from "react";
import { 
  Download, 
  Smartphone, 
  X, 
  CheckCircle2, 
  Share, 
  PlusSquare, 
  Sparkles,
  ArrowRight
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: Array<string>;
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export const InstallAppBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [dismissed, setDismissed] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isAndroid, setIsAndroid] = useState<boolean>(false);

  useEffect(() => {
    // Check if already running as standalone app
    const isStandaloneMode = 
      window.matchMedia("(display-mode: standalone)").matches || 
      (window.navigator as any).standalone === true;
    
    setIsStandalone(isStandaloneMode);

    // Detect OS
    const ua = navigator.userAgent;
    const iosDevice = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
    const androidDevice = /Android/.test(ua);
    setIsIOS(iosDevice);
    setIsAndroid(androidDevice);

    // Capture install prompt event (Android Chrome, Edge, Samsung Internet)
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    // Listen for successful install
    window.addEventListener("appinstalled", () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
      setShowModal(false);
    });

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setDeferredPrompt(null);
        setShowModal(false);
      }
    } else {
      setShowModal(true);
    }
  };

  // Do not render banner if already installed as standalone app or dismissed
  if (isStandalone) return null;

  return (
    <>
      {/* Floating or Top Install Pill - visible on mobile & desktop */}
      {!dismissed && (
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white px-3 py-2 text-xs font-semibold shadow-md flex items-center justify-between gap-2 border-b border-blue-500/30">
          <div className="flex items-center gap-2 truncate">
            <div className="w-6 h-6 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
              <Smartphone className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="truncate">
              <strong className="font-bold">Use as Mobile App:</strong> Add ServicePro to your home screen!
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href="/ServicePro.apk"
              download="ServicePro.apk"
              className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-[11px] rounded-lg shadow-sm transition-all flex items-center gap-1"
            >
              <Download className="w-3 h-3" />
              <span>Download APK</span>
            </a>
            <button
              onClick={handleInstallClick}
              className="px-2.5 py-1 bg-white text-blue-700 hover:bg-blue-50 font-extrabold text-[11px] rounded-lg shadow-sm transition-all flex items-center gap-1"
            >
              <span>Install App</span>
            </button>
            <button
              onClick={() => setDismissed(true)}
              className="p-1 hover:bg-white/10 rounded-md text-white/80 hover:text-white"
              title="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Guide Modal (Shows when 1-tap browser prompt isn't directly available or iOS) */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">
                    Install ServicePro Mobile App
                  </h3>
                  <p className="text-xs text-slate-500">
                    Full screen app with instant alerts on your phone
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Direct Android APK download option */}
            <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-black text-emerald-900 block">
                    📦 Direct Android APK File
                  </span>
                  <span className="text-[11px] text-emerald-700">
                    Standalone installer package (4.3 MB)
                  </span>
                </div>
                <a
                  href="/ServicePro.apk"
                  download="ServicePro.apk"
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1.5 shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download APK</span>
                </a>
              </div>
              <p className="text-[10.5px] text-emerald-800">
                Tap <strong>Download APK</strong>, then open the downloaded file on your phone and tap <strong>Install</strong>.
              </p>
            </div>

            {/* Direct Install Button if prompt ready */}
            {deferredPrompt ? (
              <div className="space-y-3 p-4 bg-blue-50 rounded-2xl border border-blue-100 text-center">
                <p className="text-xs text-blue-900 font-semibold">
                  Tap below to add ServicePro directly to your mobile home screen.
                </p>
                <button
                  onClick={handleInstallClick}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" /> Install Now
                </button>
              </div>
            ) : isIOS ? (
              /* iOS Safari instructions */
              <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">
                  How to install on iPhone / iPad (Safari):
                </span>
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                    1
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Tap the <strong>Share</strong> button <Share className="inline w-3.5 h-3.5 text-blue-600 mx-0.5" /> at the bottom of your Safari screen.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                    2
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Scroll down and tap <strong>"Add to Home Screen"</strong> <PlusSquare className="inline w-3.5 h-3.5 text-blue-600 mx-0.5" />.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0">
                    ✓
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Tap <strong>Add</strong> at top right. ServicePro will appear on your home screen with its official icon!
                  </p>
                </div>
              </div>
            ) : (
              /* Android Chrome instructions */
              <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">
                  How to install on Android (Chrome):
                </span>
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                    1
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Tap the <strong>three dots (⋮)</strong> at the top right of your Chrome browser.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                    2
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0">
                    ✓
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Confirm <strong>Install</strong>. It launches full-screen without any browser address bar!
                  </p>
                </div>
              </div>
            )}

            {/* App Features List */}
            <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-600 pt-1">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Zero Storage / Light</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>No Play Store required</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Full-screen app view</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Instant WhatsApp alerts</span>
              </div>
            </div>

            <button
              onClick={() => setShowModal(false)}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

