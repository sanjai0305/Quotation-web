import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, CheckCircle2, Sparkles } from "lucide-react";
import { THEME_ALIASES } from "../../config/quotationThemes";
import { BRAND_CONFIG } from "../../config/branding";

/**
 * 🎨 THEME CONFIGURATION FOR LOGO-CENTRIC EXPORT PROCESSING
 * Each theme provides distinct accent colors, orbital styling, ambient glow,
 * and custom status messaging without rendering any quotation previews.
 */
const EXPORT_THEME_CONFIGS = {
  "corporate-blue": {
    title: "Corporate Blue",
    screenBg: "bg-white",
    glowColor: "rgba(37, 99, 235, 0.18)",
    accentColor: "#2563EB",
    secondaryAccent: "#1E3A8A",
    statusText: "Preparing Corporate Export...",
    isDark: false,
  },
  "minimal-white": {
    title: "Minimal White",
    screenBg: "bg-[#FAFAFA]",
    glowColor: "rgba(113, 113, 122, 0.10)",
    accentColor: "#52525B",
    secondaryAccent: "#18181B",
    statusText: "Preparing Export...",
    isDark: false,
  },
  "construction-heavy": {
    title: "Construction Heavy",
    screenBg: "bg-white",
    glowColor: "rgba(217, 119, 6, 0.22)",
    accentColor: "#D97706",
    secondaryAccent: "#B45309",
    statusText: "Preparing Construction Export...",
    isDark: false,
  },
  "luxury-gold": {
    title: "Luxury Black & Gold",
    screenBg: "bg-[#09090B]",
    glowColor: "rgba(234, 179, 8, 0.25)",
    accentColor: "#EAB308",
    secondaryAccent: "#CA8A04",
    statusText: "Preparing Premium Export...",
    isDark: true,
  },
  "paint-contractor": {
    title: "Paint Contractor",
    screenBg: "bg-white",
    glowColor: "rgba(13, 148, 136, 0.20)",
    accentColor: "#0D9488",
    secondaryAccent: "#0F766E",
    statusText: "Preparing Painting Export...",
    isDark: false,
  },
  "modern-gradient": {
    title: "Modern Gradient",
    screenBg: "bg-[#FAFAFE]",
    glowColor: "rgba(99, 102, 241, 0.22)",
    accentColor: "#6366F1",
    secondaryAccent: "#4F46E5",
    statusText: "Preparing Export...",
    isDark: false,
  },
  "executive-navy": {
    title: "Executive Navy",
    screenBg: "bg-white",
    glowColor: "rgba(30, 58, 138, 0.20)",
    accentColor: "#1E3A8A",
    secondaryAccent: "#0A192F",
    statusText: "Preparing Executive Export...",
    isDark: false,
  },
  "elegant-green": {
    title: "Elegant Green",
    screenBg: "bg-white",
    glowColor: "rgba(22, 163, 74, 0.18)",
    accentColor: "#16A34A",
    secondaryAccent: "#14532D",
    statusText: "Preparing Export...",
    isDark: false,
  },
  "modern-slate": {
    title: "Modern Slate",
    screenBg: "bg-white",
    glowColor: "rgba(2, 132, 199, 0.20)",
    accentColor: "#0284C7",
    secondaryAccent: "#334155",
    statusText: "Preparing Technical Export...",
    isDark: false,
  },
  "premium-burgundy": {
    title: "Premium Burgundy",
    screenBg: "bg-white",
    glowColor: "rgba(219, 39, 119, 0.20)",
    accentColor: "#BE185D",
    secondaryAccent: "#831843",
    statusText: "Preparing Premium Export...",
    isDark: false,
  },
};

/** Resolve theme configuration with fallback */
function resolveThemeConfig(themeId) {
  const clean = (themeId || "corporate-blue").toLowerCase().trim();
  const canonical = THEME_ALIASES[clean] || clean;
  return EXPORT_THEME_CONFIGS[canonical] || EXPORT_THEME_CONFIGS["corporate-blue"];
}

/**
 * 🌟 ExportTransitionOverlay — Premium Zogoal Branded Document Processing Transition
 * Pure logo-centric enterprise animation with theme-colored orbital resonance.
 * ZERO miniature document preview.
 */
export default function ExportTransitionOverlay({
  isVisible,
  selectedTheme = "corporate-blue",
  onComplete,
}) {
  const [phase, setPhase] = useState(1); // 1: Entrance, 2: Orbiting, 3: Power Pulse, 4: Ready
  const theme = useMemo(() => resolveThemeConfig(selectedTheme), [selectedTheme]);

  useEffect(() => {
    if (!isVisible) {
      setPhase(1);
      return;
    }

    // Accessibility check: Reduced motion
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      const timer = setTimeout(() => {
        if (onComplete) onComplete();
      }, 650);
      return () => clearTimeout(timer);
    }

    // ── PRECISE 4-PHASE LOGO ANIMATION TIMELINE (~1.9s TOTAL) ──
    setPhase(1);

    // Phase 2 (350ms): Theme accent orbital ring powers up
    const t2 = setTimeout(() => setPhase(2), 350);

    // Phase 3 (1150ms): Core logo pulse & ring completion
    const t3 = setTimeout(() => setPhase(3), 1150);

    // Phase 4 (1550ms): Export Ready checkmark appears
    const t4 = setTimeout(() => setPhase(4), 1550);

    // Transition to /export (1900ms)
    const tEnd = setTimeout(() => {
      if (onComplete) onComplete();
    }, 1920);

    return () => {
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(tEnd);
    };
  }, [isVisible, selectedTheme, onComplete]);

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.01 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className={`fixed inset-0 z-[999999] ${theme.screenBg} flex flex-col items-center justify-center p-6 select-none overflow-hidden`}
      >
        {/* ── 1. Soft Ambient Radial Glow ── */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none flex items-center justify-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0.3 }}
            animate={{
              scale: phase >= 2 ? [1, 1.3, 1] : 1,
              opacity: phase >= 3 ? 0.85 : 0.45,
            }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            className="w-[30rem] h-[30rem] sm:w-[38rem] sm:h-[38rem] rounded-full blur-3xl pointer-events-none"
            style={{
              background: `radial-gradient(circle, ${theme.glowColor} 0%, transparent 70%)`,
            }}
          />
        </div>

        {/* ── 2. Hero Centerpiece: Zogoal Logo + Power Orbit ── */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center max-w-sm w-full">
          
          {/* Logo Container with Concentric Orbit Rings */}
          <div className="relative w-36 h-36 flex items-center justify-center mb-6">
            
            {/* Outer Subtle Dashed Orbit Line */}
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
              <circle
                cx="72"
                cy="72"
                r="64"
                stroke={theme.accentColor}
                strokeWidth="1.5"
                strokeDasharray="4 6"
                fill="none"
                opacity={theme.isDark ? "0.35" : "0.25"}
              />
            </svg>

            {/* Dynamic Animated Processing Ring */}
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
              <motion.circle
                cx="72"
                cy="72"
                r="64"
                stroke={theme.accentColor}
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{
                  pathLength: phase >= 3 ? 1 : phase >= 2 ? 0.75 : 0.15,
                  opacity: phase >= 2 ? 1 : 0,
                  rotate: phase >= 2 ? 360 : 0,
                }}
                transition={{
                  pathLength: { duration: 0.85, ease: "easeInOut" },
                  rotate: { duration: 2.4, repeat: Infinity, ease: "linear" },
                  opacity: { duration: 0.3 },
                }}
              />
            </svg>

            {/* Orbiting Energy Dot Particle */}
            {phase >= 2 && phase < 4 && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 flex items-start justify-center pointer-events-none"
              >
                <div
                  className="w-2.5 h-2.5 rounded-full shadow-lg -mt-1.2"
                  style={{
                    backgroundColor: theme.accentColor,
                    boxShadow: `0 0 10px ${theme.accentColor}`,
                  }}
                />
              </motion.div>
            )}

            {/* 🌟 Central Zogoal Logo Frame */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0, filter: "blur(4px)" }}
              animate={{
                scale: phase >= 3 ? [1, 1.05, 1] : 1,
                opacity: 1,
                filter: "blur(0px)",
              }}
              transition={{
                scale: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
                opacity: { duration: 0.35, ease: "easeOut" },
                filter: { duration: 0.35 },
              }}
              className={`w-24 h-24 rounded-3xl ${
                theme.isDark
                  ? "bg-[#18181B] border-slate-700 shadow-2xl shadow-black/60 ring-1 ring-yellow-500/20"
                  : "bg-white border-slate-100 shadow-xl shadow-slate-200/70"
              } border flex items-center justify-center p-3.5 relative overflow-hidden`}
            >
              {/* Shimmer light sweep */}
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: phase >= 2 ? "200%" : "-100%" }}
                transition={{ duration: 0.8, delay: 0.2, ease: "easeInOut" }}
                className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent transform -skew-x-12 pointer-events-none"
              />

              {/* Company Logo Asset */}
              <img
                src={BRAND_CONFIG.logoPath}
                alt={BRAND_CONFIG.logoAlt}
                className="w-full h-full object-contain drop-shadow-xs select-none"
              />
            </motion.div>

            {/* Completion Checkmark Badge */}
            {phase >= 4 && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 450, damping: 25 }}
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg border-2 border-white"
              >
                <Check size={14} className="stroke-[3]" />
              </motion.div>
            )}
          </div>

          {/* ── 3. ZOGOAL Company Brand Wordmark ── */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="space-y-1"
          >
            <h1
              className={`text-xl sm:text-2xl font-black tracking-[0.2em] uppercase font-sans ${
                theme.isDark ? "text-white" : "text-slate-900"
              }`}
            >
              {BRAND_CONFIG.companyNameUpper}
            </h1>
            <p
              className={`text-[11px] font-bold tracking-wider uppercase font-mono ${
                theme.isDark ? "text-slate-400" : "text-slate-400"
              }`}
            >
              Quotation Engine
            </p>
          </motion.div>

          {/* ── 4. Dynamic Processing Status ── */}
          <div className="mt-5 h-7 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {phase < 4 ? (
                <motion.div
                  key="preparing"
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.18 }}
                  className={`text-xs font-bold tracking-wide flex items-center gap-2 ${
                    theme.isDark ? "text-slate-300" : "text-slate-700"
                  }`}
                >
                  <div
                    className="w-1.5 h-1.5 rounded-full animate-ping"
                    style={{ backgroundColor: theme.accentColor }}
                  />
                  <span>{theme.statusText}</span>
                </motion.div>
              ) : (
                <motion.div
                  key="ready"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.18 }}
                  className="text-xs font-black tracking-wide text-emerald-600 flex items-center gap-1.5"
                >
                  <CheckCircle2 size={16} className="text-emerald-500 stroke-[2.5]" />
                  <span>Export Ready ✓</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

      </motion.div>
    </AnimatePresence>
  );
}
