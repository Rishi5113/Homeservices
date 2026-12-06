import React, { useEffect, useState } from "react";
import { 
  MessageSquare, 
  X, 
  Phone, 
  CheckCircle2, 
  Zap, 
  ExternalLink,
  BellRing
} from "lucide-react";

export interface SMSAlertPayload {
  workerName: string;
  workerPhone: string;
  customerName: string;
  customerPhone: string;
  serviceTitle: string;
  address: string;
  date: string;
  timeSlot: string;
  totalCost: number;
}

interface SMSNotificationBannerProps {
  payload: SMSAlertPayload | null;
  onClose: () => void;
  onOpenWorkerPortal: () => void;
}

export const SMSNotificationBanner: React.FC<SMSNotificationBannerProps> = ({
  payload,
  onClose,
  onOpenWorkerPortal,
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (payload) {
      setVisible(true);

      // Play soft notification beep if audio context is allowed
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1); // A5
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      } catch {
        // AudioContext blocked by browser policy
      }

      // Native browser notification if granted
      if ("Notification" in window && Notification.permission === "granted") {
        try {
          new Notification(`⚡ ServicePro Alert: New Booking!`, {
            body: `${payload.customerName} booked ${payload.serviceTitle} at ${payload.address}`,
            icon: "/favicon.svg",
          });
        } catch {}
      }
    } else {
      setVisible(false);
    }
  }, [payload]);

  if (!payload || !visible) return null;

  const smsText = `[ServicePro Dispatch Alert] New Booking! Customer: ${payload.customerName} (${payload.customerPhone}) has booked ${payload.serviceTitle} at ${payload.address} on ${payload.date} (${payload.timeSlot}). Estimated Payout: $${payload.totalCost}. Please call customer or open portal to accept.`;

  const cleanPhone = payload.workerPhone.replace(/[^0-9]/g, "");
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(smsText)}`;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm sm:max-w-md w-[calc(100vw-2rem)] animate-in fade-in slide-in-from-top-4 duration-300">
      {/* Mobile Push Notification Card */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 shadow-2xl border border-slate-700/80 backdrop-blur-xl relative overflow-hidden">
        {/* Accent Glow */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-blue-500 to-amber-400" />

        {/* Top Notification Bar */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Instant SMS Dispatched
              </span>
              <p className="text-[10px] text-slate-400">
                To Worker: <strong className="text-white">{payload.workerName}</strong> ({payload.workerPhone})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* SMS Message Bubble */}
        <div className="bg-slate-800/90 rounded-2xl p-3.5 border border-slate-700 text-xs space-y-2">
          <div className="flex items-center justify-between text-[10px] text-slate-400 pb-1 border-b border-slate-700/60 font-mono">
            <span>FROM: SERVICEPRO-SMS</span>
            <span>Just now</span>
          </div>

          <p className="text-slate-200 leading-relaxed font-sans">
            🔔 <strong>Booking Alert for {payload.workerName}:</strong><br />
            <strong>Customer:</strong> {payload.customerName} ({payload.customerPhone})<br />
            <strong>Service:</strong> {payload.serviceTitle}<br />
            <strong>Location:</strong> {payload.address}<br />
            <strong>Slot:</strong> {payload.date} • {payload.timeSlot}<br />
            <strong>Fee:</strong> <span className="text-emerald-400 font-bold">${payload.totalCost}</span>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => {
              onOpenWorkerPortal();
              onClose();
            }}
            className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20 transition-all"
          >
            <Zap className="w-3.5 h-3.5" /> Open Worker Portal
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1 border border-emerald-500/30 transition-all"
          >
            <Phone className="w-3.5 h-3.5" /> WhatsApp / SMS <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};

