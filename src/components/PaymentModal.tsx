import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import { 
  X, 
  CheckCircle2, 
  QrCode, 
  CreditCard, 
  Banknote, 
  ShieldCheck, 
  Copy, 
  Check, 
  ArrowRight, 
  Printer, 
  Clock, 
  Smartphone,
  ExternalLink,
  Sparkles,
  AlertCircle
} from "lucide-react";

export interface PaymentDetails {
  bookingId: string;
  serviceTitle: string;
  workerName: string;
  workerPhone: string;
  workerAvatar: string;
  workerUpiId?: string;
  workerQrImage?: string;
  amount: number; // base rate
}

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  details: PaymentDetails;
  onPaymentSuccess: (info: {
    status: "Paid" | "Pay After Service";
    method: "UPI QR" | "Pay After Service" | "Card" | "UPI App";
    transactionId: string;
    amount: number;
    workerUpiId: string;
  }) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  details,
  onPaymentSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<"qr" | "cod" | "card">("qr");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isPaidSuccess, setIsPaidSuccess] = useState<boolean>(false);
  const [completedInfo, setCompletedInfo] = useState<{
    txnId: string;
    time: string;
    method: string;
    status: "Paid" | "Pay After Service";
  } | null>(null);

  // Card form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Calculate local INR value: native Indian Rupee amount
  const inrAmount = Math.max(199, Math.round(details.amount));
  
  // Clean worker's UPI ID: if none provided or only phone number, format with @ybl (PhonePe)
  const cleanPhone = details.workerPhone ? details.workerPhone.replace(/[^0-9]/g, "") : "9951650499";
  let workerUpi = (details.workerUpiId || "").trim();
  if (!workerUpi) {
    workerUpi = `${cleanPhone}@ybl`;
  } else if (workerUpi.endsWith("@upi")) {
    workerUpi = workerUpi.replace(/@upi$/i, "@ybl");
  } else if (!workerUpi.includes("@")) {
    workerUpi = `${workerUpi}@ybl`;
  }

  // QR Mode: "fixed" includes &am=..., "flexi" excludes &am= so bank apps never block on P2P limits
  const [qrMode, setQrMode] = useState<"fixed" | "flexi">("fixed");

  // Alphanumeric clean name for NPCI compliance
  const cleanWorkerName = (details.workerName || "Service Partner").replace(/[^a-zA-Z0-9 ]/g, "").trim();

  // NPCI UPI Specification:
  // - `pa` MUST NOT percent-encode the '@' delimiter (e.g. 9951650499@ybl NOT 9951650499%40ybl)
  // - `am` should format with two decimals
  // - `mode=02` standard secure UPI QR code
  const upiUri = qrMode === "fixed"
    ? `upi://pay?pa=${workerUpi}&pn=${encodeURIComponent(cleanWorkerName)}&am=${inrAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent("HomeServices")}&mode=02`
    : `upi://pay?pa=${workerUpi}&pn=${encodeURIComponent(cleanWorkerName)}&cu=INR&tn=${encodeURIComponent("HomeServices")}&mode=02`;

  const phonepeUri = `phonepe://pay?pa=${workerUpi}&pn=${encodeURIComponent(cleanWorkerName)}&am=${inrAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent("HomeServices")}`;
  const gpayUri = `tez://upi/pay?pa=${workerUpi}&pn=${encodeURIComponent(cleanWorkerName)}&am=${inrAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent("HomeServices")}`;
  const paytmUri = `paytmmp://pay?pa=${workerUpi}&pn=${encodeURIComponent(cleanWorkerName)}&am=${inrAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent("HomeServices")}`;

  // Generate dynamic QR Code using qrcode npm package
  useEffect(() => {
    if (isOpen && !details.workerQrImage) {
      QRCode.toDataURL(upiUri, {
        width: 280,
        margin: 2,
        color: {
          dark: "#0f172a", // slate-900
          light: "#ffffff",
        },
        errorCorrectionLevel: "M",
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error("Error generating UPI QR:", err));
      
      // Reset state
      setIsPaidSuccess(false);
      setCompletedInfo(null);
      setIsProcessing(false);
    }
  }, [isOpen, upiUri, cleanWorkerName, workerUpi, details.workerQrImage, qrMode]);

  if (!isOpen) return null;

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(workerUpi);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleConfirmUpiPaid = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const txn = "UPI-" + Math.floor(100000000 + Math.random() * 900000000);
      const info = {
        txnId: txn,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        method: "UPI QR Code",
        status: "Paid" as const,
      };
      setCompletedInfo(info);
      setIsProcessing(false);
      setIsPaidSuccess(true);
      onPaymentSuccess({
        status: "Paid",
        method: "UPI QR",
        transactionId: txn,
        amount: inrAmount,
        workerUpiId: workerUpi,
      });
    }, 900);
  };

  const handleConfirmPayAfterService = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const txn = "COD-" + Math.floor(100000 + Math.random() * 900000);
      const info = {
        txnId: txn,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        method: "Pay After Service (Cash)",
        status: "Pay After Service" as const,
      };
      setCompletedInfo(info);
      setIsProcessing(false);
      setIsPaidSuccess(true);
      onPaymentSuccess({
        status: "Pay After Service",
        method: "Pay After Service",
        transactionId: txn,
        amount: inrAmount,
        workerUpiId: workerUpi,
      });
    }, 700);
  };

  const handleCardPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      const txn = "CARD-" + Math.floor(100000000 + Math.random() * 900000000);
      const info = {
        txnId: txn,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        method: "Credit / Debit Card",
        status: "Paid" as const,
      };
      setCompletedInfo(info);
      setIsProcessing(false);
      setIsPaidSuccess(true);
      onPaymentSuccess({
        status: "Paid",
        method: "Card",
        transactionId: txn,
        amount: inrAmount,
        workerUpiId: workerUpi,
      });
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white font-bold">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight leading-tight">
                Worker Payment Integration
              </h3>
              <p className="text-[11px] text-blue-100 font-medium">
                Direct UPI Transfer & Pay After Service
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {!isPaidSuccess ? (
            <>
              {/* Assigned Worker Info & Amount Summary Card */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-100 border border-blue-200 flex items-center justify-center text-2xl shrink-0 shadow-xs">
                    {details.workerAvatar || "👨‍🔧"}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-sm text-slate-900">
                        {details.workerName}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-extrabold flex items-center gap-0.5">
                        <ShieldCheck className="w-2.5 h-2.5" /> Verified
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium">
                      {details.serviceTitle}
                    </p>
                    <p className="text-[11px] text-blue-700 font-mono mt-0.5 font-semibold">
                      UPI: {workerUpi}
                    </p>
                  </div>
                </div>

                {/* Amount */}
                <div className="text-right shrink-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Amount to Pay
                  </span>
                  <div className="text-xl sm:text-2xl font-black text-blue-600">
                    ₹{inrAmount}
                  </div>
                </div>
              </div>

              {/* Payment Methods Tabs */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs font-bold text-slate-600">
                <button
                  type="button"
                  onClick={() => setActiveTab("qr")}
                  className={`py-2 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                    activeTab === "qr"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "hover:text-slate-900"
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Worker QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("cod")}
                  className={`py-2 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                    activeTab === "cod"
                      ? "bg-white text-emerald-600 shadow-sm"
                      : "hover:text-slate-900"
                  }`}
                >
                  <Banknote className="w-3.5 h-3.5" />
                  <span>Pay Later</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("card")}
                  className={`py-2 px-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                    activeTab === "card"
                      ? "bg-white text-indigo-600 shadow-sm"
                      : "hover:text-slate-900"
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Cards</span>
                </button>
              </div>

              {/* TAB 1: WORKER UPI QR CODE */}
              {activeTab === "qr" && (
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-b from-blue-50/50 to-indigo-50/30 rounded-2xl border border-blue-100 flex flex-col items-center text-center">
                    <span className="text-[11px] font-extrabold text-blue-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      Scan with Any UPI App (PhonePe, GPay, Paytm)
                    </span>

                    {/* QR Code Mode Switcher */}
                    {!details.workerQrImage && (
                      <div className="flex items-center gap-1 p-1 bg-white border border-blue-200 rounded-xl mb-3 shadow-2xs">
                        <button
                          type="button"
                          onClick={() => setQrMode("fixed")}
                          className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${
                            qrMode === "fixed"
                              ? "bg-blue-600 text-white shadow-xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          Auto Amount (₹{inrAmount})
                        </button>
                        <button
                          type="button"
                          onClick={() => setQrMode("flexi")}
                          className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${
                            qrMode === "flexi"
                              ? "bg-blue-600 text-white shadow-xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                          title="Use if PhonePe or Google Pay blocks preset amounts"
                        >
                          Universal Scan (Any Bank)
                        </button>
                      </div>
                    )}

                    {/* QR Code Canvas / Image */}
                    <div className="p-3 bg-white rounded-2xl border-2 border-slate-900/10 shadow-md">
                      {details.workerQrImage ? (
                        <div className="flex flex-col items-center">
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 mb-2 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Official Verified PhonePe / GPay QR
                          </span>
                          <img
                            src={details.workerQrImage}
                            alt="Worker Official QR Code"
                            className="w-52 h-52 sm:w-60 sm:h-60 object-contain rounded-xl border border-slate-200"
                          />
                        </div>
                      ) : qrDataUrl ? (
                        <div className="flex flex-col items-center">
                          <img
                            src={qrDataUrl}
                            alt="Worker UPI QR Code"
                            className="w-48 h-48 sm:w-52 sm:h-52 object-contain rounded-lg"
                          />
                          <span className="text-[10px] font-semibold text-slate-500 mt-1">
                            {qrMode === "fixed" ? `Amount locked to ₹${inrAmount}` : `Universal Scan (Enter ₹${inrAmount})`}
                          </span>
                        </div>
                      ) : (
                        <div className="w-48 h-48 flex items-center justify-center bg-slate-50 text-xs text-slate-400">
                          Generating QR...
                        </div>
                      )}
                    </div>

                    {/* Worker UPI ID Pill with Copy */}
                    <div className="mt-3 flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 rounded-full shadow-xs">
                      <span className="text-xs font-mono font-bold text-slate-800">
                        {workerUpi}
                      </span>
                      <button
                        onClick={handleCopyUpi}
                        className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 shadow-2xs"
                        title="Copy UPI ID"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-600 text-[10px]">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span className="text-[10px]">Copy UPI</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* 1-Tap UPI App Launchers */}
                    <div className="w-full grid grid-cols-3 gap-2 mt-3">
                      <a
                        href={phonepeUri}
                        className="py-2 px-1 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-[11px] text-center shadow-xs transition-all truncate"
                      >
                        PhonePe
                      </a>
                      <a
                        href={gpayUri}
                        className="py-2 px-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] text-center shadow-xs transition-all truncate"
                      >
                        Google Pay
                      </a>
                      <a
                        href={paytmUri}
                        className="py-2 px-1 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px] text-center shadow-xs transition-all truncate"
                      >
                        Paytm
                      </a>
                    </div>

                    {/* Direct Generic UPI App launch */}
                    <div className="w-full mt-2">
                      <a
                        href={upiUri}
                        className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        Open in Any UPI App (Direct Transfer)
                      </a>
                    </div>

                    {/* Scanner Troubleshooting Box */}
                    <div className="w-full mt-3 p-3.5 bg-amber-50/90 border border-amber-200 rounded-xl text-left text-[11px] text-amber-950 space-y-1.5">
                      <div className="font-bold flex items-center gap-1.5 text-amber-900">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>PhonePe or GPay showing "Unable to scan QR" or "Technical issue"?</span>
                      </div>
                      <p className="text-slate-700 text-[11px] leading-relaxed">
                        • <strong>Option A (1-Tap):</strong> Click <strong className="text-blue-700">Copy UPI</strong> above, open PhonePe/GPay, tap <em>"To UPI ID"</em>, paste <code className="bg-white px-1 py-0.5 rounded border border-amber-200 font-bold">{workerUpi}</code>, and send ₹{inrAmount}.
                      </p>
                      <p className="text-slate-700 text-[11px] leading-relaxed">
                        • <strong>Option B:</strong> Click the <strong className="text-blue-700">"Universal Scan"</strong> button above if your bank app restricts pre-set amounts.
                      </p>
                      <p className="text-slate-700 text-[11px] leading-relaxed">
                        • <strong>Option C:</strong> Switch to the <strong>Pay Later</strong> tab to pay cash directly to {details.workerName} upon service completion!
                      </p>
                    </div>
                  </div>

                  {/* Payment Confirmation Action */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={handleConfirmUpiPaid}
                      className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <>
                          <Clock className="w-4 h-4 animate-spin" /> Verifying Payment...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> I Have Completed UPI Payment
                        </>
                      )}
                    </button>
                    <p className="text-center text-[11px] text-slate-500 font-medium">
                      Funds go directly to <strong>{details.workerName}</strong>'s bank account.
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 2: PAY AFTER SERVICE (COD) */}
              {activeTab === "cod" && (
                <div className="space-y-4 py-2">
                  <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2.5 text-emerald-900 font-bold text-sm">
                      <Banknote className="w-5 h-5 text-emerald-600 shrink-0" />
                      Pay After Service (Cash on Delivery)
                    </div>
                    <p className="text-xs text-emerald-800 leading-relaxed">
                      Zero advance payment required! You only pay <strong>₹{inrAmount}</strong> directly to <strong>{details.workerName}</strong> in cash or via their personal QR code once the service is finished to your complete satisfaction.
                    </p>
                    <ul className="text-[11px] text-emerald-700 space-y-1 list-disc list-inside font-medium pt-1">
                      <li>Inspect the work before releasing payment</li>
                      <li>Pay directly to {details.workerName}</li>
                      <li>Service guarantee & instant digital receipt included</li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={handleConfirmPayAfterService}
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <Clock className="w-4 h-4 animate-spin" /> Confirming...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Confirm Pay After Service (₹{inrAmount})
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* TAB 3: DEBIT / CREDIT CARDS */}
              {activeTab === "card" && (
                <form onSubmit={handleCardPayment} className="space-y-3 py-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Card Number
                    </label>
                    <div className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 focus-within:border-blue-600 transition-all">
                      <CreditCard className="w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        maxLength={19}
                        placeholder="4532 •••• •••• 8821"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full text-xs font-mono outline-none bg-transparent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={5}
                        placeholder="MM / YY"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-blue-600"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        CVV / CVC
                      </label>
                      <input
                        type="password"
                        required
                        maxLength={4}
                        placeholder="•••"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-mono outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <Clock className="w-4 h-4 animate-spin" /> Authorizing ₹{inrAmount}...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" /> Pay ₹{inrAmount} via Card
                      </>
                    )}
                  </button>
                  <p className="text-center text-[10px] text-slate-400">
                    256-Bit SSL Encrypted End-to-End Simulation
                  </p>
                </form>
              )}
            </>
          ) : (
            /* PAYMENT SUCCESS DIGITAL RECEIPT */
            <div className="py-3 text-center space-y-4 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-3xl shadow-md shadow-emerald-500/20">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-emerald-100 text-emerald-800">
                  {completedInfo?.status === "Paid" ? "Payment Successful" : "Order Confirmed (Pay Later)"}
                </span>
                <h4 className="text-2xl font-black text-slate-900 mt-2">
                  ₹{inrAmount}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {completedInfo?.status === "Paid"
                    ? `Paid directly to ${details.workerName}`
                    : `Payable to ${details.workerName} upon service completion`}
                </p>
              </div>

              {/* Receipt Box */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-2">
                <div className="flex justify-between py-1 border-b border-slate-200/80">
                  <span className="text-slate-500">Transaction ID</span>
                  <span className="font-mono font-bold text-slate-900">{completedInfo?.txnId}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/80">
                  <span className="text-slate-500">Service</span>
                  <span className="font-bold text-slate-800">{details.serviceTitle}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/80">
                  <span className="text-slate-500">Worker Beneficiary</span>
                  <span className="font-bold text-slate-800">{details.workerName}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/80">
                  <span className="text-slate-500">Worker UPI ID</span>
                  <span className="font-mono text-blue-600 font-semibold">{workerUpi}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/80">
                  <span className="text-slate-500">Payment Method</span>
                  <span className="font-semibold text-slate-800">{completedInfo?.method}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Time</span>
                  <span className="font-medium text-slate-700">{completedInfo?.time}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Receipt
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20"
                >
                  <Check className="w-3.5 h-3.5" /> Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

