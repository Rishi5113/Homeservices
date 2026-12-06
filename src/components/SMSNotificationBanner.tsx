import React, { useEffect, useState } from "react";
import { 
  MessageSquare, 
  X, 
  Phone, 
  CheckCircle2, 
  Zap, 
  ExternalLink,
  ClipboardList,
  UserCheck
} from "lucide-react";

export interface SMSAlertPayload {
  type: "worker_booking_alert" | "customer_accepted_alert";
  bookingId?: string;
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
  onOpenCustomerBookings?: () => void;
}

export const SMSNotificationBanner: React.FC<SMSNotificationBannerProps> = ({
  payload,
  onClose,
  onOpenWorkerPortal,
  onOpenCustomerBookings,
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (payload) {
      setVisible(true);

      // Play soft notification beep
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        if (payload.type === "customer_accepted_alert") {
          // Cheerful confirmation chime
          osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
          osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.1); // E5
          osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.2); // G5
        } else {
          // Alert beep for new booking
          osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
          osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1); // A5
        }
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.35);
      } catch {
        // AudioContext blocked by browser policy
      }

      // Native browser notification if granted
      if ("Notification" in window && Notification.permission === "granted") {
        try {
          if (payload.type === "customer_accepted_alert") {
            new Notification(`✅ Booking Accepted!`, {
              body: `${payload.workerName} accepted your ${payload.serviceTitle} booking for ${payload.address}.`,
              icon: "/favicon.svg",
            });
          } else {
            new Notification(`⚡ ServicePro Alert: New Booking!`, {
              body: `${payload.customerName} booked ${payload.serviceTitle} at ${payload.address}`,
              icon: "/favicon.svg",
            });
          }
        } catch {}
      }
    } else {
      setVisible(false);
    }
  }, [payload]);

  if (!payload || !visible) return null;

  const isCustomerAlert = payload.type === "customer_accepted_alert";

  // SMS Text format
  const smsWorkerText = `[ServicePro Dispatch Alert] New Booking! Customer: ${payload.customerName} (${payload.customerPhone}) has booked ${payload.serviceTitle} at ${payload.address} on ${payload.date} (${payload.timeSlot}). Service Fee: ₹${payload.totalCost}. Please contact customer to confirm.`;

  const smsCustomerText = `[ServicePro Order Confirmed] Great news ${payload.customerName}! Your booking #${payload.bookingId || "BK-PRO"} for ${payload.serviceTitle} has been ACCEPTED by ${payload.workerName} (${payload.workerPhone}). Address: ${payload.address}. Date: ${payload.date} (${payload.timeSlot}). Direct Worker Helpline: ${payload.workerPhone}.`;

  const rawWorker = payload.workerPhone.replace(/[^0-9]/g, "");
  const waWorkerPhone = rawWorker.length === 10 ? `91${rawWorker}` : rawWorker;
  const rawCustomer = payload.customerPhone.replace(/[^0-9]/g, "");
  const waCustomerPhone = rawCustomer.length === 10 ? `91${rawCustomer}` : rawCustomer;

  const targetWhatsAppUrl = isCustomerAlert
    ? `https://api.whatsapp.com/send?phone=${waWorkerPhone}&text=${encodeURIComponent(`Hello ${payload.workerName}, I received your booking confirmation for ${payload.serviceTitle}. Looking forward to your arrival at ${payload.address}.`)}`
    : `https://api.whatsapp.com/send?phone=${waWorkerPhone}&text=${encodeURIComponent(smsWorkerText)}`;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm sm:max-w-md w-[calc(100vw-2rem)] animate-in fade-in slide-in-from-top-4 duration-300">
      {/* Mobile Push Notification Card */}
      <div className={`text-white rounded-3xl p-5 shadow-2xl border backdrop-blur-xl relative overflow-hidden ${
        isCustomerAlert 
          ? "bg-slate-900 border-emerald-500/50" 
          : "bg-slate-900 border-blue-500/50"
      }`}>
        {/* Accent Glow */}
        <div className={`absolute top-0 left-0 right-0 h-1.5 ${
          isCustomerAlert 
            ? "bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500" 
            : "bg-gradient-to-r from-blue-400 via-indigo-500 to-amber-400"
        }`} />

        {/* Top Notification Bar */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center border shrink-0 ${
              isCustomerAlert
                ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                : "bg-blue-500/20 text-blue-400 border-blue-500/30"
            }`}>
              {isCustomerAlert ? (
                <UserCheck className="w-4 h-4" />
              ) : (
                <MessageSquare className="w-4 h-4" />
              )}
            </div>
            <div>
              <span className={`text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 ${
                isCustomerAlert ? "text-emerald-400" : "text-blue-400"
              }`}>
                <span className={`w-2 h-2 rounded-full animate-ping ${
                  isCustomerAlert ? "bg-emerald-400" : "bg-blue-400"
                }`} />
                {isCustomerAlert ? "SMS to Customer's Mobile" : "SMS to Worker's Mobile"}
              </span>
              <p className="text-[10px] text-slate-300 font-medium">
                {isCustomerAlert ? (
                  <>Delivered to Customer: <strong className="text-white">{payload.customerName}</strong> ({payload.customerPhone})</>
                ) : (
                  <>Dispatched to Worker: <strong className="text-white">{payload.workerName}</strong> ({payload.workerPhone})</>
                )}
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
            <span className="text-emerald-400 font-semibold">✓ SMS Delivered</span>
          </div>

          {isCustomerAlert ? (
            <p className="text-slate-200 leading-relaxed font-sans">
              🎉 <strong>Booking Accepted for {payload.customerName}:</strong><br />
              <strong>Worker:</strong> {payload.workerName} ({payload.workerPhone})<br />
              <strong>Service:</strong> {payload.serviceTitle}<br />
              <strong>Location:</strong> {payload.address}<br />
              <strong>Appointment:</strong> {payload.date} • {payload.timeSlot}<br />
              <span className="text-emerald-400 font-bold">✓ Helper is assigned and will arrive on time.</span>
            </p>
          ) : (
            <p className="text-slate-200 leading-relaxed font-sans">
              🔔 <strong>New Booking Alert for {payload.workerName}:</strong><br />
              <strong>Customer:</strong> {payload.customerName} ({payload.customerPhone})<br />
              <strong>Service:</strong> {payload.serviceTitle}<br />
              <strong>Location:</strong> {payload.address}<br />
              <strong>Slot:</strong> {payload.date} • {payload.timeSlot}<br />
              <strong>Fee:</strong> <span className="text-emerald-400 font-bold">₹{payload.totalCost}</span>
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-col sm:flex-row gap-2">
          {isCustomerAlert ? (
            <>
              <button
                onClick={() => {
                  if (onOpenCustomerBookings) onOpenCustomerBookings();
                  onClose();
                }}
                className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
              >
                <ClipboardList className="w-3.5 h-3.5" /> View My Bookings
              </button>

              <a
                href={targetWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1 border border-emerald-500/30 transition-all"
              >
                <Phone className="w-3.5 h-3.5" /> WhatsApp Worker <ExternalLink className="w-3 h-3" />
              </a>
            </>
          ) : (
            <>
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
                href={targetWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1 border border-emerald-500/30 transition-all"
              >
                <Phone className="w-3.5 h-3.5" /> WhatsApp Customer <ExternalLink className="w-3 h-3" />
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
