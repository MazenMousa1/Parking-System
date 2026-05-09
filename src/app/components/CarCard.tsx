import { motion } from "motion/react";
import {
  Timer,
  Flag,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
} from "lucide-react";

export interface ParkedCar {
  id: string;
  carNumber: string;
  driverName: string;
  entryTime: Date;
  durationMinutes: number;
}

interface CarCardProps {
  car: ParkedCar;
  currentTime: Date;
  onRemove: (id: string) => void;
  slotIndex: number;
}

function padTwo(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, "0");
}

function formatTime(date: Date): string {
  return `${padTwo(date.getHours())}:${padTwo(date.getMinutes())}:${padTwo(date.getSeconds())}`;
}

export function CarCard({ car, currentTime, onRemove, slotIndex }: CarCardProps) {
  const entryMs = car.entryTime.getTime();
  const exitMs = entryMs + car.durationMinutes * 60_000;
  const nowMs = currentTime.getTime();
  const totalMs = car.durationMinutes * 60_000;
  const elapsedMs = nowMs - entryMs;
  const remainingMs = exitMs - nowMs;
  const progress = Math.min(100, Math.max(0, (elapsedMs / totalMs) * 100));

  const remainingSec = Math.floor(remainingMs / 1000);
  const isOvertime = remainingMs < 0;
  const isUrgent = !isOvertime && remainingMs < 5 * 60_000;
  const isWarning = !isUrgent && remainingMs < 15 * 60_000;

  const displayRemaining = () => {
    const absSec = Math.abs(remainingSec);
    const h = Math.floor(absSec / 3600);
    const m = Math.floor((absSec % 3600) / 60);
    const s = absSec % 60;
    const prefix = isOvertime ? "+" : "";
    if (h > 0) return `${prefix}${padTwo(h)}:${padTwo(m)}:${padTwo(s)}`;
    return `${prefix}${padTwo(m)}:${padTwo(s)}`;
  };

  const statusColor = isOvertime
    ? "border-red-500"
    : isUrgent
    ? "border-red-500"
    : isWarning
    ? "border-yellow-500"
    : "border-emerald-500";

  const glowColor = isOvertime
    ? "shadow-[0_0_24px_rgba(239,68,68,0.5)]"
    : isUrgent
    ? "shadow-[0_0_16px_rgba(239,68,68,0.3)]"
    : isWarning
    ? "shadow-[0_0_16px_rgba(234,179,8,0.2)]"
    : "shadow-[0_0_16px_rgba(16,185,129,0.1)]";

  const barColor = isOvertime
    ? "bg-red-500"
    : isUrgent
    ? "bg-red-400"
    : isWarning
    ? "bg-yellow-400"
    : "bg-emerald-400";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -60, scale: 0.88 }}
      transition={{ type: "spring", stiffness: 260, damping: 22, delay: slotIndex * 0.05 }}
      className={`relative overflow-hidden rounded-xl border ${statusColor} ${glowColor} bg-[#111217] transition-all duration-300`}
    >
      {/* Carbon fiber top stripe */}
      <div
        className="h-1 w-full"
        style={{
          background: isOvertime
            ? "linear-gradient(90deg, #ef4444, #dc2626)"
            : isUrgent
            ? "linear-gradient(90deg, #f87171, #ef4444)"
            : isWarning
            ? "linear-gradient(90deg, #facc15, #f59e0b)"
            : "linear-gradient(90deg, #34d399, #10b981)",
        }}
      />

      {/* Overtime / Urgent pulse overlay */}
      {(isOvertime || isUrgent) && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ opacity: [0, 0.06, 0] }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
          style={{ background: "rgba(239,68,68,0.3)" }}
        />
      )}

      <div className="p-4">
        {/* Header Row */}
        <div className="flex items-start justify-between mb-3">
          {/* Slot + Car Number */}
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center justify-center w-10 h-10 rounded-lg bg-[#1a1a22] border border-white/10">
              <span className="text-[9px] text-gray-500 uppercase tracking-widest" style={{ fontFamily: "Rajdhani, sans-serif" }}>BAY</span>
              <span className="text-xs text-gray-300" style={{ fontFamily: "Orbitron, monospace" }}>{String(slotIndex + 1).padStart(2, "0")}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="text-3xl text-white"
                  style={{ fontFamily: "Orbitron, monospace", fontWeight: 900 }}
                >
                  #{car.carNumber}
                </span>
                {isOvertime && (
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="text-xs bg-red-600 text-white px-1.5 py-0.5 rounded uppercase tracking-wider"
                    style={{ fontFamily: "Rajdhani, sans-serif", fontWeight: 700 }}
                  >
                    OVERTIME
                  </motion.span>
                )}
                {isUrgent && !isOvertime && (
                  <motion.span
                    animate={{ opacity: [1, 0.4, 1] }}
                    transition={{ repeat: Infinity, duration: 0.9 }}
                    className="text-xs bg-red-900/80 border border-red-500 text-red-300 px-1.5 py-0.5 rounded uppercase tracking-wider"
                    style={{ fontFamily: "Rajdhani, sans-serif", fontWeight: 700 }}
                  >
                    URGENT
                  </motion.span>
                )}
              </div>
              <div
                className="text-sm text-gray-400 uppercase tracking-widest"
                style={{ fontFamily: "Rajdhani, sans-serif", fontWeight: 600 }}
              >
                {car.driverName}
              </div>
            </div>
          </div>

          {/* Status icon */}
          <div className="flex items-center gap-2">
            {isOvertime ? (
              <AlertTriangle className="w-5 h-5 text-red-400" />
            ) : isUrgent ? (
              <Zap className="w-5 h-5 text-red-400" />
            ) : isWarning ? (
              <Timer className="w-5 h-5 text-yellow-400" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            )}
          </div>
        </div>

        {/* Times Row */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-[#0d0d12] rounded-lg p-2 border border-white/5">
            <div className="text-[9px] text-gray-600 uppercase tracking-widest mb-0.5" style={{ fontFamily: "Rajdhani, sans-serif" }}>
              ENTRY
            </div>
            <div className="text-sm text-gray-300" style={{ fontFamily: "Share Tech Mono, monospace" }}>
              {formatTime(car.entryTime)}
            </div>
          </div>
          <div className="bg-[#0d0d12] rounded-lg p-2 border border-white/5">
            <div className="text-[9px] text-gray-600 uppercase tracking-widest mb-0.5" style={{ fontFamily: "Rajdhani, sans-serif" }}>
              EXIT
            </div>
            <div className={`text-sm ${isOvertime ? "text-red-400" : "text-gray-300"}`} style={{ fontFamily: "Share Tech Mono, monospace" }}>
              {formatTime(new Date(exitMs))}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[9px] text-gray-600 uppercase tracking-widest" style={{ fontFamily: "Rajdhani, sans-serif" }}>
              SESSION PROGRESS
            </span>
            <span className="text-[10px] text-gray-400" style={{ fontFamily: "Share Tech Mono, monospace" }}>
              {Math.round(progress)}%
            </span>
          </div>
          <div className="h-2 bg-[#1a1a22] rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${barColor}`}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, progress)}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              style={{
                boxShadow: isOvertime
                  ? "0 0 10px rgba(239,68,68,0.8)"
                  : isUrgent
                  ? "0 0 8px rgba(239,68,68,0.6)"
                  : isWarning
                  ? "0 0 8px rgba(234,179,8,0.6)"
                  : "0 0 8px rgba(52,211,153,0.4)",
              }}
            />
          </div>
        </div>

        {/* Countdown + Lap Duration + Remove Button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-gray-500" />
            <span
              className={`text-xl ${
                isOvertime
                  ? "text-red-400"
                  : isUrgent
                  ? "text-red-400"
                  : isWarning
                  ? "text-yellow-400"
                  : "text-emerald-400"
              }`}
              style={{ fontFamily: "Orbitron, monospace", fontWeight: 700, letterSpacing: "0.05em" }}
            >
              {displayRemaining()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-right">
              <div className="text-[9px] text-gray-600 uppercase" style={{ fontFamily: "Rajdhani, sans-serif" }}>
                DURATION
              </div>
              <div className="text-xs text-gray-400" style={{ fontFamily: "Share Tech Mono, monospace" }}>
                {padTwo(Math.floor(car.durationMinutes / 60))}h {padTwo(car.durationMinutes % 60)}m
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.93 }}
              onClick={() => onRemove(car.id)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-950/60 border border-red-800/50 text-red-400 hover:bg-red-900/60 hover:border-red-600 transition-all duration-200"
              style={{ fontFamily: "Rajdhani, sans-serif", fontWeight: 700 }}
            >
              <Flag className="w-3.5 h-3.5" />
              <span className="text-xs uppercase tracking-wider">PIT</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Corner F1 chevron decoration */}
      <div
        className="absolute bottom-0 right-0 w-16 h-16 opacity-5"
        style={{
          background: "linear-gradient(135deg, transparent 50%, rgba(225,6,0,0.6) 50%)",
        }}
      />
    </motion.div>
  );
}
