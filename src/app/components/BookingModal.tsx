import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  Clock, 
  MapPin, 
  DollarSign, 
  Calendar, 
  Zap,
  Navigation,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  spotId: string | null;
  onConfirm: (id: string) => void;
}

export function BookingModal({ isOpen, onClose, spotId, onConfirm }: BookingModalProps) {
  if (!spotId) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg glass rounded-3xl border border-white/10 overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)]"
          >
            {/* Header with Background Glow */}
            <div className="relative h-32 flex items-center justify-center overflow-hidden border-b border-white/5">
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1 bg-cyan-400 neon-bg-cyan opacity-50" />
               <div className="absolute inset-0 futuristic-grid opacity-10" />
               <div className="relative z-10 text-center">
                  <h2 className="text-4xl font-black font-orbitron tracking-tighter">SPOT {spotId}</h2>
                  <p className="text-[10px] text-cyan-400 font-bold tracking-[0.3em] uppercase mt-1">Spot Available</p>
               </div>
               <button 
                 onClick={onClose}
                 className="absolute top-4 right-4 p-2 hover:bg-white/5 rounded-full text-gray-400"
               >
                 <X className="w-5 h-5" />
               </button>
            </div>

            <div className="p-8">
              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <InfoItem 
                  icon={<MapPin className="text-cyan-400" />} 
                  label="Distance" 
                  value="120 meters" 
                />
                <InfoItem 
                  icon={<Clock className="text-yellow-400" />} 
                  label="Walking Time" 
                  value="~45 seconds" 
                />
                <InfoItem 
                  icon={<DollarSign className="text-emerald-400" />} 
                  label="Price" 
                  value="$4.50 / hr" 
                />
                <InfoItem 
                  icon={<Zap className="text-blue-400" />} 
                  label="Charging" 
                  value="High Speed" 
                />
              </div>

              {/* Status & Alerts */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5 mb-8">
                <div className="flex items-center gap-3 mb-2">
                  <AlertCircle className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold font-orbitron text-gray-300">Why this spot?</span>
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">
                  We've picked this spot because it's closest to the elevators 
                  and offers the fastest charging for your vehicle.
                </p>
              </div>

              {/* Actions */}
              <div className="space-y-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onConfirm(spotId)}
                  className="w-full py-4 bg-cyan-500 text-black font-black font-orbitron rounded-2xl flex items-center justify-center gap-3 shadow-[0_0_25px_rgba(0,242,255,0.3)]"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  BOOK THIS SPOT
                </motion.button>
                
                <button className="w-full py-4 glass border-white/5 text-gray-400 font-bold font-orbitron text-xs rounded-2xl flex items-center justify-center gap-3 hover:bg-white/5 transition-colors">
                  <Navigation className="w-4 h-4" />
                  SHOW ROUTE
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-4 bg-white/5 border-t border-white/5 text-center">
              <span className="text-[10px] text-gray-600 font-mono tracking-widest uppercase">
                Secure Booking · 24/7 Customer Support
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="p-4 rounded-2xl border border-white/5 bg-white/5">
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">{label}</span>
      </div>
      <div className="text-sm font-bold font-orbitron">{value}</div>
    </div>
  );
}
