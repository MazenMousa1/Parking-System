import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  ChevronLeft, 
  Clock, 
  MapPin, 
  Calendar, 
  ArrowRight,
  MoreHorizontal,
  Navigation,
  RotateCcw,
  Car,
  Timer,
  LogOut
} from "lucide-react";
import { api, SpotData } from "../utils/api";

interface HistoryPageProps {
  onBack: () => void;
}

interface ActiveCar {
  id: number;
  plateNumber: string;
  entryTime: string;
  expectedExitTime: string;
  spotId: number;
  spotNumber: string;
  status: string;
}

export function HistoryPage({ onBack }: HistoryPageProps) {
  const [nextExitCar, setNextExitCar] = useState<ActiveCar | null>(null);
  const [spotStats, setSpotStats] = useState({ available: 0, occupied: 0, total: 59 });
  const [loading, setLoading] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load next exit and spot stats in parallel
      const [nextExitData, spotsData] = await Promise.all([
        api.getNextExit(),
        api.getSpots(),
      ]);

      if (nextExitData.car) {
        setNextExitCar(nextExitData.car);
      } else {
        setNextExitCar(null);
      }

      const available = spotsData.filter((s: SpotData) => s.status === "available").length;
      const occupied = spotsData.filter((s: SpotData) => s.status === "occupied").length;
      setSpotStats({ available, occupied, total: spotsData.length });
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExitCar = async () => {
    if (!nextExitCar) return;
    setIsExiting(true);
    try {
      await api.exitCar(nextExitCar.id);
      // Reload data after exit
      await loadData();
    } catch (err: any) {
      console.error("Failed to exit car:", err);
      alert("Failed to exit car: " + err.message);
    } finally {
      setIsExiting(false);
    }
  };

  const getRemainingTime = () => {
    if (!nextExitCar) return "00:00:00";
    const now = new Date();
    const exit = new Date(nextExitCar.expectedExitTime);
    const diff = exit.getTime() - now.getTime();
    if (diff <= 0) return "OVERTIME";
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const occupancyPercent = spotStats.total > 0 ? Math.round((spotStats.occupied / spotStats.total) * 100) : 0;

  return (
    <div className="relative h-screen w-full bg-[#050608] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-8 pt-12 flex items-center justify-between relative z-10">
        <button 
          onClick={onBack}
          className="w-12 h-12 glass rounded-2xl border-white/5 flex items-center justify-center"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-xl font-black font-orbitron text-white tracking-widest">ACTIVITY</h1>
        <button 
          onClick={loadData}
          className="w-12 h-12 glass rounded-2xl border-white/5 flex items-center justify-center"
        >
          <RotateCcw className="w-6 h-6 text-gray-500" />
        </button>
      </div>

      <div className="flex-1 overflow-auto p-8 pt-4 space-y-6 relative z-10 pb-32">
        {/* Garage Status Section */}
        <div className="mb-6">
          <h2 className="text-[10px] text-gray-600 font-bold uppercase tracking-[0.4em] mb-4">Garage Status</h2>
          <div className="glass rounded-[32px] p-6 border-white/5">
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center">
                <div className="text-2xl font-black font-orbitron text-emerald-400">{spotStats.available}</div>
                <div className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mt-1">Available</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black font-orbitron text-red-400">{spotStats.occupied}</div>
                <div className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mt-1">Occupied</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black font-orbitron text-white">{spotStats.total}</div>
                <div className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mt-1">Total</div>
              </div>
            </div>
            <div className="h-2 w-full bg-white/5 rounded-full flex overflow-hidden">
              <div className="h-full bg-red-500 transition-all duration-500" style={{ width: `${occupancyPercent}%` }} />
              <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${100 - occupancyPercent}%` }} />
            </div>
            <div className="flex justify-between mt-2 text-[8px] font-bold text-gray-600 uppercase tracking-widest">
              <span>Occupied {occupancyPercent}%</span>
              <span>Available {100 - occupancyPercent}%</span>
            </div>
            {spotStats.available === 0 && (
              <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
                <span className="text-xs font-black font-orbitron text-red-400">🚫 GARAGE FULL</span>
              </div>
            )}
          </div>
        </div>

        {/* Next Exit Section */}
        <div className="mb-10">
          <h2 className="text-[10px] text-gray-600 font-bold uppercase tracking-[0.4em] mb-4">Next Exit</h2>
          {loading ? (
            <div className="glass rounded-[32px] p-6 border-white/5 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : nextExitCar ? (
            <div className="glass rounded-[32px] p-6 border-cyan-500/30 bg-cyan-500/5 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4">
                  <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
               </div>
               <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500 flex items-center justify-center">
                     <Car className="w-5 h-5 text-black" />
                  </div>
                  <div>
                     <h3 className="font-orbitron font-black text-white">{nextExitCar.plateNumber}</h3>
                     <p className="text-[8px] text-cyan-400 font-bold uppercase tracking-widest">Parked · Spot {nextExitCar.spotNumber}</p>
                  </div>
               </div>
               <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mb-1">Time Remaining</div>
                    <div className="text-2xl font-black font-orbitron text-white">{getRemainingTime()}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[8px] text-gray-500 uppercase font-bold tracking-widest mb-1">Exit At</div>
                    <div className="text-sm font-bold font-orbitron text-cyan-400">
                      {new Date(nextExitCar.expectedExitTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
               </div>
               <motion.button 
                 whileHover={{ scale: 1.02 }}
                 whileTap={{ scale: 0.98 }}
                 onClick={handleExitCar}
                 disabled={isExiting}
                 className="w-full px-4 py-3 bg-white text-black text-[10px] font-black font-orbitron rounded-xl flex items-center justify-center gap-2"
               >
                 {isExiting ? (
                   <>
                     <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                     EXITING...
                   </>
                 ) : (
                   <>
                     <LogOut className="w-4 h-4" />
                     EXIT THIS CAR
                   </>
                 )}
               </motion.button>
            </div>
          ) : (
            <div className="glass rounded-[32px] p-6 border-white/5 text-center">
              <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-3">
                <Car className="w-6 h-6 text-gray-600" />
              </div>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">No cars currently parked</p>
            </div>
          )}
        </div>
      </div>

      {/* Decorative Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute inset-0 futuristic-grid opacity-5" />
    </div>
  );
}
