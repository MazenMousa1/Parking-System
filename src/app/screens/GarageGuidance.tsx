import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Car, 
  ArrowUp, 
  CheckCircle2,
  Navigation,
  Clock,
  Zap,
  ChevronRight,
  AlertTriangle
} from "lucide-react";
import { ParkingMap } from "../components/ParkingMap";
import { SECTOR_7G_GRAPH } from "../utils/routing";
import { api } from "../utils/api";

interface GarageGuidanceProps {
  parking: any;
  onParked: (parkedCarData: any) => void;
  carDetails?: { plateNumber: string; durationMinutes: number } | null;
}

export function GarageGuidance({ parking, onParked, carDetails }: GarageGuidanceProps) {
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const [currentNodeIndex, setCurrentNodeIndex] = useState(0);
  const [isMoving, setIsMoving] = useState(false);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [isParking, setIsParking] = useState(false);
  const [garageFull, setGarageFull] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  const pathIds = useMemo(() => {
    if (!selectedSpotId) return null;
    return SECTOR_7G_GRAPH.findShortestPath("entry", selectedSpotId);
  }, [selectedSpotId]);

  const activePath = useMemo(() => {
    if (!pathIds) return null;
    return pathIds.map(id => {
      const node = SECTOR_7G_GRAPH.getNode(id);
      return { x: node?.x || 0, y: node?.y || 0 };
    });
  }, [pathIds]);

  const instructionData = useMemo(() => {
    if (!pathIds || !selectedSpotId) return { text: "Select a spot", distance: 0 };
    const current = pathIds[currentNodeIndex];
    const next = pathIds[currentNodeIndex + 1];
    const afterNext = pathIds[currentNodeIndex + 2];
    
    if (!next) return { text: "Arrived", distance: 0 };
    return SECTOR_7G_GRAPH.getInstruction(current, next, afterNext);
  }, [pathIds, currentNodeIndex, selectedSpotId]);

  const totalDistance = useMemo(() => {
    if (!pathIds) return 0;
    let total = 0;
    for (let i = currentNodeIndex; i < pathIds.length - 1; i++) {
      total += SECTOR_7G_GRAPH.getDistance(pathIds[i], pathIds[i+1]);
    }
    return Math.round(total);
  }, [pathIds, currentNodeIndex]);

  // Simulation effect
  useEffect(() => {
    let interval: any;
    if (isMoving && pathIds && currentNodeIndex < pathIds.length - 1) {
      interval = setInterval(() => {
        setCurrentNodeIndex(prev => prev + 1);
      }, 1500); 
    } else if (currentNodeIndex >= (pathIds?.length || 0) - 1) {
      setIsMoving(false);
    }
    return () => clearInterval(interval);
  }, [isMoving, pathIds, currentNodeIndex]);

  const handleSpotSelect = (id: string) => {
    setIsRecalculating(true);
    setGarageFull(false);
    setTimeout(() => {
      setSelectedSpotId(id);
      setCurrentNodeIndex(0);
      setIsMoving(true);
      setIsRecalculating(false);
    }, 400); // Simulate calculation time
  };

  const handleDeviate = () => {
    setIsMoving(false);
    setIsRecalculating(true);
    setTimeout(() => {
      // Simulation: reset to entry as if recalculating from new position
      setCurrentNodeIndex(0);
      setIsMoving(true);
      setIsRecalculating(false);
    }, 600);
  };

  // Handle parking - call the API to park the car
  const handleParkCar = async () => {
    if (!carDetails) {
      // If no car details passed, just proceed without API call (fallback)
      onParked(null);
      return;
    }

    setIsParking(true);
    setGarageFull(false);

    try {
      const now = new Date();
      const entryTime = now.toISOString();
      const expectedExit = new Date(now.getTime() + carDetails.durationMinutes * 60000);
      const expectedExitTime = expectedExit.toISOString();

      const result = await api.parkCar({
        plateNumber: carDetails.plateNumber,
        entryTime,
        expectedExitTime,
      });

      // Force refresh the parking map
      setRefreshTrigger(prev => prev + 1);

      // Pass the parked car data to the parent
      onParked({
        carId: result.car.id,
        plateNumber: result.car.plateNumber,
        spotNumber: result.spot.spotNumber,
        entryTime: result.car.entryTime,
        expectedExitTime: result.car.expectedExitTime,
      });
    } catch (err: any) {
      if (err.message === "Garage Full") {
        setGarageFull(true);
      } else {
        console.error("Failed to park car:", err);
        alert("Failed to park car: " + err.message);
      }
    } finally {
      setIsParking(false);
    }
  };

  const userPos = activePath ? activePath[currentNodeIndex] : { x: 50, y: 350 };

  return (
    <div className="relative h-screen w-full bg-[#050608] overflow-hidden flex flex-col">
      {/* Real-Time Navigation Header */}
      <div className="relative z-30 p-4 sm:p-6 pt-10 sm:pt-12">
        <AnimatePresence mode="wait">
          {garageFull ? (
            <motion.div 
              key="garagefull"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="glass rounded-3xl p-6 border-red-500/30 bg-red-500/5 flex items-center justify-between shadow-[0_0_50px_rgba(239,68,68,0.15)]"
            >
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center">
                     <AlertTriangle className="w-6 h-6 text-red-400" />
                  </div>
                  <div>
                     <h2 className="text-sm font-black font-orbitron text-red-400">GARAGE FULL</h2>
                     <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">No available spots — please wait</p>
                  </div>
               </div>
            </motion.div>
          ) : !selectedSpotId || isRecalculating ? (
            <motion.div 
              key="recalc"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="glass rounded-3xl p-6 border-cyan-500/30 flex items-center justify-between shadow-[0_0_50px_rgba(0,242,255,0.1)]"
            >
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center">
                     <Zap className="w-6 h-6 text-cyan-400 animate-pulse" />
                  </div>
                  <div>
                     <h2 className="text-sm font-black font-orbitron text-white">CALCULATING FASTEST ROUTE...</h2>
                     <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Optimizing based on your position</p>
                  </div>
               </div>
            </motion.div>
          ) : (
            <motion.div 
              key="guidance"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="glass rounded-3xl p-6 border-blue-500/30 flex flex-col gap-4 shadow-[0_0_50px_rgba(59,130,246,0.15)]"
            >
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                     <div className="w-14 h-14 rounded-2xl bg-blue-500 flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.5)]">
                        {instructionData.text.includes("Right") ? <ArrowUp className="w-8 h-8 text-black rotate-90" /> :
                         instructionData.text.includes("Left") ? <ArrowUp className="w-8 h-8 text-black -rotate-90" /> :
                         <ArrowUp className="w-8 h-8 text-black" />}
                     </div>
                     <div>
                        <h2 className="text-2xl font-black font-orbitron text-white uppercase leading-none">{instructionData.text}</h2>
                        <p className="text-sm text-blue-400 font-bold mt-2">in {instructionData.distance} meters</p>
                     </div>
                  </div>
                  <div className="text-right">
                     <div className="text-2xl font-black font-orbitron text-white">{totalDistance}m</div>
                     <div className="text-[8px] text-gray-500 uppercase font-bold tracking-widest">Total Remaining</div>
                  </div>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Interactive Map */}
      <div className="flex-1 relative flex flex-col p-4 sm:p-6 min-h-0">
        <ParkingMap 
          onSpotSelect={handleSpotSelect} 
          selectedSpot={selectedSpotId} 
          assignedSpot={null} 
          activePath={activePath}
          userPosition={userPos}
          refreshTrigger={refreshTrigger}
        />
        
        {/* Recalculation Trigger (Dev Tool for Demo) */}
        {selectedSpotId && !isRecalculating && (
          <button 
            onClick={handleDeviate}
            className="absolute top-10 right-10 z-30 px-3 py-1.5 glass border-white/5 rounded-full text-[8px] font-black font-orbitron text-gray-500 hover:text-white"
          >
            SIMULATE DEVIATION
          </button>
        )}
      </div>

      {/* Bottom Sticky Controls */}
      <div className="relative z-30 p-4 sm:p-6 pb-8 sm:pb-12">
        <motion.button
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleParkCar}
          disabled={!selectedSpotId || isRecalculating || isParking || garageFull}
          className={`
            w-full py-5 font-black font-orbitron text-xs rounded-3xl flex items-center justify-center gap-3 transition-all duration-500
            ${garageFull ? "bg-red-500/20 text-red-400 border border-red-500/30" : 
              selectedSpotId ? "bg-white text-black shadow-2xl" : "bg-white/5 text-gray-600 grayscale"}
          `}
        >
          {isParking ? (
            <>
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
              PARKING...
            </>
          ) : garageFull ? (
            <>
              <AlertTriangle className="w-6 h-6 text-red-400" />
              GARAGE FULL
            </>
          ) : currentNodeIndex >= (pathIds?.length || 0) - 1 && selectedSpotId ? (
            <>
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              SPOT REACHED · FINISH
            </>
          ) : (
             "FOLLOW FASTEST ROUTE"
          )}
        </motion.button>
      </div>
    </div>
  );
}
