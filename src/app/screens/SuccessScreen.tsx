import { useState } from "react";
import { motion } from "motion/react";
import { 
  CheckCircle2, 
  MapPin, 
  Clock, 
  Calendar, 
  ChevronRight,
  Share2,
  Download,
  Navigation,
  LogOut
} from "lucide-react";
import { api } from "../utils/api";

interface SuccessScreenProps {
  parking: any;
  parkedCarData?: any;
  onDone: () => void;
}

export function SuccessScreen({ parking, parkedCarData, onDone }: SuccessScreenProps) {
  const [isExiting, setIsExiting] = useState(false);
  const [hasExited, setHasExited] = useState(false);

  const spotLabel = parkedCarData?.spotNumber || "B-12";
  const plateLabel = parkedCarData?.plateNumber || "N/A";
  
  // Calculate duration display
  const getDurationDisplay = () => {
    if (!parkedCarData?.entryTime || !parkedCarData?.expectedExitTime) return "2 Hours";
    const entry = new Date(parkedCarData.entryTime);
    const exit = new Date(parkedCarData.expectedExitTime);
    const diffMs = exit.getTime() - entry.getTime();
    const hours = Math.floor(diffMs / 3600000);
    const mins = Math.floor((diffMs % 3600000) / 60000);
    if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
    if (hours > 0) return `${hours} Hour${hours > 1 ? "s" : ""}`;
    return `${mins} Min${mins > 1 ? "s" : ""}`;
  };

  const getExitTimeDisplay = () => {
    if (!parkedCarData?.expectedExitTime) return "";
    const exit = new Date(parkedCarData.expectedExitTime);
    return exit.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Handle exit car
  const handleExitCar = async () => {
    if (!parkedCarData?.carId) {
      onDone();
      return;
    }

    setIsExiting(true);
    try {
      await api.exitCar(parkedCarData.carId);
      setHasExited(true);
      // Wait briefly so user sees the "exited" state
      setTimeout(() => {
        onDone();
      }, 1500);
    } catch (err: any) {
      console.error("Failed to exit car:", err);
      alert("Failed to exit car: " + err.message);
    } finally {
      setIsExiting(false);
    }
  };

  return (
    <div className="relative h-screen w-full bg-[#050608] overflow-hidden flex flex-col p-8 items-center justify-center">
      {/* Celebration Background */}
      <div className="absolute inset-0 futuristic-grid opacity-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Success Icon */}
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", damping: 12 }}
        className={`relative z-10 w-32 h-32 rounded-[40px] ${hasExited ? "bg-blue-500" : "bg-emerald-500"} flex items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.4)] mb-12`}
      >
        {hasExited ? (
          <LogOut className="w-16 h-16 text-black" />
        ) : (
          <CheckCircle2 className="w-16 h-16 text-black" />
        )}
      </motion.div>

      {/* Content */}
      <div className="relative z-10 text-center mb-8 sm:mb-12">
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-3xl sm:text-4xl font-black font-orbitron text-white mb-3 sm:mb-4 tracking-tighter leading-tight"
        >
          {hasExited ? (
            <>
              CAR <br />
              <span className="text-blue-400">EXITED</span>
            </>
          ) : (
            <>
              PARKING <br />
              <span className="text-emerald-400">CONFIRMED</span>
            </>
          )}
        </motion.h1>
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-gray-400 text-sm sm:text-base font-light"
        >
          {hasExited ? "Spot freed. Thank you!" : "Your spot is ready and waiting."}
        </motion.p>
      </div>

      {/* Booking Summary Card */}
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="relative z-10 w-full max-w-sm glass rounded-[32px] sm:rounded-[40px] border-white/5 p-6 sm:p-8 mb-8 sm:mb-12"
      >
        <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8">
           <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white/5 flex items-center justify-center">
              <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400" />
           </div>
           <div>
              <h3 className="font-orbitron font-black text-white text-sm sm:text-base">{parking.name}</h3>
              <p className="text-[8px] sm:text-[10px] text-gray-500 uppercase font-bold tracking-widest">Spot {spotLabel} · Level 02</p>
           </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
           <div className="space-y-1">
              <span className="text-[8px] text-gray-600 uppercase font-bold tracking-widest block">Plate</span>
              <div className="flex items-center gap-2">
                 <span className="text-xs sm:text-sm font-bold font-orbitron text-white">{plateLabel}</span>
              </div>
           </div>
           <div className="space-y-1">
              <span className="text-[8px] text-gray-600 uppercase font-bold tracking-widest block">Duration</span>
              <div className="flex items-center gap-2">
                 <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-400/50" />
                 <span className="text-xs sm:text-sm font-bold font-orbitron text-white">{getDurationDisplay()}</span>
              </div>
           </div>
        </div>

        {parkedCarData?.expectedExitTime && (
          <div className="mb-6 sm:mb-8 p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-[8px] text-gray-600 uppercase font-bold tracking-widest block mb-1">Expected Exit</span>
            <span className="text-sm font-bold font-orbitron text-cyan-400">{getExitTimeDisplay()}</span>
          </div>
        )}

        <div className="w-full h-px bg-white/5 mb-6 sm:mb-8" />

        <div className="flex justify-between items-center">
           <button className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl glass border-white/5 flex items-center justify-center">
                 <Download className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
              </div>
              <span className="text-[8px] text-gray-600 uppercase font-bold">Ticket</span>
           </button>
           <button className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl glass border-white/5 flex items-center justify-center">
                 <Share2 className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
              </div>
              <span className="text-[8px] text-gray-600 uppercase font-bold">Share</span>
           </button>
           <button className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl glass border-white/5 flex items-center justify-center">
                 <Navigation className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-400" />
              </div>
              <span className="text-[8px] text-gray-600 uppercase font-bold">Map</span>
           </button>
        </div>
      </motion.div>

      {/* Actions */}
      <div className="relative z-10 w-full max-w-sm space-y-3">
        {/* Exit Car Button */}
        {!hasExited && parkedCarData?.carId && (
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.45 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleExitCar}
            disabled={isExiting}
            className="w-full py-4 sm:py-5 bg-red-500/20 text-red-400 border border-red-500/30 font-black font-orbitron text-[10px] sm:text-sm rounded-2xl sm:rounded-3xl flex items-center justify-center gap-3 hover:bg-red-500/30 transition-colors"
          >
            {isExiting ? (
              <>
                <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                EXITING...
              </>
            ) : (
              <>
                <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
                EXIT CAR
              </>
            )}
          </motion.button>
        )}

        {/* Back to Home */}
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onDone}
          className="w-full py-4 sm:py-5 bg-white text-black font-black font-orbitron text-[10px] sm:text-sm rounded-2xl sm:rounded-3xl flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(255,255,255,0.1)]"
        >
          BACK TO HOME
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </motion.button>
      </div>
    </div>
  );
}
