import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Plus, Car, Clock, Timer, User } from "lucide-react";
import type { ParkedCar } from "./CarCard";

interface AddCarModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (car: Omit<ParkedCar, "id">) => void;
}

export function AddCarModal({ open, onClose, onAdd }: AddCarModalProps) {
  const [carNumber, setCarNumber] = useState("");
  const [driverName, setDriverName] = useState("");
  const [entryHour, setEntryHour] = useState(
    () => String(new Date().getHours()).padStart(2, "0")
  );
  const [entryMin, setEntryMin] = useState(
    () => String(new Date().getMinutes()).padStart(2, "0")
  );
  const [durHours, setDurHours] = useState("1");
  const [durMins, setDurMins] = useState("0");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const errs: Record<string, string> = {};
    if (!carNumber.trim()) errs.carNumber = "Car number is required";
    if (!driverName.trim()) errs.driverName = "Driver name is required";
    const h = parseInt(entryHour, 10);
    const m = parseInt(entryMin, 10);
    if (isNaN(h) || h < 0 || h > 23) errs.entryTime = "Invalid hour (0-23)";
    if (isNaN(m) || m < 0 || m > 59) errs.entryMin = "Invalid minutes (0-59)";
    const dh = parseInt(durHours, 10);
    const dm = parseInt(durMins, 10);
    const totalDur = (isNaN(dh) ? 0 : dh) * 60 + (isNaN(dm) ? 0 : dm);
    if (totalDur < 1) errs.duration = "Duration must be at least 1 minute";
    if (totalDur > 24 * 60) errs.duration = "Duration cannot exceed 24 hours";
    return errs;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    const now = new Date();
    const entryTime = new Date(now);
    entryTime.setHours(parseInt(entryHour, 10), parseInt(entryMin, 10), 0, 0);
    const dh = parseInt(durHours, 10) || 0;
    const dm = parseInt(durMins, 10) || 0;
    onAdd({
      carNumber: carNumber.trim().toUpperCase(),
      driverName: driverName.trim().toUpperCase(),
      entryTime,
      durationMinutes: dh * 60 + dm,
    });
    setCarNumber("");
    setDriverName("");
    setEntryHour(String(new Date().getHours()).padStart(2, "0"));
    setEntryMin(String(new Date().getMinutes()).padStart(2, "0"));
    setDurHours("1");
    setDurMins("0");
    setErrors({});
    onClose();
  }

  function handleClose() {
    setErrors({});
    onClose();
  }

  const inputClass =
    "w-full bg-[#0d0d14] border border-white/10 rounded-lg px-3 py-2.5 text-white outline-none focus:border-red-500 focus:shadow-[0_0_0_2px_rgba(225,6,0,0.15)] transition-all duration-200 placeholder-gray-600";
  const labelClass =
    "text-xs text-gray-400 uppercase tracking-widest mb-1 block";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={handleClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Modal */}
          <motion.div
            className="relative w-full max-w-md rounded-2xl border border-red-900/40 bg-[#111217] overflow-hidden"
            initial={{ scale: 0.88, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.88, y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            style={{ boxShadow: "0 0 60px rgba(225,6,0,0.15), 0 24px 80px rgba(0,0,0,0.6)" }}
          >
            {/* Top accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-red-700 via-red-500 to-red-700" />

            {/* Corner decoration */}
            <div
              className="absolute top-0 right-0 w-24 h-24 opacity-10 pointer-events-none"
              style={{ background: "linear-gradient(135deg, transparent 50%, #e10600 50%)" }}
            />

            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded bg-red-600/20 border border-red-600/40 flex items-center justify-center">
                      <Plus className="w-3.5 h-3.5 text-red-400" />
                    </div>
                    <h2
                      className="text-lg text-white uppercase tracking-widest"
                      style={{ fontFamily: "Orbitron, monospace", fontWeight: 700 }}
                    >
                      New Entry
                    </h2>
                  </div>
                  <p className="text-xs text-gray-500 uppercase tracking-widest" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                    Vehicle Registration Protocol
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Car Number + Driver Name */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass} style={{ fontFamily: "Rajdhani, sans-serif" }}>
                      <Car className="inline w-3 h-3 mr-1" /> Car Number
                    </label>
                    <input
                      className={inputClass}
                      placeholder="e.g. 44"
                      value={carNumber}
                      onChange={(e) => {
                        setCarNumber(e.target.value);
                        setErrors((prev) => ({ ...prev, carNumber: "" }));
                      }}
                      style={{ fontFamily: "Orbitron, monospace", fontWeight: 700 }}
                      maxLength={6}
                    />
                    {errors.carNumber && (
                      <p className="text-xs text-red-400 mt-1">{errors.carNumber}</p>
                    )}
                  </div>
                  <div>
                    <label className={labelClass} style={{ fontFamily: "Rajdhani, sans-serif" }}>
                      <User className="inline w-3 h-3 mr-1" /> Driver / Ref
                    </label>
                    <input
                      className={inputClass}
                      placeholder="e.g. HAMILTON"
                      value={driverName}
                      onChange={(e) => {
                        setDriverName(e.target.value);
                        setErrors((prev) => ({ ...prev, driverName: "" }));
                      }}
                      style={{ fontFamily: "Rajdhani, sans-serif", fontWeight: 700 }}
                      maxLength={14}
                    />
                    {errors.driverName && (
                      <p className="text-xs text-red-400 mt-1">{errors.driverName}</p>
                    )}
                  </div>
                </div>

                {/* Entry Time */}
                <div>
                  <label className={labelClass} style={{ fontFamily: "Rajdhani, sans-serif" }}>
                    <Clock className="inline w-3 h-3 mr-1" /> Entry Time (HH : MM)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      className={`${inputClass} text-center`}
                      placeholder="HH"
                      value={entryHour}
                      onChange={(e) => {
                        setEntryHour(e.target.value);
                        setErrors((prev) => ({ ...prev, entryTime: "" }));
                      }}
                      style={{ fontFamily: "Share Tech Mono, monospace" }}
                      maxLength={2}
                    />
                    <span className="text-gray-500 text-xl" style={{ fontFamily: "Orbitron" }}>:</span>
                    <input
                      className={`${inputClass} text-center`}
                      placeholder="MM"
                      value={entryMin}
                      onChange={(e) => {
                        setEntryMin(e.target.value);
                        setErrors((prev) => ({ ...prev, entryMin: "" }));
                      }}
                      style={{ fontFamily: "Share Tech Mono, monospace" }}
                      maxLength={2}
                    />
                  </div>
                  {(errors.entryTime || errors.entryMin) && (
                    <p className="text-xs text-red-400 mt-1">
                      {errors.entryTime || errors.entryMin}
                    </p>
                  )}
                </div>

                {/* Duration */}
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
                          setErrors((prev) => ({ ...prev, duration: "" }));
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
                          setErrors((prev) => ({ ...prev, duration: "" }));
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
                  {errors.duration && (
                    <p className="text-xs text-red-400 mt-1">{errors.duration}</p>
                  )}
                </div>

                {/* Submit */}
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-red-700 to-red-600 text-white uppercase tracking-widest flex items-center justify-center gap-2 mt-2 hover:from-red-600 hover:to-red-500 transition-all duration-200"
                  style={{
                    fontFamily: "Orbitron, monospace",
                    fontWeight: 700,
                    boxShadow: "0 0 20px rgba(225,6,0,0.4)",
                  }}
                >
                  <Plus className="w-4 h-4" />
                  Register Vehicle
                </motion.button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
