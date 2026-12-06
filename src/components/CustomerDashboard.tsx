import React, { useState } from "react";
import { 
  User, 
  MapPin, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Phone, 
  Star, 
  ArrowLeft, 
  Plus, 
  AlertCircle,
  FileText,
  CreditCard,
  ChevronRight,
  ShieldCheck,
  ShoppingBag,
  QrCode,
  Banknote,
  MessageSquare
} from "lucide-react";
import { UserProfile } from "./LoginPage";
import { ServiceLocation } from "./LocationPage";

export interface BookingRecord {
  id: string;
  serviceTitle: string;
  workerName: string;
  workerPhone?: string;
  workerAvatar: string;
  workerUpiId?: string;
  workerQrImage?: string;
  customerName?: string;
  customerPhone?: string;
  date: string;
  timeSlot: string;
  address: string;
  totalCost: number;
  status: "Pending" | "In Progress" | "Completed" | "Cancelled";
  paymentStatus?: "Paid" | "Pending" | "Pay After Service";
  paymentMethod?: "UPI QR" | "Pay After Service" | "Card" | "UPI App";
  transactionId?: string;
  rating?: number;
}

interface CustomerDashboardProps {
  currentUser: UserProfile;
  currentLocation: ServiceLocation;
  bookings: BookingRecord[];
  onBackToHome: () => void;
  onBookNewService: () => void;
  onChangeLocation: () => void;
  onPayBooking?: (booking: BookingRecord) => void;
}

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({
  currentUser,
  currentLocation,
  bookings,
  onBackToHome,
  onBookNewService,
  onChangeLocation,
  onPayBooking,
}) => {
  const [activeTab, setActiveTab] = useState<"bookings" | "addresses" | "profile">("bookings");
  const [filterStatus, setFilterStatus] = useState<string>("All");

  const filteredBookings = filterStatus === "All" 
    ? bookings 
    : bookings.filter(b => b.status === filterStatus);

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
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">Customer Dashboard</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700">
                Customer Portal
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              Welcome, <strong>{currentUser.name}</strong> • Your real service bookings & orders
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onChangeLocation}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            <span className="truncate max-w-[120px]">{currentLocation.area}</span>
          </button>

          <button
            onClick={onBookNewService}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition-all"
          >
            <Plus className="w-4 h-4" /> Book New Service
          </button>
        </div>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase">Active Bookings</span>
          <div className="text-2xl font-black text-blue-600 mt-1">
            {bookings.filter(b => b.status === "In Progress" || b.status === "Pending").length}
          </div>
          <span className="text-[10px] text-slate-500 font-medium">Currently active</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase">Completed Services</span>
          <div className="text-2xl font-black text-slate-800 mt-1">
            {bookings.filter(b => b.status === "Completed").length}
          </div>
          <span className="text-[10px] text-slate-400 font-medium">Finished orders</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase">Total Amount</span>
          <div className="text-2xl font-black text-slate-800 mt-1">
            ₹{bookings.reduce((acc, curr) => acc + curr.totalCost, 0)}
          </div>
          <span className="text-[10px] text-slate-400">Total order value</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase">Service Guarantee</span>
          <div className="text-2xl font-black text-emerald-600 mt-1">100%</div>
          <span className="text-[10px] text-slate-500 font-medium">Satisfaction Warranty</span>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-bold text-slate-500 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab("bookings")}
          className={`pb-2.5 transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "bookings" 
              ? "text-blue-600 border-b-2 border-blue-600 font-extrabold" 
              : "hover:text-slate-800"
          }`}
        >
          <Calendar className="w-4 h-4" /> My Bookings & Orders ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab("addresses")}
          className={`pb-2.5 transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "addresses" 
              ? "text-blue-600 border-b-2 border-blue-600 font-extrabold" 
              : "hover:text-slate-800"
          }`}
        >
          <MapPin className="w-4 h-4" /> Service Address
        </button>
        <button
          onClick={() => setActiveTab("profile")}
          className={`pb-2.5 transition-colors shrink-0 flex items-center gap-1.5 ${
            activeTab === "profile" 
              ? "text-blue-600 border-b-2 border-blue-600 font-extrabold" 
              : "hover:text-slate-800"
          }`}
        >
          <User className="w-4 h-4" /> Account Details
        </button>
      </div>

      {/* Tab 1: Bookings */}
      {activeTab === "bookings" && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto text-2xl">
                <ShoppingBag className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">No Bookings Yet</h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
                You haven't booked any home service yet. When you schedule a repair or daily helper, your order will appear here with live tracking.
              </p>
              <button
                onClick={onBookNewService}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all"
              >
                Browse & Book Services
              </button>
            </div>
          ) : (
            <>
              {/* Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {["All", "In Progress", "Completed", "Pending"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setFilterStatus(st)}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-all ${
                      filterStatus === st 
                        ? "bg-slate-900 text-white border-slate-900" 
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredBookings.map((b) => (
                  <div 
                    key={b.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 hover:border-blue-300 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                          {b.id}
                        </span>
                        <h3 className="font-bold text-base text-slate-900 mt-0.5">{b.serviceTitle}</h3>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {b.status === "Pending" ? (
                          <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1.5 animate-pulse">
                            <Clock className="w-3 h-3 text-amber-700" /> Pending Worker Confirmation
                          </span>
                        ) : b.status === "In Progress" ? (
                          <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-700" /> Confirmed by Worker
                          </span>
                        ) : b.status === "Completed" ? (
                          <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-blue-100 text-blue-900 border border-blue-300">
                            Completed
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                            {b.status}
                          </span>
                        )}
                        {b.paymentStatus === "Paid" ? (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Paid
                          </span>
                        ) : b.paymentStatus === "Pay After Service" ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 flex items-center gap-1">
                            <Banknote className="w-3 h-3 text-amber-600" /> Pay After Service
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                            Unpaid
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Pending Notice for Customer */}
                    {b.status === "Pending" && (
                      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Booking request sent! Waiting for <strong>{b.workerName}</strong> to review your requirement and confirm. You will receive an instant WhatsApp confirmation once accepted.</span>
                      </div>
                    )}

                    {b.status === "In Progress" && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span><strong>{b.workerName}</strong> has confirmed your booking! Worker will arrive on {b.date} ({b.timeSlot}).</span>
                      </div>
                    )}

                    {/* Assigned Helper Info */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-xl">
                          {b.workerAvatar}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">{b.workerName}</h4>
                          <p className="text-[11px] text-slate-500 font-medium">Assigned Service Helper</p>
                        </div>
                      </div>
                      {b.workerPhone && (
                        <div className="flex items-center gap-1.5">
                          <a 
                            href={`https://api.whatsapp.com/send?phone=${b.workerPhone.replace(/[^0-9]/g, "").length === 10 ? '91' + b.workerPhone.replace(/[^0-9]/g, "") : b.workerPhone.replace(/[^0-9]/g, "")}&text=${encodeURIComponent(`Hello ${b.workerName}, regarding my ServicePro booking #${b.id} for ${b.serviceTitle} at ${b.address}.`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold text-xs flex items-center gap-1 border border-emerald-200"
                            title="Chat with Worker on WhatsApp"
                          >
                            <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                          </a>
                          <a 
                            href={`tel:${b.workerPhone}`}
                            className="p-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs flex items-center gap-1 border border-blue-200"
                            title="Call Worker"
                          >
                            <Phone className="w-3.5 h-3.5" /> Call
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>{b.date} • {b.timeSlot}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span className="truncate">{b.address}</span>
                      </div>
                    </div>

                    {/* Footer of Card */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">Service Fee</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-base font-extrabold text-blue-600">
                            ₹{b.totalCost}
                          </span>
                        </div>
                      </div>

                      {/* Payment Trigger Button */}
                      {b.paymentStatus === "Paid" ? (
                        <button
                          type="button"
                          onClick={() => onPayBooking && onPayBooking(b)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold border border-emerald-200 flex items-center gap-1 transition-all"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> View Receipt
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onPayBooking && onPayBooking(b)}
                          className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition-all hover:scale-102"
                        >
                          <QrCode className="w-3.5 h-3.5" /> Pay Worker (UPI QR)
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 2: Addresses */}
      {activeTab === "addresses" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900">Current Service Delivery Address</h3>
            <button 
              onClick={onChangeLocation}
              className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700"
            >
              Change Address
            </button>
          </div>

          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/50 flex items-start justify-between">
            <div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-600 text-white">Selected Location</span>
              <h4 className="font-bold text-sm text-slate-900 mt-2">{currentLocation.area}, {currentLocation.city}</h4>
              <p className="text-xs text-slate-500 mt-0.5">{currentLocation.fullAddress || "Primary service delivery address"}</p>
            </div>
            <button 
              onClick={onChangeLocation}
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Edit
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Profile */}
      {activeTab === "profile" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 max-w-xl shadow-sm">
          <h3 className="font-bold text-base text-slate-900">Customer Profile Details</h3>
          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-500 uppercase font-bold text-[10px]">Name</label>
              <div className="p-3 bg-slate-50 rounded-xl font-semibold text-slate-800 border border-slate-200">
                {currentUser.name}
              </div>
            </div>
            <div>
              <label className="text-slate-500 uppercase font-bold text-[10px]">Phone Number</label>
              <div className="p-3 bg-slate-50 rounded-xl font-semibold text-slate-800 border border-slate-200">
                {currentUser.phone || "Not specified"}
              </div>
            </div>
            <div>
              <label className="text-slate-500 uppercase font-bold text-[10px]">Email Address</label>
              <div className="p-3 bg-slate-50 rounded-xl font-semibold text-slate-800 border border-slate-200">
                {currentUser.email || "Not specified"}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
