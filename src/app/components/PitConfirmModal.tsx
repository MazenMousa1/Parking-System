import { motion, AnimatePresence } from "motion/react";
import { Flag, X, AlertTriangle } from "lucide-react";

interface PitConfirmModalProps {
  open: boolean;
  carNumber: string;
  driverName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function PitConfirmModal({
  open,
  carNumber,
  driverName,
  onConfirm,
  onCancel,
}: PitConfirmModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            onClick={onCancel}
          />
          <motion.div
            className="relative w-full max-w-sm rounded-2xl border border-yellow-700/40 bg-[#111217] overflow-hidden"
            initial={{ scale: 0.85, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.85, y: 30 }}
            transition={{ type: "spring", stiffness: 340, damping: 26 }}
            style={{ boxShadow: "0 0 60px rgba(234,179,8,0.12), 0 24px 80px rgba(0,0,0,0.6)" }}
          >
            <div className="h-1 w-full bg-gradient-to-r from-yellow-700 via-yellow-400 to-yellow-700" />
            <div className="p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-7 h-7 text-yellow-400" />
              </div>
              <h3
                className="text-base text-white uppercase tracking-widest mb-1"
                style={{ fontFamily: "Orbitron, monospace", fontWeight: 700 }}
              >
                Pit Stop
              </h3>
              <p className="text-sm text-gray-400 mb-1" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                Releasing vehicle from bay
              </p>
              <div className="my-4 py-3 px-4 rounded-xl bg-[#0d0d14] border border-white/5">
                <span
                  className="text-2xl text-white"
                  style={{ fontFamily: "Orbitron, monospace", fontWeight: 900 }}
                >
                  #{carNumber}
                </span>
                <p className="text-xs text-gray-500 uppercase tracking-widest mt-1" style={{ fontFamily: "Rajdhani" }}>
                  {driverName}
                </p>
              </div>
              <div className="flex gap-3 mt-4">
                <button
                  onClick={onCancel}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                  style={{ fontFamily: "Rajdhani, sans-serif", fontWeight: 700 }}
                >
                  <X className="w-4 h-4" /> CANCEL
                </button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={onConfirm}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-yellow-700 to-yellow-600 text-black font-bold hover:from-yellow-600 hover:to-yellow-500 transition-all flex items-center justify-center gap-2"
                  style={{
                    fontFamily: "Rajdhani, sans-serif",
                    fontWeight: 700,
                    boxShadow: "0 0 16px rgba(234,179,8,0.3)",
                  }}
                >
                  <Flag className="w-4 h-4" /> CONFIRM
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
