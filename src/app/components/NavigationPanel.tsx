import { motion } from "motion/react";
import { 
  Navigation as NavIcon, 
  MapPin, 
  Clock, 
  Compass, 
  ChevronRight,
  Shield,
  Zap,
  Info
} from "lucide-react";

interface NavigationPanelProps {
  destination: string | null;
}

export function NavigationPanel({ destination }: NavigationPanelProps) {
  return (
    <div className="h-full flex flex-col gap-6">
      {/* Route Header */}
      <div className="glass rounded-2xl p-6 border-white/5">
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
            <NavIcon className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="px-3 py-1 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-bold font-mono">FASTEST ROUTE</div>
        </div>
        
        <div className="space-y-4">
           <div className="flex items-center gap-4">
              <div className="w-2 h-2 rounded-full bg-gray-500" />
              <div className="flex-1">
                 <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">You are here</div>
                 <div className="text-sm font-bold font-orbitron">Current Location</div>
              </div>
           </div>
           
           <div className="ml-1 w-px h-6 bg-gradient-to-b from-gray-500 to-cyan-500" />
           
           <div className="flex items-center gap-4">
              <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
              <div className="flex-1">
                 <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Your Spot</div>
                 <div className="text-sm font-bold font-orbitron">{destination || "PICK A SPOT"}</div>
              </div>
           </div>
        </div>
      </div>

      {/* Navigation Stats */}
      <div className="grid grid-cols-2 gap-4">
         <div className="glass rounded-2xl p-4 border-white/5">
            <Clock className="w-4 h-4 text-yellow-400 mb-2" />
            <div className="text-[10px] text-gray-500 uppercase font-bold">Travel Time</div>
            <div className="text-lg font-black font-orbitron">01:45</div>
         </div>
         <div className="glass rounded-2xl p-4 border-white/5">
            <Compass className="w-4 h-4 text-emerald-400 mb-2" />
            <div className="text-[10px] text-gray-500 uppercase font-bold">Distance</div>
            <div className="text-lg font-black font-orbitron">0.2 KM</div>
         </div>
      </div>

      {/* Turn-by-Turn Feed */}
      <div className="glass rounded-2xl p-6 border-white/5 flex-1 overflow-auto">
        <h3 className="text-xs font-bold font-orbitron tracking-[0.2em] mb-6 text-gray-400 uppercase">Step-by-Step Directions</h3>
        
        <div className="space-y-8">
           <Step 
             active 
             icon={<ChevronRight className="w-4 h-4" />} 
             label="Enter Gate A" 
             sub="Follow signs for Level 2" 
           />
           <Step 
             icon={<ChevronRight className="rotate-90 w-4 h-4" />} 
             label="Turn Right at Sector 7" 
             sub="Follow the blue lights" 
           />
           <Step 
             icon={<MapPin className="w-4 h-4" />} 
             label="You've arrived!" 
             sub="Your spot is waiting" 
           />
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-4 glass rounded-2xl bg-cyan-500/5 border-cyan-500/20">
         <div className="flex items-center gap-3 mb-4">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-bold font-orbitron">SMART GUIDE ACTIVE</span>
         </div>
         <button className="w-full py-3 bg-white text-black font-black font-orbitron text-xs rounded-xl hover:bg-cyan-400 transition-colors">
            START DIRECTIONS
         </button>
      </div>
    </div>
  );
}

function Step({ active, icon, label, sub }: { active?: boolean, icon: React.ReactNode, label: string, sub: string }) {
  return (
    <div className={`flex items-start gap-4 transition-opacity ${active ? "opacity-100" : "opacity-40"}`}>
       <div className={`
         w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
         ${active ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_10px_rgba(0,242,255,0.2)]" : "bg-white/5 text-gray-500"}
       `}>
          {icon}
       </div>
       <div className="min-w-0">
          <div className="text-sm font-bold font-orbitron truncate">{label}</div>
          <div className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">{sub}</div>
       </div>
    </div>
  );
}
