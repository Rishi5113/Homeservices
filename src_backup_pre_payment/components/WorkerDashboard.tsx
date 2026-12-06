import React, { useState } from "react";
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
  Inbox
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
  const [hourlyRate, setHourlyRate] = useState<number>(currentUser.hourlyRate || 30);
  const [activeRadiusKm, setActiveRadiusKm] = useState<number>(10);
  const [skillTrade, setSkillTrade] = useState<string>(currentUser.skills?.[0] || "Electrician & Wiring");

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
          <div className="text-2xl font-black text-emerald-600 mt-1">${completedEarnings}</div>
          <span className="text-[10px] text-slate-400 font-medium">Real settlement</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase">Hourly Pay Rate</span>
          <div className="text-2xl font-black text-blue-600 mt-1">${hourlyRate}/hr</div>
          <span className="text-[10px] text-slate-400 font-medium">{activeRadiusKm} km radius</span>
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
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs text-slate-500">Service Fee:</span>
                      <span className="text-lg font-black text-emerald-600">${job.payout}</span>
                    </div>

                    {job.status === "Incoming" && (
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => onAcceptJob(job.id)}
                          className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
                        >
                          Accept Job
                        </button>
                        <button
                          onClick={() => onDeclineJob(job.id)}
                          className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all"
                        >
                          Decline
                        </button>
                      </div>
                    )}

                    {job.status === "Accepted" && (
                      <div className="space-y-2">
                        {job.customerPhone && (
                          <a 
                            href={`tel:${job.customerPhone}`}
                            className="w-full py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border border-blue-200 hover:bg-blue-100"
                          >
                            <Phone className="w-3.5 h-3.5" /> Call Customer ({job.customerPhone})
                          </a>
                        )}
                        <button
                          onClick={() => onCompleteJob(job.id)}
                          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                        >
                          Mark Completed & Settle Pay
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
              <div className="text-xl font-black text-emerald-600">${completedEarnings}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500">Completed Orders</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{completedJobs.length}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500">Hourly Rate</span>
              <div className="text-2xl font-black text-blue-600 mt-1">${hourlyRate}/hr</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500">Platform Commission</span>
              <div className="text-2xl font-black text-emerald-600 mt-1">0%</div>
              <span className="text-[11px] text-emerald-600 font-semibold">Keep 100% of your earnings</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Settings */}
      {activeTab === "settings" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 max-w-xl shadow-sm">
          <h3 className="font-bold text-base text-slate-900">Your Trade & Rate Settings</h3>
          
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
                <label className="text-slate-700 font-bold uppercase text-[10px]">Hourly Rate ($/hr)</label>
                <input
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(parseInt(e.target.value) || 20)}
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
