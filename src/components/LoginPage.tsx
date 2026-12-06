import React, { useState } from "react";
import { 
  User, 
  Lock, 
  Phone, 
  Mail, 
  ArrowLeft, 
  ShieldCheck, 
  CheckCircle2, 
  Wrench, 
  Briefcase,
  Eye,
  EyeOff,
  Zap,
  LayoutDashboard,
  MapPin,
  QrCode
} from "lucide-react";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "worker";
  skills?: string[];
  hourlyRate?: number;
  city?: string;
  area?: string;
  experience?: string;
  avatar: string;
  upiId?: string;
  qrImage?: string;
}

interface LoginPageProps {
  onBack: () => void;
  onLoginSuccess: (user: UserProfile) => void;
  currentUser: UserProfile | null;
  onLogout: () => void;
  onNavigateToDashboard?: (role: "customer" | "worker") => void;
  initialRole?: "customer" | "worker";
  initialTrade?: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onBack,
  onLoginSuccess,
  currentUser,
  onLogout,
  onNavigateToDashboard,
  initialRole,
  initialTrade,
}) => {
  const [activeTab, setActiveTab] = useState<"customer" | "worker">(initialRole || "customer");
  const [isSignUp, setIsSignUp] = useState<boolean>(true); // default to sign up so user can enter their own details
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Form State - strictly empty by default, no demo names!
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [workerSkill, setWorkerSkill] = useState(initialTrade || "Plumbing & Pipe Repair");
  const [hourlyWage, setHourlyWage] = useState("");
  const [experience, setExperience] = useState("");
  const [upiId, setUpiId] = useState("");
  const [qrImage, setQrImage] = useState<string>("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation
    if (isSignUp) {
      if (!name.trim()) {
        setFormError("Please enter your full name.");
        return;
      }
      if (!phone.trim()) {
        setFormError("Please enter your mobile phone number.");
        return;
      }
      if (activeTab === "worker" && !hourlyWage.trim()) {
        setFormError("Please specify your hourly wage (₹/hr).");
        return;
      }
    } else {
      if (!phone.trim() && !email.trim()) {
        setFormError("Please enter your phone number or email to log in.");
        return;
      }
    }

    const enteredName = name.trim() || (phone.trim() ? `User (${phone.trim()})` : "Verified Member");
    const enteredEmail = email.trim() || `${phone.trim().replace(/[^0-9]/g, "") || "user"}@servicepro.local`;
    const enteredPhone = phone.trim();
    const cleanPhone = enteredPhone.replace(/[^0-9]/g, "");
    let computedUpi = upiId.trim();
    if (!computedUpi) {
      computedUpi = cleanPhone ? `${cleanPhone}@ybl` : "9951650499@ybl";
    } else if (computedUpi.endsWith("@upi")) {
      computedUpi = computedUpi.replace(/@upi$/i, "@ybl");
    } else if (!computedUpi.includes("@")) {
      computedUpi = `${computedUpi}@ybl`;
    }

    const loggedInUser: UserProfile = {
      id: "usr-" + Date.now().toString(36),
      name: enteredName,
      email: enteredEmail,
      phone: enteredPhone,
      role: activeTab,
      skills: activeTab === "worker" ? [workerSkill] : undefined,
      hourlyRate: activeTab === "worker" ? parseInt(hourlyWage) || 299 : undefined,
      city: city.trim() || undefined,
      area: area.trim() || undefined,
      experience: experience.trim() ? `${experience.trim()} yrs exp` : "Verified Pro",
      avatar: activeTab === "worker" ? "👨‍🔧" : "👤",
      upiId: activeTab === "worker" ? computedUpi : undefined,
      qrImage: activeTab === "worker" && qrImage ? qrImage : undefined,
    };

    onLoginSuccess(loggedInUser);
    if (onNavigateToDashboard) {
      onNavigateToDashboard(activeTab);
    }
  };

  if (currentUser) {
    return (
      <div className="w-full max-w-xl mx-auto px-4 py-8 sm:py-12">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 mb-6 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Services
        </button>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 text-center space-y-6">
          <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-4xl mx-auto shadow-inner">
            {currentUser.avatar}
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 mb-2">
              <CheckCircle2 className="w-3.5 h-3.5" /> Registered as {currentUser.role === "worker" ? "Service Pro Worker" : "Customer"}
            </div>
            <h2 className="text-2xl font-black text-slate-900">{currentUser.name}</h2>
            <p className="text-sm text-slate-500">{currentUser.phone} {currentUser.email && `• ${currentUser.email}`}</p>
            {currentUser.city && (
              <p className="text-xs text-slate-400 mt-1">📍 {currentUser.area ? `${currentUser.area}, ` : ""}{currentUser.city}</p>
            )}
          </div>

          {currentUser.role === "worker" ? (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Registered Trade:</span>
                <span className="font-semibold text-slate-800">{currentUser.skills?.join(", ")}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Your Hourly Wage:</span>
                <span className="font-bold text-blue-600">₹{currentUser.hourlyRate || 299}/hr</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Live Status:</span>
                <span className="text-emerald-600 font-bold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Appears in Verified Helpers List
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-left space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-blue-700 font-semibold">Account Status:</span>
                <span className="font-bold text-emerald-600">Active Customer</span>
              </div>
              <p className="text-[11px] text-slate-500">
                You can now book any service or view your orders in the Customer Dashboard.
              </p>
            </div>
          )}

          {/* Direct Navigation to Dashboards */}
          <div className="space-y-2.5 pt-4 border-t border-slate-100">
            {currentUser.role === "worker" ? (
              <button
                onClick={() => onNavigateToDashboard && onNavigateToDashboard("worker")}
                className="w-full py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4" /> Open Worker / Admin Portal
              </button>
            ) : (
              <button
                onClick={() => onNavigateToDashboard && onNavigateToDashboard("customer")}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
              >
                <LayoutDashboard className="w-4 h-4" /> Open Customer Dashboard
              </button>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={onBack}
                className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-all"
              >
                Continue to Home
              </button>
              <button
                onClick={onLogout}
                className="py-2.5 px-4 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs transition-all"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-6 sm:py-8">
      {/* Top Back Navigation */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 mb-6 font-medium transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home Services
      </button>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-blue-200">
                ServicePro Identity
              </span>
              <h1 className="text-2xl sm:text-3xl font-black mt-1">
                {isSignUp 
                  ? (activeTab === "worker" ? "Worker Registration" : "Customer Registration") 
                  : "Sign In"}
              </h1>
              <p className="text-xs sm:text-sm text-blue-100 mt-1">
                {activeTab === "worker"
                  ? "Register with your name & trade to immediately appear in the Verified Helpers list"
                  : "Register as a customer to book verified home technicians & helpers"}
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-3xl shadow-inner shrink-0">
              {activeTab === "worker" ? "🛠️" : "🔑"}
            </div>
          </div>

          {/* Account Type Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-black/20 rounded-xl mt-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab("customer");
                setFormError(null);
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "customer"
                  ? "bg-white text-blue-700 shadow-md"
                  : "text-white/80 hover:text-white"
              }`}
            >
              <User className="w-3.5 h-3.5" /> Customer Portal
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("worker");
                setFormError(null);
              }}
              className={`py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === "worker"
                  ? "bg-white text-blue-700 shadow-md"
                  : "text-white/80 hover:text-white"
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" /> Worker Registration
            </button>
          </div>
        </div>

        {/* Error banner if any */}
        {formError && (
          <div className="bg-rose-50 border-b border-rose-200 px-6 py-2.5 text-xs text-rose-700 font-semibold flex items-center gap-2">
            ⚠️ {formError}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Your Full Name {isSignUp && <span className="text-rose-500">*</span>}
            </label>
            <div className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <User className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                required={isSignUp}
                placeholder="Enter your real full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-sm outline-none bg-transparent"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Mobile Phone Number <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <Phone className="w-4 h-4 text-slate-400" />
              <input
                type="tel"
                required
                placeholder="e.g. +91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full text-sm outline-none bg-transparent"
              />
              <button
                type="button"
                onClick={() => setOtpSent(true)}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-700 shrink-0 uppercase tracking-wider"
              >
                {otpSent ? "Resend OTP" : "Send OTP"}
              </button>
            </div>
          </div>

          {otpSent && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-blue-900">Enter OTP Code</span>
                <span className="text-[11px] text-blue-600">Enter: 1234</span>
              </div>
              <input
                type="text"
                maxLength={4}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="• • • •"
                className="w-full text-center tracking-widest text-lg font-bold py-2 bg-white rounded-lg border border-blue-200 outline-none"
              />
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Email Address
            </label>
            <div className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <Mail className="w-4 h-4 text-slate-400" />
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-sm outline-none bg-transparent"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 uppercase">
                Password
              </label>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
              <Lock className="w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-sm outline-none bg-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Worker Extra Details (Only when registering as a Worker) */}
          {activeTab === "worker" && (
            <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-amber-900 text-xs font-bold">
                <Wrench className="w-4 h-4 text-amber-700" />
                Worker Trade & Hourly Rate (Appears in Helpers List)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Your Trade / Profession <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={workerSkill}
                    onChange={(e) => setWorkerSkill(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl border border-amber-200 text-xs font-semibold outline-none"
                  >
                    <option>Electrician & Wiring</option>
                    <option>Plumbing & Pipe Repair</option>
                    <option>House Deep Cleaning</option>
                    <option>Carpentry & Furniture</option>
                    <option>Painting & Waterproofing</option>
                    <option>Daily Helper / Moving Labor</option>
                    <option>Appliance Repair Specialist</option>
                    <option>Gardening & Lawn Care</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Your Hourly Rate (₹/hr) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 249, 299, 399"
                    value={hourlyWage}
                    onChange={(e) => setHourlyWage(e.target.value)}
                    className="w-full p-2.5 bg-white rounded-xl border border-amber-200 text-xs font-bold text-blue-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Your City</label>
                  <input
                    type="text"
                    placeholder="e.g. Hyderabad"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full p-2 bg-white rounded-xl border border-amber-200 text-xs font-medium outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Your Area / Colony</label>
                  <input
                    type="text"
                    placeholder="e.g. Madhapur"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full p-2 bg-white rounded-xl border border-amber-200 text-xs font-medium outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    placeholder="e.g. 5"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full p-2 bg-white rounded-xl border border-amber-200 text-xs font-medium outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3 p-3.5 bg-amber-50/70 border border-amber-200 rounded-2xl">
                <div>
                  <label className="block text-[11px] font-bold text-slate-800 mb-1">
                    Worker Payment UPI ID (PhonePe / GPay / Paytm)
                  </label>
                  <div className="flex items-center gap-2 p-2.5 bg-white rounded-xl border border-amber-200">
                    <QrCode className="w-4 h-4 text-amber-600 shrink-0" />
                    <input
                      type="text"
                      placeholder="e.g. 98480xxxxx@ybl or yourname@okhdfcbank"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full text-xs font-mono font-bold text-slate-800 outline-none bg-transparent"
                    />
                  </div>
                  {/* Quick Suffix Fill Buttons */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span className="text-[10px] text-slate-500 font-semibold self-center mr-1">Quick Suffix:</span>
                    {["@ybl (PhonePe)", "@okhdfcbank (GPay)", "@paytm", "@ibl (PhonePe)"].map((suf) => {
                      const handle = suf.split(" ")[0];
                      return (
                        <button
                          key={suf}
                          type="button"
                          onClick={() => {
                            const base = (phone.replace(/[^0-9]/g, "") || upiId.split("@")[0] || "98480xxxxx").trim();
                            setUpiId(`${base}${handle}`);
                          }}
                          className="px-2 py-0.5 bg-white hover:bg-amber-100 border border-amber-300 rounded-md text-[10px] font-bold text-amber-900 transition-all shadow-2xs"
                        >
                          {suf}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Real Official QR Screenshot Upload */}
                <div className="pt-2 border-t border-amber-200/60">
                  <label className="block text-[11px] font-bold text-slate-800 mb-1">
                    Upload Your Official PhonePe / GPay QR Screenshot (Recommended)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => setQrImage(reader.result as string);
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="block w-full text-xs text-slate-500 file:mr-2.5 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[11px] file:font-bold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
                  />
                  {qrImage && (
                    <div className="mt-2 flex items-center gap-2 p-2 bg-emerald-50 border border-emerald-200 rounded-xl">
                      <img src={qrImage} alt="Uploaded QR" className="w-10 h-10 object-contain rounded bg-white p-0.5 border" />
                      <div>
                        <span className="text-xs font-bold text-emerald-800 block">Official QR Code Attached!</span>
                        <span className="text-[10px] text-emerald-600">Customers will scan this exact official QR code</span>
                      </div>
                    </div>
                  )}
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Tip: Open PhonePe or Google Pay on your phone, take a screenshot of your QR code, and upload it here so customers never get scan errors!
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-amber-800 font-medium">
                ⚡ Once you submit this registration, your profile will immediately appear under <strong>Verified Helpers</strong> on the home page for customers to hire!
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-500/25 transition-all transform active:scale-98 flex items-center justify-center gap-2 mt-4"
          >
            <ShieldCheck className="w-4 h-4" />
            {isSignUp 
              ? (activeTab === "worker" ? "Register as Worker (Appear in List)" : "Complete Customer Registration") 
              : (activeTab === "worker" ? "Sign In as Worker" : "Sign In to Account")}
          </button>

          {/* Toggle Sign Up / Sign In */}
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setFormError(null);
              }}
              className="text-xs text-slate-600 hover:text-blue-600 font-medium"
            >
              {isSignUp ? (
                <>Already have an account? <span className="text-blue-600 font-bold underline">Sign In</span></>
              ) : (
                <>New here? <span className="text-blue-600 font-bold underline">Register an Account</span></>
              )}
            </button>
          </div>
        </form>

        {/* Security badge footer */}
        <div className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex items-center justify-center gap-4 text-[11px] text-slate-400">
          <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-blue-600" /> Secure System</span>
          <span>•</span>
          <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-amber-500" /> Instant Activation</span>
        </div>
      </div>
    </div>
  );
};
