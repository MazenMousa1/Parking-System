import { motion } from "motion/react";
import { MapPin, ChevronRight, Navigation } from "lucide-react";

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1, filter: "blur(20px)" }}
      className="relative h-screen w-full flex flex-col items-center justify-between overflow-hidden bg-[#050608] p-8"
    >
      {/* Background Map Animation (Abstract) */}
      <div className="absolute inset-0 futuristic-grid opacity-20" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />
      
      {/* Logo/Top Section */}
      <div className="relative z-10 w-full flex justify-center pt-12">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/50 flex items-center justify-center">
            <Navigation className="w-5 h-5 text-cyan-400" />
          </div>
          <span className="font-orbitron font-bold tracking-[0.2em] text-white">SMARTPARK</span>
        </div>
      </div>

      {/* Middle Section: Welcome Text */}
      <div className="relative z-10 text-center max-w-sm px-4">
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-4xl sm:text-5xl font-black font-orbitron mb-4 leading-tight tracking-tighter"
        >
          FIND PARKING <br />
          <span className="text-cyan-400 neon-text-cyan text-3xl sm:text-4xl">NEAR YOU</span>
        </motion.h1>
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-gray-400 text-base sm:text-lg font-light leading-relaxed mb-8 sm:mb-12"
        >
          Discover, book, and navigate to the best spots in seconds.
        </motion.p>
      </div>

      {/* Bottom Section: CTA */}
      <div className="relative z-10 w-full max-w-sm pb-8 sm:pb-12 px-4">
        <motion.button
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onStart}
          className="w-full py-4 sm:py-5 bg-cyan-500 text-black font-bold font-orbitron text-xs sm:text-sm rounded-2xl sm:rounded-3xl flex items-center justify-center gap-3 shadow-[0_0_40px_rgba(0,242,255,0.3)] hover:bg-cyan-400 transition-colors"
        >
          <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
          START SEARCHING
        </motion.button>
        
        <p className="text-[8px] sm:text-[10px] text-gray-600 text-center mt-6 uppercase tracking-widest font-bold">
          We'll need your location for the best experience
        </p>
      </div>

      {/* Floating Elements for Premium Feel */}
      <motion.div 
        animate={{ y: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        className="absolute top-1/4 right-10 w-24 h-24 glass rounded-3xl border-white/5 opacity-20 rotate-12" 
      />
      <motion.div 
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
        className="absolute bottom-1/3 left-10 w-16 h-16 glass rounded-2xl border-white/5 opacity-10 -rotate-12" 
      />
    </motion.div>
  );
}
