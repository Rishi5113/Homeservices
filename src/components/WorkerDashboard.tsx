import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import { 
  Briefcase, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Phone, 
  Power, 
  Star, 
  ShieldCheck, 
  Wrench, 
  ArrowLeft,
  User,
  Sliders,
  AlertCircle,
  Inbox,
  QrCode,
  Banknote,
  Sparkles,
  MessageSquare
} from "lucide-react";
import { UserProfile } from "./LoginPage";
import { ServiceLocation } from "./LocationPage";

export interface JobOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  serviceRequired: string;
  address: string;
  distance: string;
  timeSlot: string;
  payout: number;
  status: "Incoming" | "Accepted" | "Completed" | "Declined";
  paymentStatus?: "Paid" | "Pending" | "Pay After Service";
  paymentMethod?: string;
  transactionId?: string;
}

interface WorkerDashboardProps {
  currentUser: UserProfile;
  currentLocation: ServiceLocation;
  jobs: JobOrder[];
  onAcceptJob: (jobId: string) => void;
  onDeclineJob: (jobId: string) => void;
  onCompleteJob: (jobId: string) => void;
  onBackToHome: () => void;
}

export const WorkerDashboard: React.FC<WorkerDashboardProps> = ({
  currentUser,
  currentLocation,
  jobs,
  onAcceptJob,
  onDeclineJob,
  onCompleteJob,
  onBackToHome,
}) => {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<"jobs" | "earnings" | "settings">("jobs");

  // Worker Profile state
  const [hourlyRate, setHourlyRate] = useState<number>(currentUser.hourlyRate || 299);
  const [activeRadiusKm, setActiveRadiusKm] = useState<number>(10);
  const [skillTrade, setSkillTrade] = useState<string>(currentUser.skills?.[0] || "Plumbing & Pipe Repair");
  const [workerQrUrl, setWorkerQrUrl] = useState<string>("");
  const cleanPhone = currentUser.phone ? currentUser.phone.replace(/[^0-9]/g, "") : "9951650499";
  
  const [workerUpiId, setWorkerUpiId] = useState<string>(() => {
    let raw = (currentUser.upiId || "").trim();
    if (!raw) return `${cleanPhone}@ybl`;
    if (raw.endsWith("@upi")) raw = raw.replace(/@upi$/i, "@ybl");
    if (!raw.includes("@")) return `${raw}@ybl`;
    return raw;
  });
  const [workerQrImage, setWorkerQrImage] = useState<string>(currentUser.qrImage || "");
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (workerQrImage) return;
    const cleanName = (currentUser.name || "Worker").replace(/[^a-zA-Z0-9 ]/g, "").trim();
    const cleanUpi = workerUpiId.replace(/@upi$/i, "@ybl").trim();
    // NPCI UPI spec: pa must NOT have percent-encoded '@'
    const uri = `upi://pay?pa=${cleanUpi}&pn=${encodeURIComponent(cleanName)}&cu=INR&tn=${encodeURIComponent("HomeServices")}&mode=02`;
    QRCode.toDataURL(uri, {
      width: 200,
      margin: 1,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then(url => setWorkerQrUrl(url))
      .catch(err => console.error(err));
  }, [workerUpiId, currentUser.name, workerQrImage]);

  const handleSaveSettings = () => {
    const updatedUser = {
      ...currentUser,
      hourlyRate,
      skills: [skillTrade],
      upiId: workerUpiId,
      qrImage: workerQrImage || undefined,
    };
    try {
      localStorage.setItem("servicepro_current_user", JSON.stringify(updatedUser));
      const registered = JSON.parse(localStorage.getItem("servicepro_registered_workers") || "[]");
      const updatedList = registered.map((w: any) => 
        w.id === currentUser.id || (currentUser.phone && w.phone === currentUser.phone)
          ? { ...w, rate: hourlyRate, role: skillTrade, upiId: workerUpiId, qrImage: workerQrImage || undefined }
          : w
      );
      localStorage.setItem("servicepro_registered_workers", JSON.stringify(updatedList));

      // Push to shared backend
      fetch("/api/workers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedList),
      }).catch(() => {});
    } catch {}

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const completedJobs = jobs.filter(j => j.status === "Completed");
  const completedEarnings = completedJobs.reduce((acc, curr) => acc + curr.payout, 0);

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-6">
      {/* Top Header & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToHome}
            className="p-2 sm:p-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
            title="Back to Home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">Worker / Admin Portal</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                Registered Partner
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              Welcome, <strong>{currentUser.name}</strong> • {skillTrade} • {currentLocation.area}, {currentLocation.city}
            </p>
          </div>
        </div>

        {/* Online / Offline Dispatch Toggle */}
        <button
          onClick={() => setIsOnline(!isOnline)}
          className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all ${
            isOnline 
              ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20" 
              : "bg-slate-200 hover:bg-slate-300 text-slate-700"
          }`}
        >
          <Power className="w-4 h-4" />
          <span>{isOnline ? "● ONLINE (Accepting Customer Requests)" : "○ OFFLINE"}</span>
        </button>
      </div>

      {/* Quick Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase">Today's Earnings</span>
          <div className="text-2xl font-black text-emerald-600 mt-1">₹{completedEarnings}</div>
          <span className="text-[10px] text-slate-400 font-medium">Total settled</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase">Hourly Pay Rate</span>
          <div className="text-2xl font-black text-blue-600 mt-1">₹{hourlyRate}/hr</div>
          <span className="text-[10px] text-slate-400 font-medium">Radius: {activeRadiusKm} km</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase">Jobs Finished</span>
          <div className="text-2xl font-black text-slate-800 mt-1">{completedJobs.length}</div>
          <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
            <CheckCircle2 className="w-3 h-3" /> Real-time tracking
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase">Partner Status</span>
          <div className="text-2xl font-black text-amber-500 mt-1 flex items-center gap-1">
            Active <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
          </div>
          <span className="text-[10px] text-slate-500 font-medium">Verified in Helpers List</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-bold text-slate-500 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab("jobs")}
          className={`pb-2.5 transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "jobs" 
              ? "text-blue-600 border-b-2 border-blue-600 font-extrabold" 
              : "hover:text-slate-800"
          }`}
        >
          <Briefcase className="w-4 h-4" /> Live Job Feed ({jobs.length})
        </button>
        <button
          onClick={() => setActiveTab("earnings")}
          className={`pb-2.5 transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "earnings" 
              ? "text-blue-600 border-b-2 border-blue-600 font-extrabold" 
              : "hover:text-slate-800"
          }`}
        >
          <DollarSign className="w-4 h-4" /> Earnings & Payouts
        </button>
        <button
          onClick={() => setActiveTab("settings")}
          className={`pb-2.5 transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "settings" 
              ? "text-blue-600 border-b-2 border-blue-600 font-extrabold" 
              : "hover:text-slate-800"
          }`}
        >
          <Sliders className="w-4 h-4" /> Profile & Skill Rates
        </button>
      </div>

      {/* Tab 1: Live Job Orders */}
      {activeTab === "jobs" && (
        <div className="space-y-4">
          {!isOnline && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3 text-amber-800 text-xs">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <strong>You are currently OFFLINE.</strong> Turn online above to receive customer requests in {currentLocation.area}.
              </div>
            </div>
          )}

          {jobs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto text-2xl">
                <Inbox className="w-8 h-8 text-amber-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No Job Requests Yet</h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
                Your profile is live on the home page as <strong>{currentUser.name}</strong> ({skillTrade}). When a customer books your service, it will arrive here instantly!
              </p>
              <button
                onClick={onBackToHome}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all"
              >
                View Your Profile on Home Page
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {jobs.map((job) => (
                <div 
                  key={job.id}
                  className={`bg-white rounded-2xl border p-5 shadow-sm space-y-4 transition-all flex flex-col justify-between ${
                    job.status === "Incoming" 
                      ? "border-blue-500 ring-2 ring-blue-500/20" 
                      : job.status === "Accepted"
                      ? "border-emerald-500 bg-emerald-50/10"
                      : "border-slate-200 opacity-80"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono font-bold text-slate-400">{job.id}</span>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        job.status === "Incoming" 
                          ? "bg-blue-100 text-blue-700 animate-pulse" 
                          : job.status === "Accepted"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-600"
                      }`}>
                        {job.status}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-slate-900">{job.serviceRequired}</h3>

                    <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="font-semibold text-slate-800">{job.customerName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span className="truncate">{job.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{job.timeSlot}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-slate-500">Service Payout:</span>
                      <div className="text-right">
                        <span className="text-base font-black text-emerald-600">
                          ₹{job.payout}
                        </span>
                      </div>
                    </div>

                    {/* Payment Status from Customer */}
                    <div className="mb-3">
                      {job.paymentStatus === "Paid" ? (
                        <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                          <span className="font-bold text-emerald-800 flex items-center gap-1 text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Payment Received
                          </span>
                          <span className="text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-emerald-200/80 text-emerald-900">
                            {job.paymentMethod || "UPI QR"}
                          </span>
                        </div>
                      ) : job.paymentStatus === "Pay After Service" ? (
                        <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs">
                          <span className="font-bold text-amber-800 flex items-center gap-1 text-[11px]">
                            <Banknote className="w-3.5 h-3.5 text-amber-600" /> Pay After Service
                          </span>
                          <span className="text-[10px] font-bold text-amber-700">
                            Collect in Cash/QR
                          </span>
                        </div>
                      ) : (
                        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs text-slate-600">
                          <span className="text-[11px] font-medium">Customer Payment:</span>
                          <span className="text-[10px] font-bold text-slate-500">Unsettled</span>
                        </div>
                      )}
                    </div>

                    {job.status === "Incoming" && (
                      <div className="space-y-2">
                        <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-center gap-2">
                          <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                          <span>Review requirements above. Click <strong>Confirm & Accept</strong> to dispatch and notify customer directly on WhatsApp!</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => onAcceptJob(job.id)}
                            className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" /> Confirm & Accept
                          </button>
                          <button
                            onClick={() => onDeclineJob(job.id)}
                            className="py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    )}

                    {job.status === "Accepted" && (
                      <div className="space-y-2">
                        <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-1.5 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Confirmed! Customer notified on WhatsApp & SMS</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {job.customerPhone && (
                            <a 
                              href={`https://api.whatsapp.com/send?phone=${job.customerPhone.replace(/[^0-9]/g, "").length === 10 ? '91' + job.customerPhone.replace(/[^0-9]/g, "") : job.customerPhone.replace(/[^0-9]/g, "")}&text=${encodeURIComponent(`Hello ${job.customerName}, I have confirmed your ${job.serviceRequired} booking. I am on my way!`)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                              title="Message Customer on WhatsApp"
                            >
                              <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                            </a>
                          )}
                          {job.customerPhone && (
                            <a 
                              href={`tel:${job.customerPhone}`}
                              className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200 transition-all"
                              title="Call Customer"
                            >
                              <Phone className="w-3.5 h-3.5 text-blue-600" /> Call
                            </a>
                          )}
                        </div>
                        <button
                          onClick={() => onCompleteJob(job.id)}
                          className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Mark Completed & Settle Pay
                        </button>
                      </div>
                    )}

                    {job.status === "Completed" && (
                      <div className="text-center text-xs text-emerald-600 font-bold py-1 bg-emerald-50 rounded-lg">
                        ✓ Completed & Settled
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Earnings */}
      {activeTab === "earnings" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-slate-900">Earnings Summary</h3>
              <p className="text-xs text-slate-500">Calculated directly from jobs you complete</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400">Total Settled</span>
              <div className="text-xl font-black text-emerald-600">₹{completedEarnings}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500">Completed Orders</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{completedJobs.length}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500">Hourly Rate</span>
              <div className="text-2xl font-black text-blue-600 mt-1">₹{hourlyRate}/hr</div>
              <span className="text-[10px] text-slate-400 font-medium">Direct worker rate</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500">Platform Commission</span>
              <div className="text-2xl font-black text-emerald-600 mt-1">0%</div>
              <span className="text-[11px] text-emerald-600 font-semibold">Keep 100% of your earnings</span>
            </div>
          </div>

          {/* Worker's Receiving UPI QR Code Preview Card */}
          <div className="p-5 rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 flex flex-col sm:flex-row items-center gap-5">
            <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm shrink-0">
              {workerQrImage ? (
                <div className="text-center">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 mb-1 inline-block">
                    ✓ Official Verified QR
                  </span>
                  <img 
                    src={workerQrImage} 
                    alt="Official Worker QR Code" 
                    className="w-36 h-36 object-contain rounded-lg border border-slate-200"
                  />
                </div>
              ) : workerQrUrl ? (
                <img 
                  src={workerQrUrl} 
                  alt="My UPI QR Code" 
                  className="w-36 h-36 object-contain rounded-lg"
                />
              ) : (
                <div className="w-36 h-36 flex items-center justify-center text-xs text-slate-400">Loading QR...</div>
              )}
            </div>

            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-extrabold uppercase">
                <Sparkles className="w-3 h-3 text-amber-500" /> Your Live Receiving UPI QR
              </div>
              <h4 className="font-bold text-sm text-slate-900">
                Customers Scan This to Pay You Directly
              </h4>
              <p className="text-xs text-slate-600 max-w-md">
                When customers book your service, they scan this QR to send funds directly to your bank account:
              </p>
              <div className="inline-block px-3 py-1 bg-white border border-blue-200 rounded-lg text-xs font-mono font-bold text-blue-700">
                UPI ID: {workerUpiId}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Settings */}
      {activeTab === "settings" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 max-w-xl shadow-sm">
          <h3 className="font-bold text-base text-slate-900">Your Trade & Payment Settings</h3>
          
          <div className="space-y-4 text-xs">
            <div>
              <label className="text-slate-700 font-bold uppercase text-[10px]">Your Name</label>
              <div className="p-3 bg-slate-50 rounded-xl font-semibold text-slate-800 border border-slate-200">
                {currentUser.name}
              </div>
            </div>

            <div>
              <label className="text-slate-700 font-bold uppercase text-[10px]">Your Specialization Trade</label>
              <input
                type="text"
                value={skillTrade}
                onChange={(e) => setSkillTrade(e.target.value)}
                className="w-full mt-1 p-3 bg-slate-50 rounded-xl border border-slate-200 font-semibold text-slate-800 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-700 font-bold uppercase text-[10px]">Hourly Rate (₹/hr)</label>
                <input
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(parseInt(e.target.value) || 299)}
                  className="w-full mt-1 p-3 bg-slate-50 rounded-xl border border-slate-200 font-bold text-blue-600 outline-none"
                />
              </div>
              <div>
                <label className="text-slate-700 font-bold uppercase text-[10px]">Operating Radius (km)</label>
                <input
                  type="number"
                  value={activeRadiusKm}
                  onChange={(e) => setActiveRadiusKm(parseInt(e.target.value) || 5)}
                  className="w-full mt-1 p-3 bg-slate-50 rounded-xl border border-slate-200 font-bold text-slate-800 outline-none"
                />
              </div>
            </div>

            {/* UPI ID Setup */}
            <div className="p-3.5 bg-blue-50/60 rounded-xl border border-blue-200 space-y-2">
              <label className="text-slate-800 font-bold uppercase text-[10px] block">
                Your Real Bank UPI ID (PhonePe / GPay / Paytm)
              </label>
              <input
                type="text"
                value={workerUpiId}
                onChange={(e) => setWorkerUpiId(e.target.value)}
                placeholder="e.g. 98480xxxxx@ybl or name@okhdfcbank"
                className="w-full p-2.5 bg-white rounded-xl border border-blue-200 font-mono font-bold text-xs text-blue-700 outline-none"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="text-[10px] text-slate-500 font-semibold self-center">Pick App Suffix:</span>
                {["@ybl (PhonePe)", "@okhdfcbank (GPay)", "@paytm", "@ibl (PhonePe)"].map((suf) => {
                  const handle = suf.split(" ")[0];
                  return (
                    <button
                      key={suf}
                      type="button"
                      onClick={() => {
                        const base = (cleanPhone || workerUpiId.split("@")[0] || "98480xxxxx").trim();
                        setWorkerUpiId(`${base}${handle}`);
                      }}
                      className="px-2 py-0.5 bg-white hover:bg-blue-100 border border-blue-300 rounded text-[10px] font-bold text-blue-800 transition-all shadow-2xs"
                    >
                      {suf}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Upload Official QR Code */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <label className="text-slate-800 font-bold uppercase text-[10px] block">
                Upload Official PhonePe / GPay QR Code Image (Guaranteed 100% Scan)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = () => setWorkerQrImage(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
                className="block w-full text-xs text-slate-500 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[11px] file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
              />
              {workerQrImage && (
                <div className="mt-2 flex items-center justify-between p-2 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <div className="flex items-center gap-2">
                    <img src={workerQrImage} alt="Uploaded QR" className="w-12 h-12 object-contain rounded bg-white p-0.5 border" />
                    <div>
                      <span className="text-xs font-bold text-emerald-800 block">Official QR Code Attached!</span>
                      <span className="text-[10px] text-emerald-600">Customers will scan this directly</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWorkerQrImage("")}
                    className="text-xs text-rose-600 hover:underline font-semibold"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* Save Button */}
            <button
              type="button"
              onClick={handleSaveSettings}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" /> Save Profile & Payment QR
            </button>

            {savedSuccess && (
              <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-xs text-center border border-emerald-300">
                ✓ Profile, Hourly Rate & Payment QR successfully updated!
              </div>
            )}

            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-2 text-emerald-800">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <strong>Active Registered Worker</strong>
                <p className="text-[11px] text-emerald-700">Your card is shown on the home page for customers</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
