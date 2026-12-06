import { useState, useEffect } from "react";
import { 
  Wrench, 
  Zap, 
  Sparkles, 
  Hammer, 
  Paintbrush, 
  HardHat, 
  Wind, 
  Trees, 
  Search, 
  Star, 
  ShieldCheck, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  X,
  Phone,
  User,
  MapPin,
  ChevronRight,
  LogOut,
  Navigation,
  Menu,
  Home as HomeIcon,
  Briefcase,
  LayoutDashboard,
  UserPlus,
  ClipboardList,
  AlertCircle,
  MessageSquare,
  ExternalLink
} from "lucide-react";
import { LoginPage, UserProfile } from "./components/LoginPage";
import { LocationPage, ServiceLocation } from "./components/LocationPage";
import { CustomerDashboard, BookingRecord } from "./components/CustomerDashboard";
import { WorkerDashboard, JobOrder } from "./components/WorkerDashboard";
import { SMSNotificationBanner, SMSAlertPayload } from "./components/SMSNotificationBanner";

export interface RegisteredWorker {
  id: string;
  name: string;
  role: string;
  rating: number;
  reviews: number;
  rate: number;
  exp: string;
  phone: string;
  city?: string;
  area?: string;
  skills: string[];
  avatar: string;
}

interface ServiceItem {
  id: string;
  title: string;
  desc: string;
  icon: any;
  rate: number;
  unit: string;
  badge?: string;
}

const SERVICES: ServiceItem[] = [
  { id: "plumbing", title: "Plumbing Service", desc: "Leak fixes, tap replacement, drainage, & bathroom fittings.", icon: Wrench, rate: 25, unit: "hr" },
  { id: "electrical", title: "Electrical Wiring", desc: "Short circuits, fan fittings, switches, and fuse maintenance.", icon: Zap, rate: 30, unit: "hr", badge: "Popular" },
  { id: "cleaning", title: "Deep House Cleaning", desc: "Kitchen degreasing, bathroom sanitization, floor scrubbing.", icon: Sparkles, rate: 40, unit: "hr", badge: "Top Rated" },
  { id: "carpentry", title: "Carpentry & Assembly", desc: "Door repair, locks, custom shelving, and furniture assembly.", icon: Hammer, rate: 35, unit: "hr" },
  { id: "painting", title: "Painting & Waterproofing", desc: "Interior/exterior wall painting, dampness treatments.", icon: Paintbrush, rate: 45, unit: "room" },
  { id: "labor", title: "Daily Wage Assistants", desc: "Luggage moving, construction help, garden clearing, daily chores.", icon: HardHat, rate: 20, unit: "hr", badge: "Instant" },
  { id: "appliance", title: "AC & Appliance Repair", desc: "Refrigerator, washing machine, microwave, and HVAC maintenance.", icon: Wind, rate: 35, unit: "hr" },
  { id: "gardening", title: "Gardening & Lawn Care", desc: "Lawn mowing, hedge trimming, weeding, and landscape upkeep.", icon: Trees, rate: 22, unit: "hr" }
];

const SERVICE_TRADE_MAP: Record<string, { tradeName: string; skillKeyword: string; defaultOption: string }> = {
  plumbing: { tradeName: "Plumber", skillKeyword: "plumb", defaultOption: "Plumbing & Pipe Repair" },
  electrical: { tradeName: "Electrician", skillKeyword: "electr", defaultOption: "Electrician & Wiring" },
  cleaning: { tradeName: "Deep Cleaning Specialist", skillKeyword: "clean", defaultOption: "House Deep Cleaning" },
  carpentry: { tradeName: "Carpenter", skillKeyword: "carpent", defaultOption: "Carpentry & Furniture" },
  painting: { tradeName: "Painter", skillKeyword: "paint", defaultOption: "Painting & Waterproofing" },
  labor: { tradeName: "Daily Wage Helper", skillKeyword: "labor", defaultOption: "Daily Helper / Moving Labor" },
  appliance: { tradeName: "Appliance Technician", skillKeyword: "appliance", defaultOption: "Appliance Repair Specialist" },
  gardening: { tradeName: "Gardener", skillKeyword: "garden", defaultOption: "Gardening & Lawn Care" },
};

export default function App() {
  // Navigation State: home | login | location | customer | worker
  const [currentPage, setCurrentPage] = useState<"home" | "login" | "location" | "customer" | "worker">("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Authentication State - null by default, strictly no fake demo names!
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem("servicepro_current_user");
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed?.id?.startsWith("demo-") || parsed?.name === "Rahul Sharma") return null;
      return parsed;
    } catch {
      return null;
    }
  });

  // Registered Workers State - ONLY workers that register appear! No fake names.
  const [registeredWorkers, setRegisteredWorkers] = useState<RegisteredWorker[]>(() => {
    try {
      const saved = localStorage.getItem("servicepro_registered_workers");
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((w: any) => !w?.id?.startsWith("demo-") && w?.name !== "Vikram Sharma") : [];
    } catch {
      return [];
    }
  });

  // Location State - defaults to Ongole, Andhra Pradesh
  const [currentLocation, setCurrentLocation] = useState<ServiceLocation>(() => {
    try {
      const saved = localStorage.getItem("servicepro_location");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.city && parsed.city !== "Hyderabad" && parsed.city !== "Bangalore") {
          return parsed;
        }
      }
    } catch {}
    return {
      city: "Ongole",
      area: "Santhapet / Trunk Road",
      pincode: "523001",
      fullAddress: "Trunk Road, Santhapet, Ongole, Andhra Pradesh - 523001",
      activeHelpers: 14,
      estArrivalMins: 12,
    };
  });

  // Bookings State - strictly real bookings made by customer
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem("servicepro_bookings");
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed.filter((b: any) => !b?.id?.startsWith("demo-") && !b?.id?.startsWith("BK-8921")) : [];
    } catch {
      return [];
    }
  });

  // Services & Cost Calculator State
  const [selectedService, setSelectedService] = useState<string>("electrical");
  const [hours, setHours] = useState<number>(2);
  const [workersCount, setWorkersCount] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Booking Modal State
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalTitle, setModalTitle] = useState<string>("");
  const [assignedWorker, setAssignedWorker] = useState<RegisteredWorker | null>(null);
  const [availableWorkersForService, setAvailableWorkersForService] = useState<RegisteredWorker[]>([]);
  const [bookingSuccess, setBookingSuccess] = useState<boolean>(false);

  // Booking Form State
  const [name, setName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [timeSlot, setTimeSlot] = useState<string>("09:00 AM - 11:00 AM");

  // "No Worker in Area" alert modal state
  const [noWorkerModal, setNoWorkerModal] = useState<{ open: boolean; serviceTitle: string; tradeName: string } | null>(null);

  // Dynamic registration props when registering for specific trade
  const [registrationInitialRole, setRegistrationInitialRole] = useState<"customer" | "worker">("customer");
  const [registrationInitialTrade, setRegistrationInitialTrade] = useState<string>("Plumbing & Pipe Repair");

  // Instant SMS Notification Payload state
  const [smsPayload, setSmsPayload] = useState<SMSAlertPayload | null>(null);

  // Sync hash routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.toLowerCase().replace("#", "");
      if (hash === "login") setCurrentPage("login");
      else if (hash === "location") setCurrentPage("location");
      else if (hash === "customer") setCurrentPage("customer");
      else if (hash === "worker" || hash === "admin") setCurrentPage("worker");
      else if (hash === "home" || hash === "") setCurrentPage("home");
    };

    handleHashChange();
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("servicepro_current_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("servicepro_current_user");
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("servicepro_registered_workers", JSON.stringify(registeredWorkers));
  }, [registeredWorkers]);

  useEffect(() => {
    localStorage.setItem("servicepro_location", JSON.stringify(currentLocation));
  }, [currentLocation]);

  useEffect(() => {
    localStorage.setItem("servicepro_bookings", JSON.stringify(bookings));
  }, [bookings]);

  const navigateTo = (page: "home" | "login" | "location" | "customer" | "worker") => {
    setCurrentPage(page);
    window.location.hash = page === "home" ? "" : page;
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setName(user.name);
    setPhone(user.phone);

    // If a worker registers, add them to the platform's registered workers list
    if (user.role === "worker") {
      const newWorker: RegisteredWorker = {
        id: user.id,
        name: user.name,
        role: user.skills?.[0] || "General Repair Technician",
        rating: 5.0,
        reviews: 1,
        rate: user.hourlyRate || 30,
        exp: user.experience || "Verified Pro",
        phone: user.phone,
        city: user.city || currentLocation.city,
        area: user.area || currentLocation.area,
        skills: user.skills || ["General Maintenance"],
        avatar: "👨‍🔧",
      };

      setRegisteredWorkers(prev => {
        const filtered = prev.filter(w => w.id !== newWorker.id && w.phone !== newWorker.phone);
        return [newWorker, ...filtered];
      });
    }

    // Always keep user on the main Customer UI so they can see all services they want to book!
    navigateTo("home");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    navigateTo("home");
  };

  const handleSelectLocation = (loc: ServiceLocation) => {
    setCurrentLocation(loc);
    setAddress(loc.fullAddress || `${loc.area}, ${loc.city}`);
  };

  // Helper matching logic for service category
  const getWorkersForService = (serviceId: string): RegisteredWorker[] => {
    const mapping = SERVICE_TRADE_MAP[serviceId];
    if (!mapping) return registeredWorkers;
    const kw = mapping.skillKeyword.toLowerCase();
    return registeredWorkers.filter(w => {
      const roleLower = (w.role || "").toLowerCase();
      const skillsLower = (w.skills || []).map(s => s.toLowerCase()).join(" ");
      return roleLower.includes(kw) || skillsLower.includes(kw);
    });
  };

  // Service click handler: if someone registers in that trade then only appears, otherwise shows "No [worker] available in this area"
  const handleServiceClick = (service: ServiceItem) => {
    const matching = getWorkersForService(service.id);
    const tradeInfo = SERVICE_TRADE_MAP[service.id] || { tradeName: service.title, skillKeyword: "", defaultOption: "General Maintenance" };

    if (matching.length === 0) {
      // Exactly as requested: Show "No plumber/worker in this area"
      setNoWorkerModal({
        open: true,
        serviceTitle: service.title,
        tradeName: tradeInfo.tradeName,
      });
    } else {
      // Worker exists! Open booking modal with registered worker assigned
      handleOpenBooking(service.title, matching[0], matching);
    }
  };

  const handleRegisterAsWorkerForService = (tradeName: string) => {
    setNoWorkerModal(null);
    let tradeOption = "Plumbing & Pipe Repair";
    const tLower = tradeName.toLowerCase();
    if (tLower.includes("plumb")) tradeOption = "Plumbing & Pipe Repair";
    else if (tLower.includes("electr")) tradeOption = "Electrician & Wiring";
    else if (tLower.includes("clean")) tradeOption = "House Deep Cleaning";
    else if (tLower.includes("carpent")) tradeOption = "Carpentry & Furniture";
    else if (tLower.includes("paint")) tradeOption = "Painting & Waterproofing";
    else if (tLower.includes("labor")) tradeOption = "Daily Helper / Moving Labor";
    else if (tLower.includes("appliance")) tradeOption = "Appliance Repair Specialist";
    else if (tLower.includes("garden")) tradeOption = "Gardening & Lawn Care";

    setRegistrationInitialRole("worker");
    setRegistrationInitialTrade(tradeOption);
    navigateTo("login");
  };

  const currentRate = SERVICES.find(s => s.id === selectedService)?.rate || 30;
  const estimatedTotal = currentRate * hours * workersCount;

  const handleOpenBooking = (serviceName: string, specificWorker?: RegisteredWorker, workerList?: RegisteredWorker[]) => {
    setModalTitle(serviceName);
    setAssignedWorker(specificWorker || null);
    setAvailableWorkersForService(workerList || (specificWorker ? [specificWorker] : []));
    setBookingSuccess(false);

    if (!address) {
      setAddress(currentLocation.fullAddress || `${currentLocation.area}, ${currentLocation.city}`);
    }
    if (currentUser) {
      if (!name) setName(currentUser.name);
      if (!phone) setPhone(currentUser.phone);
    }
    setModalOpen(true);
  };

  // Confirm Booking & Trigger Instant SMS to Worker's Mobile!
  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      alert("Please enter your name and phone number.");
      return;
    }

    const workerToAssign = assignedWorker || registeredWorkers[0] || {
      id: "registered-partner",
      name: "Local Verified Helper",
      phone: "+91 98480 55667",
      avatar: "👨‍🔧",
      rate: 30,
    };

    const newBooking: BookingRecord = {
      id: "BK-" + Math.floor(1000 + Math.random() * 9000),
      serviceTitle: modalTitle,
      workerName: workerToAssign.name,
      workerPhone: workerToAssign.phone,
      workerAvatar: workerToAssign.avatar,
      date: date || "Today",
      timeSlot: timeSlot,
      address: address || `${currentLocation.area}, ${currentLocation.city}`,
      totalCost: assignedWorker ? assignedWorker.rate * 2 : estimatedTotal,
      status: "In Progress",
    };

    setBookings([newBooking, ...bookings]);
    setBookingSuccess(true);

    // Trigger instant SMS & Push notification to the registered worker's mobile phone!
    if (workerToAssign.phone) {
      setSmsPayload({
        workerName: workerToAssign.name,
        workerPhone: workerToAssign.phone,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        serviceTitle: modalTitle,
        address: address || `${currentLocation.area}, ${currentLocation.city}`,
        date: date || "Today",
        timeSlot: timeSlot,
        totalCost: newBooking.totalCost,
      });
    }
  };

  const filteredServices = SERVICES.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Real job orders for workers based on bookings
  const workerJobs: JobOrder[] = bookings.map(b => ({
    id: b.id,
    customerName: b.workerName === currentUser?.name ? "Customer (" + b.address.slice(0, 15) + ")" : "Valued Homeowner",
    customerPhone: b.workerPhone || "+91 98765 00000",
    serviceRequired: b.serviceTitle,
    address: b.address,
    distance: `${currentLocation.city} Area`,
    timeSlot: b.timeSlot,
    payout: b.totalCost,
    status: b.status === "Completed" ? "Completed" : "Accepted",
  }));

  const handleAcceptJob = (jobId: string) => {
    setBookings(bookings.map(b => b.id === jobId ? { ...b, status: "In Progress" } : b));
  };

  const handleDeclineJob = (jobId: string) => {
    setBookings(bookings.map(b => b.id === jobId ? { ...b, status: "Cancelled" } : b));
  };

  const handleCompleteJob = (jobId: string) => {
    setBookings(bookings.map(b => b.id === jobId ? { ...b, status: "Completed" } : b));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans pb-20 md:pb-0 w-full overflow-x-hidden">
      {/* Floating Instant SMS / Mobile Push Notification Banner */}
      <SMSNotificationBanner 
        payload={smsPayload}
        onClose={() => setSmsPayload(null)}
        onOpenWorkerPortal={() => navigateTo("worker")}
      />

      {/* Top Main Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-6 py-3 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo */}
          <div 
            onClick={() => navigateTo("home")} 
            className="flex items-center gap-2.5 cursor-pointer select-none group"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg sm:text-xl shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform shrink-0">
              ⚡
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  ServicePro
                </span>
                <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                  Home Services
                </span>
              </div>
            </div>
          </div>

          {/* Location Badge (Click to open Location Page) */}
          <button
            onClick={() => navigateTo("location")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-blue-700 transition-all truncate max-w-[170px] sm:max-w-[260px]"
            title="Click to set your exact location"
          >
            <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span className="truncate text-[11px] sm:text-xs">
              {currentLocation.area}, {currentLocation.city}
            </span>
          </button>

          {/* Desktop Nav Links - Clean Customer Navigation */}
          <nav className="hidden lg:flex items-center gap-6 text-xs font-bold text-slate-600 uppercase tracking-wide">
            <button 
              onClick={() => {
                if (currentPage !== "home") navigateTo("home");
                setTimeout(() => {
                  document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
                }, 100);
              }}
              className="hover:text-blue-600 transition-colors"
            >
              Services
            </button>
            <button 
              onClick={() => {
                if (currentPage !== "home") navigateTo("home");
                setTimeout(() => {
                  document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" });
                }, 100);
              }}
              className="hover:text-blue-600 transition-colors"
            >
              Cost Estimator
            </button>
            <button 
              onClick={() => {
                if (currentPage !== "home") navigateTo("home");
                setTimeout(() => {
                  document.getElementById("workers")?.scrollIntoView({ behavior: "smooth" });
                }, 100);
              }}
              className="hover:text-blue-600 transition-colors"
            >
              Helpers ({registeredWorkers.length})
            </button>
            <button 
              onClick={() => navigateTo("location")}
              className={`transition-colors flex items-center gap-1 ${
                currentPage === "location" ? "text-blue-600 font-extrabold" : "hover:text-blue-600"
              }`}
            >
              <MapPin className="w-3.5 h-3.5" /> Location
            </button>

            {/* If logged in as customer: My Bookings link */}
            {currentUser?.role === "customer" && (
              <button 
                onClick={() => navigateTo("customer")}
                className={`transition-colors flex items-center gap-1 ${
                  currentPage === "customer" ? "text-blue-600 font-extrabold" : "hover:text-blue-600"
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5" /> My Bookings ({bookings.length})
              </button>
            )}

            {/* If logged in as worker: My Jobs link */}
            {currentUser?.role === "worker" && (
              <button 
                onClick={() => navigateTo("worker")}
                className={`transition-colors flex items-center gap-1 ${
                  currentPage === "worker" ? "text-amber-600 font-extrabold" : "hover:text-amber-600"
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" /> My Jobs ({workerJobs.length})
              </button>
            )}
          </nav>

          {/* User Account / Login State */}
          <div className="flex items-center gap-2">
            {currentUser ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => navigateTo(currentUser.role === "worker" ? "worker" : "customer")}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold shadow-xs"
                >
                  <span className="text-sm">{currentUser.avatar}</span>
                  <span className="font-bold text-slate-800 max-w-[80px] sm:max-w-none truncate hidden sm:inline">
                    {currentUser.name}
                  </span>
                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-blue-100 text-blue-700">
                    {currentUser.role}
                  </span>
                </button>
                <button
                  onClick={handleLogout}
                  title="Log Out"
                  className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigateTo("login")}
                className="flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white shadow-sm hover:bg-blue-700 transition-all"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In / Register</span>
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden pt-3 pb-2 border-t border-slate-200 mt-2 space-y-1.5 text-xs font-bold">
            <button
              onClick={() => navigateTo("home")}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-100 flex items-center gap-2"
            >
              <HomeIcon className="w-4 h-4 text-blue-600" /> All Services
            </button>
            <button
              onClick={() => navigateTo("location")}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-100 flex items-center gap-2"
            >
              <MapPin className="w-4 h-4 text-blue-600" /> Location ({currentLocation.city})
            </button>
            {currentUser?.role === "customer" && (
              <button
                onClick={() => navigateTo("customer")}
                className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-100 flex items-center gap-2"
              >
                <ClipboardList className="w-4 h-4 text-blue-600" /> My Bookings ({bookings.length})
              </button>
            )}
            {currentUser?.role === "worker" && (
              <button
                onClick={() => navigateTo("worker")}
                className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-100 flex items-center gap-2 text-amber-700"
              >
                <Briefcase className="w-4 h-4 text-amber-600" /> Worker Jobs Portal
              </button>
            )}
            {!currentUser && (
              <button
                onClick={() => navigateTo("login")}
                className="w-full text-left py-2 px-3 rounded-lg hover:bg-slate-100 flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4 text-blue-600" /> Sign In / Register
              </button>
            )}
          </div>
        )}
      </header>

      {/* Pages Container */}
      <div className="flex-1 w-full">
        {/* Customer Dashboard View (When clicked from My Bookings) */}
        {currentPage === "customer" && (
          <CustomerDashboard
            currentUser={currentUser || {
              id: "guest",
              name: "Customer Guest",
              email: "",
              phone: "",
              role: "customer",
              avatar: "👤",
            }}
            currentLocation={currentLocation}
            bookings={bookings}
            onBackToHome={() => navigateTo("home")}
            onBookNewService={() => {
              navigateTo("home");
              setTimeout(() => {
                document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
              }, 100);
            }}
            onChangeLocation={() => navigateTo("location")}
          />
        )}

        {/* Worker Portal View (When worker clicks My Jobs) */}
        {currentPage === "worker" && (
          <WorkerDashboard
            currentUser={currentUser || {
              id: "worker-unregistered",
              name: "Unregistered Worker",
              email: "",
              phone: "",
              role: "worker",
              skills: ["Service Technician"],
              hourlyRate: 30,
              avatar: "👨‍🔧",
            }}
            currentLocation={currentLocation}
            jobs={workerJobs}
            onAcceptJob={handleAcceptJob}
            onDeclineJob={handleDeclineJob}
            onCompleteJob={handleCompleteJob}
            onBackToHome={() => navigateTo("home")}
          />
        )}

        {/* Login & Register Page */}
        {currentPage === "login" && (
          <LoginPage 
            onBack={() => navigateTo("home")}
            onLoginSuccess={handleLoginSuccess}
            currentUser={currentUser}
            onLogout={handleLogout}
            onNavigateToDashboard={() => navigateTo("home")}
            initialRole={registrationInitialRole}
            initialTrade={registrationInitialTrade}
          />
        )}

        {/* Location Page */}
        {currentPage === "location" && (
          <LocationPage 
            onBack={() => navigateTo("home")}
            onSelectLocation={handleSelectLocation}
            currentLocation={currentLocation}
          />
        )}

        {/* Home Page Layout - THE MAIN CUSTOMER UI WITH ALL SERVICES TO BOOK */}
        {currentPage === "home" && (
          <main className="w-full">
            {/* Top Location Bar */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white px-3 sm:px-6 py-2.5 text-xs text-center font-medium flex items-center justify-center gap-2 flex-wrap shadow-inner">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                Active in <strong>{currentLocation.area}, {currentLocation.city}</strong> • Registered Workers: {registeredWorkers.length}
              </span>
              <button 
                onClick={() => navigateTo("location")}
                className="ml-1 sm:ml-2 font-bold underline hover:text-blue-100 flex items-center gap-0.5"
              >
                Change Location <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            {/* Hero Section */}
            <section className="relative px-4 sm:px-6 pt-8 sm:pt-12 pb-12 sm:pb-16 bg-gradient-to-b from-blue-50/70 via-transparent to-transparent">
              <div className="max-w-4xl mx-auto text-center space-y-4 sm:space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Hyperlocal Home Services in {currentLocation.city}
                </div>

                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 leading-tight">
                  Trusted Daily Workers & Home Repairs at Your Doorstep
                </h1>

                <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
                  Book certified plumbers, electricians, carpenters, deep cleaners, and daily wage assistants with instant worker SMS dispatch in {currentLocation.city}.
                </p>

                {/* Search Bar */}
                <div className="max-w-2xl mx-auto bg-white p-2 rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 flex flex-col sm:flex-row gap-2">
                  <div className="flex-1 flex items-center px-3 gap-2">
                    <Search className="w-5 h-5 text-slate-400" />
                    <input 
                      type="text" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search service (e.g., plumber, electrical, cleaning)..." 
                      className="w-full bg-transparent border-0 text-sm focus:outline-none text-slate-900 placeholder-slate-400"
                    />
                  </div>
                  <button 
                    onClick={() => {
                      if (searchQuery.toLowerCase().includes("plumb")) {
                        handleServiceClick(SERVICES[0]);
                      } else {
                        handleOpenBooking(searchQuery ? `Custom Request: ${searchQuery}` : "Instant Dispatch");
                      }
                    }}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-blue-500/20"
                  >
                    Find Help Now
                  </button>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-blue-600" /> Verified Registered Workers Only</span>
                  <span className="flex items-center gap-1.5"><MessageSquare className="w-4 h-4 text-emerald-600" /> Instant Worker SMS Alerts</span>
                  <span className="flex items-center gap-1.5"><Star className="w-4 h-4 text-amber-500 fill-amber-500" /> Transparent Pricing</span>
                </div>
              </div>
            </section>

            {/* ALL SERVICES WHAT THEY WANT TO BOOK */}
            <section id="services" className="px-4 sm:px-6 py-8 sm:py-12 max-w-7xl mx-auto w-full">
              <div className="flex items-end justify-between mb-6 sm:mb-8">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">All Available Services</h2>
                  <p className="text-xs sm:text-sm text-slate-500">Tap any service to connect with verified helpers registered in {currentLocation.city}</p>
                </div>
                <span className="text-xs font-semibold text-blue-600">{filteredServices.length} categories</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {filteredServices.map((service) => {
                  const Icon = service.icon;
                  const matchingWorkers = getWorkersForService(service.id);
                  const hasWorkers = matchingWorkers.length > 0;

                  return (
                    <div 
                      key={service.id} 
                      onClick={() => handleServiceClick(service)}
                      className={`bg-white border rounded-2xl p-5 shadow-xs hover:shadow-md transition-all group cursor-pointer flex flex-col justify-between ${
                        hasWorkers ? "border-slate-200 hover:border-blue-400" : "border-slate-200 hover:border-amber-300"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform ${
                            hasWorkers ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-600"
                          }`}>
                            <Icon className="w-6 h-6" />
                          </div>
                          {hasWorkers ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              {matchingWorkers.length} {matchingWorkers.length === 1 ? "Helper" : "Helpers"} Online
                            </span>
                          ) : (
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                              No Worker Yet
                            </span>
                          )}
                        </div>
                        <h3 className="font-bold text-base text-slate-900 mb-1">{service.title}</h3>
                        <p className="text-xs text-slate-500 leading-relaxed mb-3">{service.desc}</p>
                      </div>
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs text-slate-500">
                          Starts <strong className="text-blue-600 font-bold">${service.rate}/{service.unit}</strong>
                        </span>
                        <span className={`text-xs font-semibold group-hover:translate-x-1 transition-transform ${
                          hasWorkers ? "text-blue-600" : "text-amber-600"
                        }`}>
                          {hasWorkers ? "Book Helper →" : "Check Status →"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Cost Estimator */}
            <section id="calculator" className="px-4 sm:px-6 py-8 sm:py-12 bg-slate-100/70 border-y border-slate-200">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-6 sm:mb-8">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Instant Cost Estimator</h2>
                  <p className="text-xs sm:text-sm text-slate-500">Calculate estimated pricing with no hidden charges</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-md grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                  <div className="space-y-4 md:col-span-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Service Type</label>
                      <select 
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value)}
                        className="w-full p-3 text-sm rounded-xl border border-slate-200 bg-white font-medium focus:ring-2 focus:ring-blue-500"
                      >
                        {SERVICES.map((s) => (
                          <option key={s.id} value={s.id}>{s.title} (${s.rate}/{s.unit})</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Hours</label>
                        <input 
                          type="number" 
                          min={1} 
                          max={24}
                          value={hours}
                          onChange={(e) => setHours(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-full p-3 text-sm rounded-xl border border-slate-200 font-medium focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-2">Helpers</label>
                        <input 
                          type="number" 
                          min={1} 
                          max={5}
                          value={workersCount}
                          onChange={(e) => setWorkersCount(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-full p-3 text-sm rounded-xl border border-slate-200 font-medium focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-center flex flex-col justify-center">
                    <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">Estimated Total</span>
                    <div className="text-3xl sm:text-4xl font-extrabold text-blue-600 my-2">${estimatedTotal}</div>
                    <p className="text-[11px] text-slate-500 mb-4">Includes taxes and worker travel allowance in {currentLocation.city}.</p>
                    <button 
                      onClick={() => handleOpenBooking(`Estimated Order: $${estimatedTotal}`)}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition-all shadow-md"
                    >
                      Book with this Estimate
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Verified Helpers Section - Only registered workers appear here */}
            <section id="workers" className="px-4 sm:px-6 py-8 sm:py-12 max-w-7xl mx-auto w-full">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Registered Service Helpers in {currentLocation.city}</h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Only verified daily workers and technicians who register appear here
                  </p>
                </div>
                <button
                  onClick={() => {
                    setRegistrationInitialRole("worker");
                    setRegistrationInitialTrade("Plumbing & Pipe Repair");
                    navigateTo("login");
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-bold transition-all shadow-xs shrink-0"
                >
                  <UserPlus className="w-4 h-4 text-amber-600" /> Register as a Worker Partner
                </button>
              </div>

              {registeredWorkers.length === 0 ? (
                <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-8 sm:p-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto text-3xl shadow-inner">
                    🛠️
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">No Helpers Registered in {currentLocation.city} Yet</h3>
                    <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mt-1">
                      Are you a plumber, electrician, painter, or daily wage worker? Register your profile and phone number to receive instant SMS alerts when customers book your service!
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setRegistrationInitialRole("worker");
                      setRegistrationInitialTrade("Plumbing & Pipe Repair");
                      navigateTo("login");
                    }}
                    className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-md transition-all inline-flex items-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" /> Register as a Worker Partner
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
                  {registeredWorkers.map((w) => (
                    <div key={w.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-blue-400 transition-all">
                      <div>
                        <div className="flex items-start gap-4 mb-4">
                          <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center text-2xl shrink-0">
                            {w.avatar}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h3 className="font-bold text-base text-slate-900 truncate">{w.name}</h3>
                              <span className="text-xs font-bold text-amber-500 flex items-center shrink-0">
                                ⭐ {w.rating}
                              </span>
                            </div>
                            <p className="text-xs text-blue-600 font-semibold truncate">{w.role}</p>
                            <p className="text-xs text-slate-400">{w.exp} • {w.city || currentLocation.city}</p>
                            <p className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
                              <Phone className="w-3 h-3" /> {w.phone} (SMS Active)
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {w.skills.map((skill, sIdx) => (
                            <span key={sIdx} className="text-[11px] px-2 py-0.5 bg-slate-100 text-slate-700 rounded font-medium">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">
                          ${w.rate} <span className="text-xs text-slate-400 font-normal">/ hour</span>
                        </span>
                        <button 
                          onClick={() => handleOpenBooking(`Direct Hire: ${w.name} (${w.role})`, w, [w])}
                          className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all shadow-sm"
                        >
                          Hire Worker
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </main>
        )}
      </div>

      {/* "NO WORKER IN THIS AREA" MODAL (Specifically for when no plumber/worker registered yet!) */}
      {noWorkerModal?.open && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative text-center space-y-4">
            <button 
              onClick={() => setNoWorkerModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto text-3xl shadow-inner border border-amber-200">
              🛠️
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
                Service Alert
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-2">
                No {noWorkerModal.tradeName} Available in {currentLocation.city}
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Currently, no verified <strong>{noWorkerModal.tradeName.toLowerCase()}</strong> has registered in <strong>{currentLocation.area}, {currentLocation.city}</strong>.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-left text-xs space-y-1.5">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-blue-600" /> Are you a {noWorkerModal.tradeName.toLowerCase()}?
              </div>
              <p className="text-slate-500 text-[11px] leading-relaxed">
                Register as a {noWorkerModal.tradeName.toLowerCase()} with your name and mobile number. You will immediately appear in this service category and receive instant SMS alerts on every customer booking!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                onClick={() => handleRegisterAsWorkerForService(noWorkerModal.tradeName)}
                className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-4 h-4" /> Register as a {noWorkerModal.tradeName}
              </button>
              <button
                onClick={() => setNoWorkerModal(null)}
                className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal with Registered Worker Details & SMS Dispatch Notification */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold text-xl"
            >
              <X className="w-5 h-5" />
            </button>

            {!bookingSuccess ? (
              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-6 h-6 text-blue-600" />
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">Schedule Service</h3>
                    <p className="text-xs text-slate-500">{modalTitle} in {currentLocation.city}</p>
                  </div>
                </div>

                {/* Assigned Worker Info banner */}
                {assignedWorker && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-xl shrink-0">
                        {assignedWorker.avatar}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{assignedWorker.name}</div>
                        <div className="text-[11px] text-blue-600 font-semibold">{assignedWorker.role}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-black text-slate-900">${assignedWorker.rate}/hr</div>
                      <div className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                        <MessageSquare className="w-3 h-3" /> SMS Active
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Your Full Name</label>
                  <div className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200">
                    <User className="w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      required 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your real full name" 
                      className="w-full text-sm outline-none bg-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Your Mobile Phone Number</label>
                  <div className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200">
                    <Phone className="w-4 h-4 text-slate-400" />
                    <input 
                      type="tel" 
                      required 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter your phone number" 
                      className="w-full text-sm outline-none bg-transparent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Date</label>
                    <input 
                      type="date" 
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full p-2.5 text-sm rounded-lg border border-slate-200 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Time Slot</label>
                    <select 
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full p-2.5 text-sm rounded-lg border border-slate-200 outline-none"
                    >
                      <option>09:00 AM - 11:00 AM</option>
                      <option>11:00 AM - 01:00 PM</option>
                      <option>02:00 PM - 04:00 PM</option>
                      <option>04:00 PM - 06:00 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-600">Service Address in {currentLocation.city}</label>
                    <button
                      type="button"
                      onClick={() => {
                        setModalOpen(false);
                        navigateTo("location");
                      }}
                      className="text-[11px] text-blue-600 hover:underline font-bold"
                    >
                      📍 Change Location
                    </button>
                  </div>
                  <div className="flex items-start gap-2 p-2.5 rounded-lg border border-slate-200">
                    <MapPin className="w-4 h-4 text-slate-400 mt-1" />
                    <textarea 
                      rows={2} 
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Colony, street address, house/flat # in Ongole..." 
                      className="w-full text-sm outline-none resize-none bg-transparent"
                    />
                  </div>
                </div>

                {/* Worker SMS Notice */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    When you confirm, an <strong>instant SMS notification</strong> will be dispatched to the worker's registered mobile with your booking details.
                  </span>
                </div>

                <button 
                  type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> Confirm & Send Worker Alert
                </button>
              </form>
            ) : (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto" />
                <div>
                  <h4 className="text-xl font-bold text-slate-900">Booking Confirmed!</h4>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                    Your service appointment has been scheduled for {address || currentLocation.area}.
                  </p>
                </div>

                {/* Worker Mobile SMS Confirmation Banner */}
                {assignedWorker && (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-left space-y-2">
                    <div className="flex items-center gap-2 text-emerald-900 text-xs font-bold">
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      Instant SMS Dispatched to Worker
                    </div>
                    <p className="text-xs text-emerald-800">
                      An instant dispatch SMS message has been delivered to <strong>{assignedWorker.name}</strong> at <strong>{assignedWorker.phone}</strong>.
                    </p>
                    <div className="pt-1 flex gap-2">
                      <a
                        href={`https://api.whatsapp.com/send?phone=${assignedWorker.phone.replace(/[^0-9]/g, "")}&text=${encodeURIComponent(`Hello ${assignedWorker.name}, I booked your ${modalTitle} via ServicePro for ${address}. Please confirm.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-1.5 px-3 rounded-lg bg-emerald-600 text-white text-[11px] font-bold flex items-center gap-1 hover:bg-emerald-700"
                      >
                        <Phone className="w-3 h-3" /> WhatsApp Worker
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex gap-2 justify-center pt-2">
                  <button 
                    onClick={() => {
                      setModalOpen(false);
                      navigateTo("customer");
                    }}
                    className="px-4 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700"
                  >
                    View My Bookings
                  </button>
                  <button 
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sticky Bottom Navigation Bar for Mobile - Clean Customer Experience */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 py-2 px-4 flex items-center justify-around shadow-lg">
        <button
          onClick={() => navigateTo("home")}
          className={`flex flex-col items-center gap-1 ${
            currentPage === "home" ? "text-blue-600 font-bold" : "text-slate-500"
          }`}
        >
          <HomeIcon className="w-5 h-5" />
          <span className="text-[10px]">Services</span>
        </button>

        <button
          onClick={() => navigateTo("location")}
          className={`flex flex-col items-center gap-1 ${
            currentPage === "location" ? "text-blue-600 font-bold" : "text-slate-500"
          }`}
        >
          <MapPin className="w-5 h-5" />
          <span className="text-[10px]">Location</span>
        </button>

        <button
          onClick={() => navigateTo(currentUser?.role === "worker" ? "worker" : "customer")}
          className={`flex flex-col items-center gap-1 ${
            currentPage === "customer" || currentPage === "worker" ? "text-blue-600 font-bold" : "text-slate-500"
          }`}
        >
          <ClipboardList className="w-5 h-5" />
          <span className="text-[10px]">{currentUser?.role === "worker" ? "My Jobs" : "My Bookings"}</span>
        </button>

        <button
          onClick={() => navigateTo("login")}
          className={`flex flex-col items-center gap-1 ${
            currentPage === "login" ? "text-blue-600 font-bold" : "text-slate-500"
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px]">{currentUser ? "Profile" : "Sign In"}</span>
        </button>
      </div>

      {/* Desktop Footer */}
      <footer className="mt-auto border-t border-slate-200 py-8 px-4 sm:px-6 text-center text-xs text-slate-500 bg-white hidden md:block">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 ServicePro / Daily Helper Hub. Hyperlocal Home Services in {currentLocation.city}.</p>
          <div className="flex items-center gap-5 font-medium">
            <button onClick={() => navigateTo("home")} className="hover:text-blue-600 transition-colors">
              All Services
            </button>
            <button onClick={() => navigateTo("location")} className="hover:text-blue-600 transition-colors">
              📍 Location ({currentLocation.city})
            </button>
            <button 
              onClick={() => {
                setRegistrationInitialRole("worker");
                setRegistrationInitialTrade("Plumbing & Pipe Repair");
                navigateTo("login");
              }} 
              className="hover:text-blue-600 transition-colors"
            >
              Register as Worker Partner
            </button>
            <button onClick={() => navigateTo("login")} className="hover:text-blue-600 transition-colors">
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
