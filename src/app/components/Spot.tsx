import { motion } from "motion/react";
import { Car } from "lucide-react";

export type SpotStatus = "available" | "occupied" | "reserved" | "selected" | "assigned";

interface SpotProps {
  id: string;
  status: SpotStatus;
  onClick: () => void;
  orientation?: "horizontal" | "vertical";
  label?: string;
}

export function Spot({ id, status, onClick, orientation = "vertical", label }: SpotProps) {
  const statusColors = {
    available: "border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/20",
    occupied: "border-red-500/30 bg-red-500/10",
    reserved: "border-yellow-500/30 bg-yellow-500/10",
    selected: "border-cyan-400 bg-cyan-400/20 shadow-[0_0_15px_rgba(0,242,255,0.4)]",
    assigned: "border-blue-500 bg-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.6)] animate-pulse",
  };

  const statusTexts = {
    available: "text-emerald-400",
    occupied: "text-red-400",
    reserved: "text-yellow-400",
    selected: "text-cyan-400",
    assigned: "text-blue-400",
  };

  const isVertical = orientation === "vertical";

  return (
    <motion.div
      whileHover={{ scale: status === "available" || status === "selected" ? 1.05 : 1 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`
        relative cursor-pointer border rounded-md transition-all duration-300 flex items-center justify-center
        ${statusColors[status]}
        ${isVertical ? "w-12 h-20" : "w-20 h-12"}
      `}
    >
      {/* Label/ID */}
      <div className={`absolute top-1 left-1 text-[8px] font-mono opacity-50 ${statusTexts[status]}`}>
        {label || id}
      </div>

      {/* Content */}
      {status === "occupied" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Car className={`w-6 h-6 ${statusTexts[status]}`} />
        </motion.div>
      )}

      {status === "reserved" && (
        <div className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />
      )}

      {status === "selected" && (
        <motion.div
          layoutId={`selected-glow-${id}`}
          className="absolute inset-0 border-2 border-cyan-400 rounded-md animate-pulse"
        />
      )}

      {/* Slot Lines (aesthetic) */}
      <div className={`absolute ${isVertical ? "inset-x-0 h-px" : "inset-y-0 w-px"} bg-white/5 top-1/2 -translate-y-1/2`} />
    </motion.div>
  );
}
