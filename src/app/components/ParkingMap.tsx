import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { Spot, SpotStatus } from "./Spot";
import { Info, MapPin, Navigation as NavIcon, Star } from "lucide-react";
import { api, SpotData } from "../utils/api";

interface ParkingMapProps {
  onSpotSelect: (spotId: string) => void;
  selectedSpot: string | null;
  assignedSpot?: string | null;
  activePath?: { x: number; y: number }[] | null;
  userPosition?: { x: number; y: number } | null;
  refreshTrigger?: number; // Increment to force re-fetch spots
}

export function ParkingMap({ onSpotSelect, selectedSpot, assignedSpot, activePath, userPosition, refreshTrigger }: ParkingMapProps) {
  const [spots, setSpots] = useState<Record<string, SpotStatus>>({});
  const [loading, setLoading] = useState(true);

  // Fetch real spot data from the backend
  const fetchSpots = useCallback(async () => {
    try {
      const data: SpotData[] = await api.getSpots();
      const spotMap: Record<string, SpotStatus> = {};
      data.forEach((s) => {
        const spotKey = s.spot_number; // e.g. "S-1"
        if (spotKey === assignedSpot) {
          spotMap[spotKey] = "assigned";
        } else {
          spotMap[spotKey] = s.status === "occupied" ? "occupied" : "available";
        }
      });
      setSpots(spotMap);
    } catch (err) {
      console.error("Failed to load spots:", err);
      // Fallback: generate all as available
      const fallback: Record<string, SpotStatus> = {};
      for (let i = 1; i <= 59; i++) {
        fallback[`S-${i}`] = "available";
      }
      setSpots(fallback);
    } finally {
      setLoading(false);
    }
  }, [assignedSpot]);

  useEffect(() => {
    fetchSpots();
  }, [fetchSpots, refreshTrigger]);

  // Auto-refresh spots every 5 seconds to stay in sync
  useEffect(() => {
    const interval = setInterval(fetchSpots, 5000);
    return () => clearInterval(interval);
  }, [fetchSpots]);

  const getStatus = (id: string): SpotStatus => {
    if (selectedSpot === id) return "selected";
    if (assignedSpot === id) return "assigned";
    return spots[id] || "available";
  };

  return (
    <div className="relative w-full h-full flex flex-col select-none overflow-hidden">
      {/* Legend & Controls */}
      <div className="flex items-center justify-between mb-4 glass p-3 rounded-xl border-white/5 relative z-30 shrink-0">
        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
          <LegendItem color="bg-emerald-500" label="Open" />
          <LegendItem color="bg-red-500" label="Full" />
          <LegendItem color="bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.8)]" label="Target" />
        </div>
        <div className="text-[8px] font-bold font-orbitron text-gray-500 flex-shrink-0 ml-4">
           LEVEL 02 · SECTOR 7G
        </div>
      </div>

      <div className="flex-1 relative glass rounded-3xl border-white/5 overflow-auto bg-[#08090b]/80 futuristic-grid shadow-inner p-8">
        <div className="relative mx-auto w-[1000px] h-[700px]">
          {/* Road/Lane Background SVG */}
          <svg className="absolute inset-0 w-full h-full opacity-30 pointer-events-none" viewBox="0 0 1000 700">
             {/* Main Driving Path Background (Asphalt Base) */}
             <path 
               d="M 50 150 L 50 600 M 850 150 L 850 600 M 50 150 L 850 150 M 50 350 L 850 350 M 50 550 L 850 550 M 50 600 L 850 600" 
               stroke="rgba(30, 41, 59, 0.8)" 
               strokeWidth="80" 
               fill="none" 
               strokeLinecap="round" 
               strokeLinejoin="round" 
             />
             
             {/* Street Edge Borders (Cyan Glow) */}
             <path 
               d="M 50 150 L 50 600 M 850 150 L 850 600 M 50 150 L 850 150 M 50 350 L 850 350 M 50 550 L 850 550 M 50 600 L 850 600" 
               stroke="rgba(0, 242, 255, 0.15)" 
               strokeWidth="84" 
               fill="none" 
               strokeLinecap="round" 
               strokeLinejoin="round" 
               className="drop-shadow-[0_0_10px_rgba(0,242,255,0.2)]"
             />

             {/* Dashed Center Markings */}
             <path 
               d="M 50 150 L 50 600 M 850 150 L 850 600 M 50 150 L 850 150 M 50 350 L 850 350 M 50 550 L 850 550 M 50 600 L 850 600" 
               stroke="rgba(255, 255, 255, 0.4)" 
               strokeWidth="2" 
               fill="none" 
               strokeDasharray="15 20" 
               strokeLinecap="round" 
               strokeLinejoin="round" 
             />

             {/* Entry/Exit Labels */}
             <g className="neon-text-cyan opacity-80">
                <path d="M 40 130 L 60 150 L 40 170" stroke="currentColor" fill="none" strokeWidth="2" />
                <text x="30" y="110" className="text-xs font-orbitron fill-cyan-400">GATE A ENTRANCE</text>
             </g>

             {/* Elevators & Stairs */}
             <rect x="580" y="20" width="250" height="80" className="fill-white/5 stroke-white/10" rx="10" />
             <text x="595" y="45" className="text-xs font-orbitron fill-gray-500 font-bold tracking-widest uppercase">Elevators & Stairs</text>
             <circle cx="650" cy="70" r="12" className="fill-cyan-500/20 stroke-cyan-500/50" />
             <circle cx="700" cy="70" r="12" className="fill-cyan-500/20 stroke-cyan-500/50" />
             <circle cx="750" cy="70" r="12" className="fill-cyan-500/20 stroke-cyan-500/50" />
          </svg>

          {/* Dynamic Path Line (A* Route) */}
          {activePath && activePath.length > 1 && (
            <svg className="absolute inset-0 w-full h-full z-10 pointer-events-none" viewBox="0 0 1000 700">
               <motion.path 
                 initial={{ pathLength: 0 }}
                 animate={{ pathLength: 1 }}
                 transition={{ duration: 1.5, ease: "easeInOut" }}
                 d={`M ${activePath.map(p => `${p.x} ${p.y}`).join(" L ")}`} 
                 stroke="#3b82f6" 
                 strokeWidth="10" 
                 fill="none" 
                 strokeLinecap="round" 
                 strokeLinejoin="round"
                 className="drop-shadow-[0_0_15px_rgba(59,130,246,1)]"
               />
            </svg>
          )}

          {/* User Location Indicator (Live Moving Dot) */}
          {userPosition && (
            <motion.div 
              animate={{ 
                x: userPosition.x, 
                y: userPosition.y,
                scale: [1, 1.2, 1] 
              }}
              transition={{ 
                x: { type: "spring", stiffness: 60, damping: 25 },
                y: { type: "spring", stiffness: 60, damping: 25 },
                scale: { repeat: Infinity, duration: 2 }
              }}
              className="absolute top-0 left-0 w-8 h-8 -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-none"
            >
               <div className="w-full h-full bg-white rounded-full shadow-[0_0_30px_white] border-4 border-blue-500" />
               <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-30" />
            </motion.div>
          )}

          {/* PARKING SPOTS LAYOUT */}
          {/* Top Row (6 spots) */}
          <div className="absolute top-[30px] left-[200px] flex gap-2">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Spot key={`S-${i}`} id={`S-${i}`} label={`${i}`} status={getStatus(`S-${i}`)} onClick={() => onSpotSelect(`S-${i}`)} />
            ))}
          </div>

          {/* Middle Block (22 spots) */}
          <div className="absolute top-[250px] left-[150px] flex flex-col gap-10">
            <div className="flex gap-2">
              {Array.from({ length: 11 }).map((_, i) => (
                <Spot key={`S-${i + 7}`} id={`S-${i + 7}`} label={`${i + 7}`} status={getStatus(`S-${i + 7}`)} onClick={() => onSpotSelect(`S-${i + 7}`)} />
              ))}
            </div>
            <div className="flex gap-2">
              {Array.from({ length: 11 }).map((_, i) => (
                <Spot key={`S-${i + 18}`} id={`S-${i + 18}`} label={`${i + 18}`} status={getStatus(`S-${i + 18}`)} onClick={() => onSpotSelect(`S-${i + 18}`)} />
              ))}
            </div>
          </div>

          {/* Bottom Block (22 spots) */}
          <div className="absolute top-[450px] left-[150px] flex flex-col gap-10">
            <div className="flex gap-2">
              {Array.from({ length: 11 }).map((_, i) => (
                <Spot key={`S-${i + 29}`} id={`S-${i + 29}`} label={`${i + 29}`} status={getStatus(`S-${i + 29}`)} onClick={() => onSpotSelect(`S-${i + 29}`)} />
              ))}
            </div>
            <div className="flex gap-2">
              {Array.from({ length: 11 }).map((_, i) => (
                <Spot key={`S-${i + 40}`} id={`S-${i + 40}`} label={`${i + 40}`} status={getStatus(`S-${i + 40}`)} onClick={() => onSpotSelect(`S-${i + 40}`)} />
              ))}
            </div>
          </div>

          {/* Right Column (9 spots - horizontal) */}
          <div className="absolute top-[180px] right-[40px] flex flex-col gap-2">
            {Array.from({ length: 9 }).map((_, i) => (
              <Spot key={`S-${i + 51}`} id={`S-${i + 51}`} label={`${i + 51}`} orientation="horizontal" status={getStatus(`S-${i + 51}`)} onClick={() => onSpotSelect(`S-${i + 51}`)} />
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
function LegendItem({ color, label, count }: { color: string, label: string, count?: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-3 h-3 rounded-full ${color}`} />
      <div className="flex flex-col">
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{label}</span>
        {count !== undefined && <span className="text-xs font-mono font-bold leading-none">{count}</span>}
      </div>
    </div>
  );
}
