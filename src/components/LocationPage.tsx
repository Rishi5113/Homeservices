import React, { useState } from "react";
import { 
  MapPin, 
  Navigation, 
  Search, 
  ArrowLeft, 
  Check, 
  Building2, 
  Home, 
  Briefcase, 
  Clock, 
  Users, 
  Edit3
} from "lucide-react";

export interface ServiceLocation {
  city: string;
  area: string;
  pincode: string;
  fullAddress?: string;
  activeHelpers: number;
  estArrivalMins: number;
}

interface LocationPageProps {
  onBack: () => void;
  onSelectLocation: (loc: ServiceLocation) => void;
  currentLocation: ServiceLocation;
}

const POPULAR_CITIES = [
  "Ongole",
  "Vijayawada",
  "Guntur",
  "Hyderabad",
  "Tirupati",
  "Visakhapatnam",
  "Bangalore",
  "Chennai",
];

const LOCALITY_DATA: Record<string, { name: string; pincode: string; helpers: number; arrival: number; desc: string }[]> = {
  Ongole: [
    { name: "Santhapet", pincode: "523001", helpers: 14, arrival: 12, desc: "Trunk Road, Santhapet Church & Market Area" },
    { name: "Lawyerpet", pincode: "523002", helpers: 11, arrival: 15, desc: "Near District Court & Collector Office" },
    { name: "Bhagyanagar", pincode: "523001", helpers: 12, arrival: 10, desc: "Bhagyanagar 1st to 5th Line, Venkateswara Colony" },
    { name: "Kurnool Road", pincode: "523002", helpers: 16, arrival: 15, desc: "Near RIMS Government Hospital & Bypass" },
    { name: "Trunk Road", pincode: "523001", helpers: 15, arrival: 10, desc: "Gandhi Park, RTC Bus Stand, Old Bustand Area" },
    { name: "Mangamuru Road", pincode: "523002", helpers: 10, arrival: 18, desc: "Near Venkateswara Swamy Temple & Bypass" },
    { name: "Housing Board Colony", pincode: "523002", helpers: 9, arrival: 15, desc: "A.P. Housing Board Quarters, Anjaiah Road" },
    { name: "Kothapatnam Road", pincode: "523001", helpers: 13, arrival: 15, desc: "Railway Station Road, Nehru Nagar" },
    { name: "Gopal Nagar", pincode: "523001", helpers: 8, arrival: 16, desc: "Near South Bypass & Master Canteen" },
    { name: "Prakasam Bhavan Area", pincode: "523002", helpers: 12, arrival: 14, desc: "Collectorate, SP Office & Police Line" },
  ],
  Vijayawada: [
    { name: "Benz Circle", pincode: "520010", helpers: 22, arrival: 15, desc: "MG Road, Bandar Road" },
    { name: "Governorpet", pincode: "520002", helpers: 18, arrival: 12, desc: "Prakasam Barrage, Eluru Road" },
    { name: "Bhavanipuram", pincode: "520012", helpers: 14, arrival: 20, desc: "Near Swathi Theatre, Krishna River" },
    { name: "Moghalrajpuram", pincode: "520010", helpers: 16, arrival: 15, desc: "Siddhartha College Area" },
  ],
  Guntur: [
    { name: "Arundelpet", pincode: "522002", helpers: 19, arrival: 12, desc: "Main Commercial Center, 1st to 14th Line" },
    { name: "Brodipet", pincode: "522002", helpers: 18, arrival: 12, desc: "Near Lodge Center, SVN Colony" },
    { name: "Kothapet", pincode: "522001", helpers: 15, arrival: 15, desc: "RTC Bus Stand, Market Area" },
  ],
  Hyderabad: [
    { name: "HITEC City / Madhapur", pincode: "500081", helpers: 24, arrival: 15, desc: "Cyber Towers, Inorbit Mall Area" },
    { name: "Gachibowli", pincode: "500032", helpers: 20, arrival: 15, desc: "Financial District, DLF Cyber City" },
    { name: "Kukatpally / KPHB", pincode: "500072", helpers: 19, arrival: 18, desc: "KPHB Colony Phase 1-6" },
    { name: "Banjara Hills", pincode: "500034", helpers: 14, arrival: 20, desc: "Road No. 1 to 12" },
  ],
  Tirupati: [
    { name: "Alipiri Bypass", pincode: "517507", helpers: 14, arrival: 15, desc: "Foot of Tirumala Hills" },
    { name: "Bhavani Nagar", pincode: "517501", helpers: 12, arrival: 12, desc: "Near Bus Station, Korlagunta" },
    { name: "Renigunta Road", pincode: "517501", helpers: 15, arrival: 18, desc: "Near Railway Junction" },
  ],
  Visakhapatnam: [
    { name: "MVP Colony", pincode: "530017", helpers: 20, arrival: 15, desc: "Sectors 1-12, Beach Road" },
    { name: "Gajuwaka", pincode: "530026", helpers: 18, arrival: 18, desc: "Industrial Corridor & Steel Plant" },
    { name: "Dwaraka Nagar", pincode: "530016", helpers: 16, arrival: 12, desc: "RTC Complex, Diamond Park" },
  ],
  Bangalore: [
    { name: "Koramangala", pincode: "560034", helpers: 18, arrival: 15, desc: "Sectors 1-8, 80ft Road" },
    { name: "Indiranagar", pincode: "560038", helpers: 14, arrival: 20, desc: "100ft Road, CMH Road" },
    { name: "Whitefield", pincode: "560066", helpers: 22, arrival: 25, desc: "ITPL, Hope Farm" },
  ],
  Chennai: [
    { name: "T. Nagar", pincode: "600017", helpers: 14, arrival: 15, desc: "Panagal Park, Usman Road" },
    { name: "OMR (Thoraipakkam)", pincode: "600097", helpers: 19, arrival: 18, desc: "IT Highway Corridor" },
  ],
};

export const LocationPage: React.FC<LocationPageProps> = ({
  onBack,
  onSelectLocation,
  currentLocation,
}) => {
  const [selectedCity, setSelectedCity] = useState<string>(currentLocation.city || "Ongole");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Custom Exact Address State
  const [customCity, setCustomCity] = useState<string>(currentLocation.city || "Ongole");
  const [customArea, setCustomArea] = useState<string>(currentLocation.area || "Santhapet");
  const [customStreet, setCustomStreet] = useState<string>(currentLocation.fullAddress || "Trunk Road, Santhapet, Ongole - 523001");
  const [customPincode, setCustomPincode] = useState<string>(currentLocation.pincode || "523001");
  
  // Detection State
  const [detectingLocation, setDetectingLocation] = useState<boolean>(false);
  const [detectionMessage, setDetectionMessage] = useState<string | null>(null);

  // Saved Addresses
  const [savedAddresses, setSavedAddresses] = useState([
    {
      id: "addr-ongole-1",
      tag: "Home",
      icon: Home,
      city: "Ongole",
      area: "Santhapet",
      fullAddress: "Flat 202, Trunk Road, Santhapet, Ongole, Andhra Pradesh - 523001",
      pincode: "523001",
      helpers: 14,
      arrival: 12,
    },
    {
      id: "addr-ongole-2",
      tag: "Office",
      icon: Briefcase,
      city: "Ongole",
      area: "Lawyerpet",
      fullAddress: "Near District Court Complex, Lawyerpet, Ongole, Andhra Pradesh - 523002",
      pincode: "523002",
      helpers: 11,
      arrival: 15,
    },
  ]);

  const localitiesForCity = LOCALITY_DATA[selectedCity] || [
    { name: `${selectedCity} Central`, pincode: "523001", helpers: 12, arrival: 15, desc: "Main town & commercial area" },
    { name: `${selectedCity} North`, pincode: "523001", helpers: 10, arrival: 18, desc: "North service zone" },
    { name: `${selectedCity} South`, pincode: "523002", helpers: 11, arrival: 15, desc: "South service zone" },
  ];

  const filteredLocalities = localitiesForCity.filter(
    (loc) =>
      loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.pincode.includes(searchQuery) ||
      loc.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // GPS Geolocation with reverse geocode lookup & automatic fallback to Ongole
  const handleDetectGPS = () => {
    setDetectingLocation(true);
    setDetectionMessage(null);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          let detectedCity = "Ongole";
          let detectedArea = "Santhapet / Trunk Road";
          let detectedPincode = "523001";
          let detectedFull = `Lat ${lat.toFixed(4)}, Lng ${lng.toFixed(4)} • Ongole, Andhra Pradesh - 523001`;

          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, {
              headers: { 'Accept': 'application/json' }
            });
            if (res.ok) {
              const data = await res.json();
              const addr = data.address || {};
              detectedCity = addr.city || addr.town || addr.county || addr.state_district || "Ongole";
              detectedArea = addr.suburb || addr.neighbourhood || addr.residential || addr.road || "Central Area";
              detectedPincode = addr.postcode || "523001";
              detectedFull = data.display_name || `${detectedArea}, ${detectedCity} - ${detectedPincode}`;
            }
          } catch {
            // If offline, use coordinates
          }

          setDetectingLocation(false);
          const detected: ServiceLocation = {
            city: detectedCity,
            area: detectedArea,
            pincode: detectedPincode,
            fullAddress: detectedFull,
            activeHelpers: 14,
            estArrivalMins: 15,
          };

          setSelectedCity(detectedCity);
          setCustomCity(detectedCity);
          setCustomArea(detectedArea);
          setCustomStreet(detectedFull);
          setCustomPincode(detectedPincode);
          setDetectionMessage(`✓ Current Location Detected: ${detectedArea}, ${detectedCity} (${detectedPincode})`);
          onSelectLocation(detected);
        },
        () => {
          setDetectingLocation(false);
          // Set to Ongole directly
          const detected: ServiceLocation = {
            city: "Ongole",
            area: "Santhapet / Trunk Road",
            pincode: "523001",
            fullAddress: "Trunk Road, Santhapet, Ongole, Andhra Pradesh - 523001",
            activeHelpers: 14,
            estArrivalMins: 12,
          };
          setSelectedCity("Ongole");
          setCustomCity("Ongole");
          setCustomArea("Santhapet / Trunk Road");
          setCustomPincode("523001");
          setCustomStreet("Trunk Road, Santhapet, Ongole, Andhra Pradesh - 523001");
          setDetectionMessage("Set to Ongole, Andhra Pradesh (523001). You can also customize your colony below.");
          onSelectLocation(detected);
        },
        { timeout: 6000, enableHighAccuracy: true }
      );
    } else {
      setDetectingLocation(false);
      setDetectionMessage("Location sensor unavailable. Switched to Ongole.");
    }
  };

  const handleApplyCustomAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCity.trim() || !customArea.trim()) {
      alert("Please enter both City and Area.");
      return;
    }

    const newLoc: ServiceLocation = {
      city: customCity.trim(),
      area: customArea.trim(),
      pincode: customPincode.trim() || "523001",
      fullAddress: customStreet.trim() 
        ? `${customStreet.trim()}, ${customArea.trim()}, ${customCity.trim()} - ${customPincode.trim()}`
        : `${customArea.trim()}, ${customCity.trim()}`,
      activeHelpers: 14,
      estArrivalMins: 15,
    };

    onSelectLocation(newLoc);
    onBack();
  };

  const handlePickLocality = (loc: { name: string; pincode: string; helpers: number; arrival: number }) => {
    const locObj: ServiceLocation = {
      city: selectedCity,
      area: loc.name,
      pincode: loc.pincode,
      fullAddress: `${loc.name}, ${selectedCity}, Andhra Pradesh - ${loc.pincode}`,
      activeHelpers: loc.helpers,
      estArrivalMins: loc.arrival,
    };
    onSelectLocation(locObj);
    onBack();
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-700 hover:text-blue-600 font-bold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Services
        </button>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700">
          <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span className="truncate max-w-[200px]">
            Active: <strong>{currentLocation.area}, {currentLocation.city}</strong>
          </span>
        </div>
      </div>

      {/* Main Location Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 rounded-3xl p-5 sm:p-8 text-white shadow-xl">
        <div className="max-w-3xl space-y-3">
          <span className="text-xs uppercase font-extrabold tracking-widest text-blue-200">
            Current Service Location: {currentLocation.city}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black">
            Service Location: {currentLocation.city}, Andhra Pradesh
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
            Now serving in <strong>Ongole</strong> (Santhapet, Lawyerpet, Bhagyanagar, Kurnool Road, Trunk Road) and surrounding areas. Detect your exact device GPS or select your neighborhood below.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              onClick={handleDetectGPS}
              disabled={detectingLocation}
              className="px-4 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-bold text-xs shadow-md flex items-center gap-2 transition-all transform active:scale-95"
            >
              <Navigation className={`w-4 h-4 text-blue-600 ${detectingLocation ? "animate-spin" : ""}`} />
              {detectingLocation ? "Detecting GPS Sensor..." : "Detect Current Location (GPS)"}
            </button>
            <button
              onClick={() => {
                setSelectedCity("Ongole");
                setCustomCity("Ongole");
                setCustomArea("Santhapet");
                setCustomPincode("523001");
                setCustomStreet("Trunk Road, Santhapet, Ongole - 523001");
                onSelectLocation({
                  city: "Ongole",
                  area: "Santhapet",
                  pincode: "523001",
                  fullAddress: "Trunk Road, Santhapet, Ongole - 523001",
                  activeHelpers: 14,
                  estArrivalMins: 12,
                });
                setDetectionMessage("Set to Ongole (Santhapet, Trunk Road - 523001)");
              }}
              className="px-4 py-2.5 rounded-xl bg-blue-500/30 hover:bg-blue-500/50 text-white font-bold text-xs border border-white/20 flex items-center gap-2 transition-all"
            >
              📍 Set to Ongole Town (523001)
            </button>
          </div>

          {detectionMessage && (
            <div className="mt-2 p-3 bg-white/10 backdrop-blur-md rounded-xl text-xs font-semibold border border-white/20">
              {detectionMessage}
            </div>
          )}
        </div>
      </div>

      {/* Manual Custom Address Entry Form */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Edit3 className="w-5 h-5 text-blue-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900">Your Exact Street & Colony Address in {selectedCity}</h2>
            <p className="text-xs text-slate-500">Edit or enter your house/flat number, colony, and street in Ongole</p>
          </div>
        </div>

        <form onSubmit={handleApplyCustomAddress} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">City</label>
            <input
              type="text"
              required
              placeholder="e.g. Ongole"
              value={customCity}
              onChange={(e) => setCustomCity(e.target.value)}
              className="w-full p-2.5 text-xs bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-blue-600 focus:bg-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Area / Colony</label>
            <input
              type="text"
              required
              placeholder="e.g. Santhapet, Lawyerpet, Bhagyanagar"
              value={customArea}
              onChange={(e) => setCustomArea(e.target.value)}
              className="w-full p-2.5 text-xs bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-blue-600 focus:bg-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Flat / House / Street</label>
            <input
              type="text"
              placeholder="House #, Street name, landmark"
              value={customStreet}
              onChange={(e) => setCustomStreet(e.target.value)}
              className="w-full p-2.5 text-xs bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-blue-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Pincode</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="523001"
                value={customPincode}
                onChange={(e) => setCustomPincode(e.target.value)}
                className="w-full p-2.5 text-xs bg-slate-50 rounded-xl border border-slate-200 outline-none focus:border-blue-600 focus:bg-white font-semibold"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all shrink-0"
              >
                Apply Location
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Select Operating City (Ongole is the FIRST option) */}
      <div className="space-y-3">
        <label className="block text-xs font-bold text-slate-700 uppercase">
          Select City (Andhra Pradesh & Nearby)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
          {POPULAR_CITIES.map((c) => {
            const isSelected = selectedCity.toLowerCase() === c.toLowerCase();
            return (
              <button
                key={c}
                onClick={() => {
                  setSelectedCity(c);
                  setCustomCity(c);
                  setSearchQuery("");
                }}
                className={`p-2.5 rounded-xl border text-center transition-all text-xs font-bold ${
                  isSelected
                    ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 ring-2 ring-blue-300"
                    : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
                }`}
              >
                {c === "Ongole" ? "📍 Ongole" : c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Localities in Selected City (Shows Ongole Areas by default!) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Popular Localities in {selectedCity}
            </h2>
            <p className="text-xs text-slate-500">Tap your neighborhood in {selectedCity} to set as active location</p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search area (e.g. Santhapet, 523001)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white rounded-xl border border-slate-200 outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {filteredLocalities.map((loc) => {
            const isCurrent = currentLocation.area === loc.name && currentLocation.city === selectedCity;
            return (
              <div
                key={loc.name}
                onClick={() => handlePickLocality(loc)}
                className={`bg-white rounded-2xl border p-4 cursor-pointer transition-all hover:shadow-md flex flex-col justify-between group ${
                  isCurrent ? "border-blue-600 ring-2 ring-blue-500/20 bg-blue-50/20" : "border-slate-200 hover:border-blue-400"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs group-hover:scale-105 transition-transform">
                      <MapPin className="w-4 h-4" />
                    </div>
                    {isCurrent ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white flex items-center gap-1">
                        <Check className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                        {loc.pincode}
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-sm text-slate-900">{loc.name}</h3>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{loc.desc}</p>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-emerald-600 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {loc.helpers} helpers
                  </span>
                  <span className="text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-blue-600" /> ~{loc.arrival} min
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Saved Addresses Section for Ongole */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-base text-slate-900">Saved Addresses in Ongole</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {savedAddresses.map((addr) => {
            const Icon = addr.icon;
            const isMatch = currentLocation.area === addr.area && currentLocation.city === addr.city;
            return (
              <div
                key={addr.id}
                onClick={() => {
                  onSelectLocation({
                    city: addr.city,
                    area: addr.area,
                    pincode: addr.pincode,
                    fullAddress: addr.fullAddress,
                    activeHelpers: addr.helpers,
                    estArrivalMins: addr.arrival,
                  });
                  onBack();
                }}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                  isMatch
                    ? "border-blue-600 bg-blue-50/40 shadow-sm"
                    : "border-slate-200 hover:border-blue-300 hover:bg-slate-50/50"
                }`}
              >
                <div className={`p-2.5 rounded-xl ${isMatch ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{addr.tag}</span>
                    {isMatch && <span className="text-[10px] font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">Active</span>}
                  </div>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5">{addr.area}, {addr.city}</p>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">{addr.fullAddress}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
