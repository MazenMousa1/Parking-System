import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ChevronLeft, 
  MapPin, 
  Navigation, 
  Clock, 
  Compass, 
  Mic, 
  Settings,
  Zap,
  ArrowUp,
  X,
  Car,
  Timer,
  Plus
} from "lucide-react";

interface GPSNavigationProps {
  parking: any;
  onArrived: (details: { plateNumber: string; durationMinutes: number }) => void;
  onCancel: () => void;
}

export function GPSNavigation({ parking, onArrived, onCancel }: GPSNavigationProps) {
  const [showCarForm, setShowCarForm] = useState(false);
  const [plateNumber, setPlateNumber] = useState("");
  const [durHours, setDurHours] = useState("1");
  const [durMins, setDurMins] = useState("0");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleArrivedClick = () => {
    setShowCarForm(true);
  };

  const handleSubmitCar = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!plateNumber.trim()) errs.plate = "Plate number is required";
    const dh = parseInt(durHours, 10) || 0;
    const dm = parseInt(durMins, 10) || 0;
    const totalMin = dh * 60 + dm;
    if (totalMin < 1) errs.duration = "Duration must be at least 1 minute";
    if (totalMin > 24 * 60) errs.duration = "Duration cannot exceed 24 hours";

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    onArrived({
      plateNumber: plateNumber.trim().toUpperCase(),
      durationMinutes: totalMin,
    });
  };

  const inputClass =
    "w-full bg-[#0d0d14] border border-white/10 rounded-lg px-3 py-2.5 text-white outline-none focus:border-cyan-500 focus:shadow-[0_0_0_2px_rgba(0,242,255,0.15)] transition-all duration-200 placeholder-gray-600";
  const labelClass =
    "text-xs text-gray-400 uppercase tracking-widest mb-1 block";

  return (
    <div className="relative h-screen w-full bg-[#050608] overflow-hidden flex flex-col">
      {/* 3D Map Simulation Layer */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[#08090b] futuristic-grid opacity-40 transform-gpu rotate-x-60 scale-150 origin-bottom" />
        {/* Animated Route Line */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1000 1000">
          <motion.path 
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 3, ease: "linear", repeat: Infinity }}
            d="M 500 1000 L 500 500 L 700 500 L 700 200" 
            stroke="#00f2ff" 
            strokeWidth="10" 
            fill="none" 
            strokeLinecap="round" 
            className="opacity-50 blur-[5px]"
          />
          <motion.path 
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 3, ease: "linear", repeat: Infinity }}
            d="M 500 1000 L 500 500 L 700 500 L 700 200" 
            stroke="#00f2ff" 
            strokeWidth="4" 
            fill="none" 
            strokeLinecap="round" 
          />
        </svg>
      </div>

      {/* Top Directions Banner */}
      <motion.div 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="relative z-10 w-full p-4 sm:p-6 pt-10 sm:pt-12"
      >
        <div className="glass rounded-[24px] sm:rounded-[32px] p-5 sm:p-8 border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <div className="flex items-start gap-4 sm:gap-6">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-cyan-500 flex items-center justify-center flex-shrink-0 shadow-[0_0_20px_rgba(0,242,255,0.4)]">
              <ArrowUp className="w-6 h-6 sm:w-10 sm:h-10 text-black" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg sm:text-2xl font-black font-orbitron text-white leading-tight mb-1 sm:mb-2">350m · Straight</h2>
              <p className="text-gray-400 text-[10px] sm:text-sm uppercase font-bold tracking-widest">Head North on Central Ave</p>
            </div>
            <button 
              onClick={onCancel}
              className="p-1 sm:p-2 hover:bg-white/5 rounded-full text-gray-500"
            >
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
        </div>
      </motion.div>

      <div className="flex-1" />

      {/* Navigation Stats & Footer */}
      <motion.div 
        initial={{ y: 200 }}
        animate={{ y: 0 }}
        className="relative z-10 w-full p-4 sm:p-6 pb-8 sm:pb-12"
      >
        <div className="glass rounded-[32px] sm:rounded-[40px] p-6 sm:p-8 border-white/5 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]">
          <div className="flex items-center justify-between mb-6 sm:mb-8 gap-2">
            <div className="flex flex-col">
              <div className="flex items-center gap-1 sm:gap-2 mb-1">
                <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-cyan-400" />
                <span className="text-xl sm:text-3xl font-black font-orbitron text-white">{parking.eta}</span>
              </div>
              <span className="text-[8px] sm:text-[10px] text-gray-500 uppercase font-bold tracking-[0.2em]">Est. Arrival</span>
            </div>
            <div className="w-px h-8 sm:h-12 bg-white/5" />
            <div className="flex flex-col items-center">
              <span className="text-xl sm:text-3xl font-black font-orbitron text-white">{parking.distance}</span>
              <span className="text-[8px] sm:text-[10px] text-gray-500 uppercase font-bold tracking-[0.2em]">Distance</span>
            </div>
            <div className="w-px h-8 sm:h-12 bg-white/5" />
            <div className="flex flex-col items-end text-right">
              <span className="text-xl sm:text-3xl font-black font-orbitron text-emerald-400">FAST</span>
              <span className="text-[8px] sm:text-[10px] text-gray-500 uppercase font-bold tracking-[0.2em]">Traffic</span>
            </div>
          </div>

          <div className="flex gap-3 sm:gap-4">
            <button className="hidden sm:flex w-14 h-14 glass border-white/5 rounded-2xl items-center justify-center">
              <Settings className="w-6 h-6 text-gray-400" />
            </button>
            <button className="w-12 h-12 sm:w-14 sm:h-14 glass border-white/5 rounded-xl sm:rounded-2xl flex items-center justify-center">
              <Mic className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-400" />
            </button>
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleArrivedClick}
              className="flex-1 h-12 sm:h-14 bg-white text-black font-black font-orbitron text-[10px] sm:text-xs rounded-xl sm:rounded-2xl flex items-center justify-center gap-2 shadow-[0_10px_20px_rgba(255,255,255,0.1)]"
            >
              YOU HAVE ARRIVED
              <ChevronLeft className="w-4 h-4 rotate-180" />
            </motion.button>
          </div>
        </div>

        {/* Destination Preview Floating Badge */}
        <div className="absolute -top-10 sm:-top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-2 sm:py-3 glass border-white/5 rounded-full">
           <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-cyan-400" />
           <span className="text-[10px] sm:text-xs font-bold font-orbitron text-white truncate max-w-[120px] sm:max-w-[150px]">{parking.name}</span>
           <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-cyan-500 animate-pulse" />
        </div>
      </motion.div>

      {/* User Location Indicator (Animated) */}
      <div className="absolute bottom-[300px] left-1/2 -translate-x-1/2">
        <motion.div
          animate={{ rotate: 180 }}
          className="relative"
        >
          <div className="w-20 h-20 bg-cyan-500/20 rounded-full blur-[20px] absolute inset-0" />
          <Navigation className="w-12 h-12 text-cyan-400 drop-shadow-[0_0_10px_rgba(0,242,255,1)]" />
        </motion.div>
      </div>

      {/* Car Details Modal */}
      <AnimatePresence>
        {showCarForm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowCarForm(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              className="relative w-full max-w-md rounded-2xl border border-cyan-900/40 bg-[#111217] overflow-hidden"
              initial={{ scale: 0.88, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.88, y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              style={{ boxShadow: "0 0 60px rgba(0,242,255,0.15), 0 24px 80px rgba(0,0,0,0.6)" }}
            >
              <div className="h-1 w-full bg-gradient-to-r from-cyan-700 via-cyan-500 to-cyan-700" />
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-6 h-6 rounded bg-cyan-600/20 border border-cyan-600/40 flex items-center justify-center">
                        <Car className="w-3.5 h-3.5 text-cyan-400" />
                      </div>
                      <h2 className="text-lg text-white uppercase tracking-widest" style={{ fontFamily: "Orbitron, monospace", fontWeight: 700 }}>
                        Register Vehicle
                      </h2>
                    </div>
                    <p className="text-xs text-gray-500 uppercase tracking-widest" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                      Enter your vehicle details to park
                    </p>
                  </div>
                  <button
                    onClick={() => setShowCarForm(false)}
                    className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSubmitCar} className="space-y-4">
                  <div>
                    <label className={labelClass} style={{ fontFamily: "Rajdhani, sans-serif" }}>
                      <Car className="inline w-3 h-3 mr-1" /> Plate Number
                    </label>
                    <input
                      className={inputClass}
                      placeholder="e.g. ABC-1234"
                      value={plateNumber}
                      onChange={(e) => {
                        setPlateNumber(e.target.value);
                        setErrors(prev => ({ ...prev, plate: "" }));
                      }}
                      style={{ fontFamily: "Orbitron, monospace", fontWeight: 700 }}
                      maxLength={20}
                    />
                    {errors.plate && <p className="text-xs text-red-400 mt-1">{errors.plate}</p>}
                  </div>

                  <div>
                    <label className={labelClass} style={{ fontFamily: "Rajdhani, sans-serif" }}>
                      <Timer className="inline w-3 h-3 mr-1" /> Parking Duration
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <input
                          className={inputClass}
                          placeholder="0"
                          value={durHours}
                          onChange={(e) => {
                            setDurHours(e.target.value);
                            setErrors(prev => ({ ...prev, duration: "" }));
                          }}
                          style={{ fontFamily: "Share Tech Mono, monospace" }}
                          maxLength={2}
                          type="number"
                          min="0"
                          max="23"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 uppercase" style={{ fontFamily: "Rajdhani" }}>HRS</span>
                      </div>
                      <div className="relative flex-1">
                        <input
                          className={inputClass}
                          placeholder="0"
                          value={durMins}
                          onChange={(e) => {
                            setDurMins(e.target.value);
                            setErrors(prev => ({ ...prev, duration: "" }));
                          }}
                          style={{ fontFamily: "Share Tech Mono, monospace" }}
                          maxLength={2}
                          type="number"
                          min="0"
                          max="59"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 uppercase" style={{ fontFamily: "Rajdhani" }}>MIN</span>
                      </div>
                    </div>
                    {errors.duration && <p className="text-xs text-red-400 mt-1">{errors.duration}</p>}
                  </div>

                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-cyan-500 text-black uppercase tracking-widest flex items-center justify-center gap-2 mt-2 hover:from-cyan-500 hover:to-cyan-400 transition-all duration-200"
                    style={{
                      fontFamily: "Orbitron, monospace",
                      fontWeight: 700,
                      boxShadow: "0 0 20px rgba(0,242,255,0.4)",
                    }}
                  >
                    <Plus className="w-4 h-4" />
                    Proceed to Garage
                  </motion.button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
