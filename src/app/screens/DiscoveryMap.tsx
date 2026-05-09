import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MapPin, 
  Navigation, 
  Star, 
  Clock, 
  Search, 
  Menu, 
  User,
  Zap,
  ChevronRight
} from "lucide-react";

interface DiscoveryMapProps {
  onSelectParking: (parking: any) => void;
  onOpenHistory: () => void;
}

const NEARBY_PARKING = [
  {
    id: "p1",
    name: "Central Plaza Parking",
    available: 12,
    total: 100,
    price: 4.5,
    distance: "0.2 km",
    eta: "2 min",
    rating: 4.8,
    lat: 150,
    lng: 200,
    isBest: true,
    tags: ["Secure", "Fast Charging"]
  },
  {
    id: "p2",
    name: "North Star Garage",
    available: 5,
    total: 50,
    price: 3.0,
    distance: "0.8 km",
    eta: "6 min",
    rating: 4.2,
    lat: 400,
    lng: 600,
    tags: ["Budget"]
  },
  {
    id: "p3",
    name: "City Hall Underground",
    available: 24,
    total: 200,
    price: 5.5,
    distance: "1.2 km",
    eta: "9 min",
    rating: 4.9,
    lat: 300,
    lng: 100,
    tags: ["Premium", "Valet"]
  }
];

export function DiscoveryMap({ onSelectParking, onOpenHistory }: DiscoveryMapProps) {
  const [selectedId, setSelectedId] = useState(NEARBY_PARKING[0].id);

  return (
    <div className="relative h-screen w-full bg-[#08090b] overflow-hidden">
      {/* Mock Map Background */}
      <div className="absolute inset-0 futuristic-grid opacity-30 scale-150" />
      
      {/* SVG Map Layer */}
      <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" viewBox="0 0 1000 1000">
         <path d="M 0 300 Q 500 200 1000 300" stroke="#00f2ff" strokeWidth="2" fill="none" strokeDasharray="10 10" />
         <path d="M 200 0 Q 300 500 200 1000" stroke="#00f2ff" strokeWidth="2" fill="none" strokeDasharray="10 10" />
         <circle cx="500" cy="500" r="100" fill="rgba(0, 242, 255, 0.05)" stroke="rgba(0, 242, 255, 0.2)" strokeWidth="1" />
      </svg>

      {/* Map Markers */}
      {NEARBY_PARKING.map((parking) => (
        <motion.button
          key={parking.id}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          onClick={() => setSelectedId(parking.id)}
          className={`absolute transition-all duration-500 transform -translate-x-1/2 -translate-y-1/2`}
          style={{ top: `${parking.lat}px`, left: `${parking.lng}px` }}
        >
          <div className={`relative flex flex-col items-center`}>
            <div className={`
              w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300
              ${selectedId === parking.id ? "bg-cyan-500 scale-125 shadow-[0_0_20px_rgba(0,242,255,0.6)]" : "glass border-white/10 text-cyan-400"}
            `}>
              <MapPin className={`w-6 h-6 ${selectedId === parking.id ? "text-black" : "text-cyan-400"}`} />
            </div>
            {selectedId === parking.id && (
              <motion.div 
                layoutId="marker-info"
                className="absolute -bottom-10 whitespace-nowrap bg-cyan-500 text-black px-2 py-1 rounded text-[10px] font-black font-orbitron"
              >
                ${parking.price}/hr
              </motion.div>
            )}
          </div>
        </motion.button>
      ))}

      {/* User Location Marker */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="relative">
          <div className="w-12 h-12 bg-white/20 rounded-full animate-ping absolute inset-0" />
          <div className="w-12 h-12 bg-white/10 border border-white/50 rounded-full flex items-center justify-center relative backdrop-blur-sm">
            <div className="w-4 h-4 bg-white rounded-full shadow-[0_0_10px_white]" />
          </div>
        </div>
      </div>

      {/* Floating Header */}
      <div className="absolute top-4 sm:top-8 left-4 sm:left-6 right-4 sm:right-6 z-20 flex items-center gap-3 sm:gap-4">
        <button 
          onClick={onOpenHistory}
          className="w-10 h-10 sm:w-12 sm:h-12 glass rounded-xl sm:rounded-2xl flex items-center justify-center border-white/5 flex-shrink-0"
        >
          <Menu className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </button>
        <div className="flex-1 glass rounded-xl sm:rounded-2xl h-10 sm:h-12 flex items-center px-4 gap-3 border-white/5">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search for a garage..." 
            className="bg-transparent border-none focus:outline-none text-xs sm:text-sm text-white w-full"
          />
        </div>
        <button className="w-10 h-10 sm:w-12 sm:h-12 glass rounded-xl sm:rounded-2xl flex items-center justify-center border-white/5 flex-shrink-0">
          <User className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </button>
      </div>

      {/* Bottom Selection Cards */}
      <div className="absolute bottom-4 sm:bottom-10 left-0 right-0 z-20 px-4 sm:px-6 overflow-x-auto flex gap-4 no-scrollbar pb-4 scroll-smooth snap-x">
        {NEARBY_PARKING.map((parking) => (
          <motion.div
            key={parking.id}
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            onClick={() => setSelectedId(parking.id)}
            className={`
              flex-shrink-0 w-[280px] sm:w-[320px] glass rounded-3xl p-5 sm:p-6 border-white/10 cursor-pointer transition-all duration-300 snap-center
              ${selectedId === parking.id ? "border-cyan-500/50 bg-cyan-500/5 scale-[1.02]" : "hover:bg-white/5"}
            `}
          >
            {parking.isBest && (
              <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[8px] font-black uppercase mb-3 tracking-widest">
                <Zap className="w-3 h-3" /> RECOMMENDED
              </div>
            )}
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-orbitron font-black text-base sm:text-lg text-white leading-tight">{parking.name}</h3>
              <div className="flex items-center gap-1 text-yellow-400 bg-yellow-400/10 px-2 py-1 rounded-lg flex-shrink-0">
                <Star className="w-3 h-3 fill-yellow-400" />
                <span className="text-[10px] font-bold">{parking.rating}</span>
              </div>
            </div>

            <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar">
               {parking.tags.map((tag: string) => (
                  <span key={tag} className="flex-shrink-0 px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[8px] font-bold text-gray-400 uppercase tracking-widest">
                     {tag}
                  </span>
               ))}
            </div>

            <div className="grid grid-cols-3 gap-2 mb-6">
              <div className="flex flex-col">
                <span className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mb-1">Status</span>
                <span className="text-xs sm:text-sm font-bold text-emerald-400 font-mono">{parking.available}/{parking.total}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mb-1">Price</span>
                <span className="text-xs sm:text-sm font-bold text-white font-mono">${parking.price}/hr</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mb-1">ETA</span>
                <span className="text-xs sm:text-sm font-bold text-cyan-400 font-mono">{parking.eta}</span>
              </div>
            </div>

            <button 
              onClick={(e) => {
                e.stopPropagation();
                onSelectParking(parking);
              }}
              className="w-full py-4 bg-cyan-500 text-black font-black font-orbitron text-[10px] sm:text-xs rounded-2xl flex items-center justify-center gap-2 hover:bg-cyan-400 transition-colors shadow-lg"
            >
              <Navigation className="w-4 h-4" />
              NAVIGATE TO PARKING
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
