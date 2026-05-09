import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { WelcomeScreen } from "./screens/WelcomeScreen";
import { DiscoveryMap } from "./screens/DiscoveryMap";
import { GPSNavigation } from "./screens/GPSNavigation";
import { GarageGuidance } from "./screens/GarageGuidance";
import { SuccessScreen } from "./screens/SuccessScreen";
import { HistoryPage } from "./screens/HistoryPage";

type AppState = "welcome" | "discovery" | "navigation" | "garage" | "success" | "history";

export default function App() {
  const [state, setState] = useState<AppState>("welcome");
  const [selectedParking, setSelectedParking] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [carDetails, setCarDetails] = useState<{ plateNumber: string; durationMinutes: number } | null>(null);
  const [parkedCarData, setParkedCarData] = useState<any>(null);

  // Splash screen simulation
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleStart = () => {
    setState("discovery");
  };

  const handleSelectParking = (parking: any) => {
    setSelectedParking(parking);
    setState("navigation");
  };

  const handleArrived = (details?: { plateNumber: string; durationMinutes: number }) => {
    if (details) {
      setCarDetails(details);
    }
    setState("garage");
  };

  const handleParked = (data: any) => {
    setParkedCarData(data);
    setState("success");
  };

  const handleDone = () => {
    setState("discovery");
    setSelectedParking(null);
    setCarDetails(null);
    setParkedCarData(null);
  };

  const handleOpenHistory = () => {
    setState("history");
  };

  const handleCloseHistory = () => {
    setState("discovery");
  };

  const handleCancelNavigation = () => {
    setState("discovery");
    setSelectedParking(null);
    setCarDetails(null);
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full bg-[#050608] flex items-center justify-center overflow-hidden">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative"
        >
          <div className="w-24 h-24 rounded-3xl bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center animate-pulse shadow-[0_0_50px_rgba(0,242,255,0.2)]">
            <div className="w-12 h-12 rounded-xl bg-cyan-500 flex items-center justify-center">
              <div className="w-6 h-6 border-4 border-black border-t-transparent rounded-full animate-spin" />
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full bg-[#050608] text-white selection:bg-cyan-500/30">
      <AnimatePresence mode="wait">
        {state === "welcome" && (
          <WelcomeScreen key="welcome" onStart={handleStart} />
        )}

        {state === "discovery" && (
          <DiscoveryMap 
            key="discovery" 
            onSelectParking={handleSelectParking} 
            onOpenHistory={handleOpenHistory}
          />
        )}

        {state === "navigation" && (
          <GPSNavigation 
            key="navigation" 
            parking={selectedParking} 
            onArrived={handleArrived}
            onCancel={handleCancelNavigation}
          />
        )}

        {state === "garage" && (
          <GarageGuidance 
            key="garage" 
            parking={selectedParking} 
            onParked={handleParked}
            carDetails={carDetails}
          />
        )}

        {state === "success" && (
          <SuccessScreen 
            key="success" 
            parking={selectedParking} 
            parkedCarData={parkedCarData}
            onDone={handleDone} 
          />
        )}

        {state === "history" && (
          <HistoryPage 
            key="history" 
            onBack={handleCloseHistory} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}