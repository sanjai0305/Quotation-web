/**
 * 🌿 Centralized Zogoal Design System & Theme Configuration
 * Extracted directly from the official zogoal.com design language.
 */
export const zogoalTheme = {
  // Brand Colors
  primary: "#173F35",       // Deep Zogoal Green
  primaryHover: "#112F28",  // Darker Green for Hover
  secondary: "#6F9585",     // Muted Sage Green
  secondaryHover: "#5B7E70",
  background: "#F5F7F2",    // Warm Off-White
  surface: "#FFFFFF",       // Soft White
  border: "#D7E1DA",        // Soft Sage Gray
  borderLight: "#E8EFEA",
  text: "#173F35",          // Deep Green / Charcoal for Primary Text
  textDark: "#0F2822",
  mutedText: "#5D7169",     // Muted Green Gray
  accent: "#173F35",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",

  // Tailwind class helpers for easy reference across components
  classes: {
    bgApp: "bg-[#F5F7F2]",
    bgSurface: "bg-white",
    bgPrimary: "bg-[#173F35] hover:bg-[#112F28] text-white",
    bgSecondary: "bg-[#6F9585] hover:bg-[#5B7E70] text-white",
    bgOutline: "bg-white border border-[#D7E1DA] text-[#173F35] hover:bg-[#F5F7F2]",
    borderSage: "border-[#D7E1DA]",
    textPrimary: "text-[#173F35]",
    textMuted: "text-[#5D7169]",
    card: "bg-white border border-[#D7E1DA] rounded-lg shadow-2xs",
    input: "w-full text-xs bg-white border border-[#D7E1DA] rounded-md px-3 py-2 text-[#173F35] focus:outline-none focus:border-[#173F35] focus:ring-1 focus:ring-[#173F35]",
  }
};

export default zogoalTheme;
