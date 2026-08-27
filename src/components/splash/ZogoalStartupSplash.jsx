import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, CheckCircle2, RefreshCw } from "lucide-react";
import { BRAND_CONFIG } from "../../config/branding";

/**
 * 🚀 ZogoalStartupSplash — Enterprise Application Launch & Initialization Experience
 * Duration: ~5.5s – 6.5s
 * Features:
 *  - 0.0s-1.0s: Logo soft entrance (82% -> 100% scale, blur to sharp)
 *  - 1.0s-2.5s: Ambient brand-colored orbital power resonance & glow
 *  - 2.5s-4.0s: ZOGOAL title and "Quotation & Business Management" reveal
 *  - 4.0s-5.5s: Live initialization status cycle (Initializing -> Loading Workspace -> Preparing Dashboard)
 *  - 5.5s-6.5s: Gentle logo pulse + "Welcome to Zogoal ✓ Ready" completion
 *  - 6.5s-7.0s: Seamless fade-out into the Dashboard
 */
export default function ZogoalStartupSplash({ onFinish }) {
  const [step, setStep] = useState(1); // 1: Logo, 2: Orbit, 3: Brand Text, 4: Status 1, 5: Status 2, 6: Status 3, 7: Ready
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [initError, setInitError] = useState(false);

  useEffect(() => {
    // Hide native Capacitor splash screen if running inside Android/iOS container
    const hideNativeSplash = async () => {
      try {
        const { SplashScreen } = await import("@capacitor/splash-screen");
        if (SplashScreen && SplashScreen.hide) {
          await SplashScreen.hide();
        }
      } catch {
        // Not running on Capacitor or plugin unavailable
      }
    };
    hideNativeSplash();

    // Check for user reduced motion preference
    const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      const quickTimer = setTimeout(() => {
        setIsFadingOut(true);
        setTimeout(() => {
          if (onFinish) onFinish();
        }, 300);
      }, 1200);
      return () => clearTimeout(quickTimer);
    }

    // ── 5.5s – 6.5s HIGH-END STARTUP TIMELINE ──
    const t2 = setTimeout(() => setStep(2), 1000); // 1.0s: Orbit ring activates
    const t3 = setTimeout(() => setStep(3), 2500); // 2.5s: ZOGOAL brand typography appears
    const t4 = setTimeout(() => setStep(4), 3800); // 3.8s: "Initializing application..."
    const t5 = setTimeout(() => setStep(5), 4500); // 4.5s: "Loading workspace..."
    const t6 = setTimeout(() => setStep(6), 5100); // 5.1s: "Preparing dashboard..."
    const t7 = setTimeout(() => setStep(7), 5700); // 5.7s: "Welcome to Zogoal ✓ Ready"

    // Trigger smooth fade-out and finish
    const tEnd = setTimeout(() => {
      setIsFadingOut(true);
      setTimeout(() => {
        if (onFinish) onFinish();
      }, 400);
    }, 6600);

    // Absolute fallback safety timer (8s)
    const safetyTimer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 8000);

    return () => {
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
      clearTimeout(t6);
      clearTimeout(t7);
      clearTimeout(tEnd);
      clearTimeout(safetyTimer);
    };
  }, [onFinish]);

  const getStatusMessage = () => {
    switch (step) {
      case 4:
        return "Initializing application...";
      case 5:
        return "Loading workspace...";
      case 6:
        return "Preparing dashboard...";
      case 7:
        return "Ready ✓";
      default:
        return "Starting up...";
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[9999999] bg-[#F5F7F2] flex flex-col items-center justify-between p-8 select-none overflow-hidden transition-opacity duration-400 ease-out ${
        isFadingOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        paddingTop: "max(2rem, env(safe-area-inset-top))",
        paddingBottom: "max(2rem, env(safe-area-inset-bottom))",
      }}
    >
      {/* ── 1. Ambient Background Glow Orbs ── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none flex items-center justify-center">
        <motion.div
          animate={{
            scale: step >= 2 ? [1, 1.25, 1] : 1,
            opacity: step >= 7 ? 0.9 : step >= 2 ? [0.35, 0.65, 0.35] : 0.25,
          }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          className="w-[28rem] h-[28rem] sm:w-[36rem] sm:h-[36rem] rounded-full blur-3xl pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(23, 63, 53, 0.18) 0%, rgba(16, 185, 129, 0.12) 45%, transparent 70%)",
          }}
        />
      </div>

      {/* ── Top Spacer (For vertical balance) ── */}
      <div className="w-full h-8" />

      {/* ── 2. Hero Centerpiece: Zogoal Logo + Power Orbit ── */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center max-w-sm w-full -mt-4">
        
        {/* Logo Container with Concentric Orbital Lines */}
        <div className="relative w-40 h-40 flex items-center justify-center mb-6">
          
          {/* Subtle Outer Dashed Orbit Track */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
            <circle
              cx="80"
              cy="80"
              r="72"
              stroke="#173F35"
              strokeWidth="1.5"
              strokeDasharray="4 6"
              fill="none"
              opacity="0.22"
            />
          </svg>

          {/* Animated Emerald Processing Ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
            <motion.circle
              cx="80"
              cy="80"
              r="72"
              stroke="#173F35"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{
                pathLength: step >= 7 ? 1 : step >= 2 ? 0.85 : 0.1,
                opacity: step >= 2 ? 1 : 0,
                rotate: step >= 2 ? 360 : 0,
              }}
              transition={{
                pathLength: { duration: 1.8, ease: "easeInOut" },
                rotate: { duration: 3.2, repeat: Infinity, ease: "linear" },
                opacity: { duration: 0.4 },
              }}
            />
          </svg>

          {/* Orbiting Green Light Particle */}
          {step >= 2 && step < 7 && (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 flex items-start justify-center pointer-events-none"
            >
              <div className="w-3 h-3 rounded-full bg-[#173F35] shadow-[0_0_12px_#10b981] -mt-1.5" />
            </motion.div>
          )}

          {/* Central Zogoal Logo Frame */}
          <motion.div
            initial={{ scale: 0.82, opacity: 0, filter: "blur(6px)" }}
            animate={{
              scale: step >= 7 ? [1, 1.06, 1] : step >= 2 ? 1 : 0.95,
              opacity: 1,
              filter: "blur(0px)",
            }}
            transition={{
              scale: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.45, ease: "easeOut" },
              filter: { duration: 0.45 },
            }}
            className="w-28 h-28 rounded-3xl bg-white border border-[#D7E1DA] shadow-2xl shadow-[#173F35]/10 flex items-center justify-center p-4 relative overflow-hidden"
          >
            {/* Shimmer Light Reflection Sweep */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: step >= 2 ? "200%" : "-100%" }}
              transition={{ duration: 1.1, delay: 0.3, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/50 to-transparent transform -skew-x-12 pointer-events-none"
            />

            {/* Official Zogoal Logo Asset */}
            <img
              src={BRAND_CONFIG.logoPath}
              alt={BRAND_CONFIG.logoAlt}
              className="w-full h-full object-contain drop-shadow-xs select-none"
            />
          </motion.div>

          {/* Completion Checkmark Badge */}
          {step >= 7 && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 450, damping: 25 }}
              className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#173F35] text-white flex items-center justify-center shadow-lg border-2 border-white"
            >
              <Check size={16} className="stroke-[3]" />
            </motion.div>
          )}
        </div>

        {/* ── 3. ZOGOAL Brand Typography & Tagline ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{
            opacity: step >= 3 ? 1 : 0,
            y: step >= 3 ? 0 : 10,
          }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="space-y-1.5"
        >
          <h1 className="text-2xl sm:text-3xl font-black tracking-[0.22em] uppercase font-sans text-slate-900">
            {BRAND_CONFIG.companyNameUpper}
          </h1>
          <p className="text-xs font-bold tracking-wider text-[#173F35] font-sans">
            Quotation &amp; Business Management
          </p>
        </motion.div>

        {/* ── 4. Dynamic Initialization Status Sequence ── */}
        <div className="mt-6 h-8 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {step >= 4 && step < 7 && (
              <motion.div
                key={getStatusMessage()}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22 }}
                className="text-xs font-semibold text-slate-600 flex items-center gap-2"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#173F35] animate-ping" />
                <span>{getStatusMessage()}</span>
              </motion.div>
            )}

            {step >= 7 && (
              <motion.div
                key="ready"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="text-xs font-black text-[#173F35] flex items-center gap-1.5"
              >
                <CheckCircle2 size={16} className="text-emerald-600 stroke-[2.5]" />
                <span>Welcome to Zogoal</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* ── Bottom Version / Engine Footer ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: step >= 3 ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="relative z-10 text-center space-y-1"
      >
        <span className="text-[10.5px] font-mono font-medium text-slate-400">
          v{BRAND_CONFIG.version} • {BRAND_CONFIG.productName}
        </span>
      </motion.div>
    </div>
  );
}
