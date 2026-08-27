/**
 * 🎨 Quotation Theme Registry & Design System
 * Defines 10 distinct professional quotation themes with comprehensive design tokens.
 * Both the Live Preview and PDF/Word Export engines consume this unified configuration.
 */

export const THEME_PRESETS = {
  // Theme 1: Corporate Blue
  "corporate-blue": {
    id: "corporate-blue",
    name: "Corporate Blue",
    category: "Corporate / IT",
    industry: "IT & Technology",
    subtitle: "Clean corporate blue with structured business typography and modern accents",
    description: "Suitable for IT companies, software firms, consultancies, and modern corporate enterprises.",
    
    // Mini visual preview tokens for theme selection cards
    mini: {
      headerBg: "#1E3A8A",
      accentBg: "#3B82F6",
      tableHeaderBg: "#1E3A8A",
      totalBg: "#1E3A8A",
      badgeColor: "#DBEAFE",
    },

    // Color Palette
    colors: {
      primary: "#1E3A8A",        // Corporate Navy/Blue
      secondary: "#2563EB",      // Vibrant Blue
      accent: "#3B82F6",         // Light Accent Blue
      pageBg: "#FFFFFF",
      cardBg: "#F8FAFC",
      cardBorder: "#E2E8F0",
      
      textPrimary: "#0F172A",    // Slate 900
      textSecondary: "#334155",  // Slate 700
      textMuted: "#64748B",      // Slate 500
      
      headerBg: "#FFFFFF",
      headerText: "#0F172A",
      headerSubtitle: "#2563EB",
      headerBorder: "#1E3A8A",
      
      categoryHeaderBg: "#1E3A8A",
      categoryHeaderText: "#FFFFFF",
      categoryHeaderBadgeBg: "#2563EB",
      categoryHeaderBadgeText: "#FFFFFF",
      
      tableHeaderBg: "#1E3A8A",
      tableHeaderText: "#FFFFFF",
      tableRowAltBg: "#F8FAFC",
      tableBorder: "#E2E8F0",
      tableHoverBg: "#EFF6FF",
      
      totalBoxBg: "#F8FAFC",
      totalBoxBorder: "#CBD5E1",
      grandTotalBg: "#1E3A8A",
      grandTotalText: "#FFFFFF",
      grandTotalLabelText: "#93C5FD",
      
      badgeBg: "#EFF6FF",
      badgeText: "#1E40AF",
      badgeBorder: "#BFDBFE",
      
      divider: "#E2E8F0",
      footerBorder: "#CBD5E1",
    },

    // Layout & Typography Tokens
    layout: {
      fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headingFontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headerStyle: "split-bar",       // Top blue accent bar + split company/doc header
      cardStyle: "modern-bordered",   // Rounded corners with subtle border
      tableStyle: "corporate-grid",   // Crisp corporate table with blue header
      totalStyle: "solid-box",        // Prominent blue grand total bar
      borderRadius: "rounded-lg",
      badgeRadius: "rounded-md",
      borderWeight: "border",
    },
  },

  // Theme 2: Minimal White
  "minimal-white": {
    id: "minimal-white",
    name: "Minimal White",
    category: "Architecture / Professional",
    industry: "Architecture & Design",
    subtitle: "Apple-inspired minimal design with generous whitespace and hairline borders",
    description: "Extremely clean, modern layout ideal for architects, designers, law firms, and boutique studios.",

    mini: {
      headerBg: "#18181B",
      accentBg: "#71717A",
      tableHeaderBg: "#27272A",
      totalBg: "#18181B",
      badgeColor: "#F4F4F5",
    },

    colors: {
      primary: "#18181B",        // Zinc 900
      secondary: "#3F3F46",      // Zinc 700
      accent: "#71717A",         // Zinc 500
      pageBg: "#FFFFFF",
      cardBg: "#FAFAFA",
      cardBorder: "#E4E4E7",
      
      textPrimary: "#09090B",    // Zinc 950
      textSecondary: "#27272A",  // Zinc 800
      textMuted: "#71717A",      // Zinc 500
      
      headerBg: "#FFFFFF",
      headerText: "#09090B",
      headerSubtitle: "#52525B",
      headerBorder: "#E4E4E7",
      
      categoryHeaderBg: "#27272A",
      categoryHeaderText: "#FFFFFF",
      categoryHeaderBadgeBg: "#3F3F46",
      categoryHeaderBadgeText: "#F4F4F5",
      
      tableHeaderBg: "#27272A",
      tableHeaderText: "#FAFAFA",
      tableRowAltBg: "#FAFAFA",
      tableBorder: "#E4E4E7",
      tableHoverBg: "#F4F4F5",
      
      totalBoxBg: "#FAFAFA",
      totalBoxBorder: "#E4E4E7",
      grandTotalBg: "#18181B",
      grandTotalText: "#FFFFFF",
      grandTotalLabelText: "#A1A1AA",
      
      badgeBg: "#F4F4F5",
      badgeText: "#18181B",
      badgeBorder: "#E4E4E7",
      
      divider: "#E4E4E7",
      footerBorder: "#E4E4E7",
    },

    layout: {
      fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headingFontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headerStyle: "clean-minimal",   // Ample whitespace, hairline bottom border
      cardStyle: "clean-flat",        // Ultra-clean light gray flat surface
      tableStyle: "minimal-hairline", // Refined thin borders with generous row padding
      totalStyle: "minimal-box",      // Understated dark total block
      borderRadius: "rounded-md",
      badgeRadius: "rounded-sm",
      borderWeight: "border",
    },
  },

  // Theme 3: Construction Heavy
  "construction-heavy": {
    id: "construction-heavy",
    name: "Construction Heavy",
    category: "Construction",
    industry: "Construction & Civil",
    subtitle: "Heavy dark charcoal with safety amber/orange accents and bold headers",
    description: "Industrial strength design suitable for general contractors, civil engineers, and heavy construction.",

    mini: {
      headerBg: "#0F172A",
      accentBg: "#D97706",
      tableHeaderBg: "#0F172A",
      totalBg: "#D97706",
      badgeColor: "#FEF3C7",
    },

    colors: {
      primary: "#0F172A",        // Slate 900 Heavy Charcoal
      secondary: "#D97706",      // Amber 600 Industrial Amber
      accent: "#B45309",         // Amber 700
      pageBg: "#FFFFFF",
      cardBg: "#FFFBEB",        // Light warm amber tint
      cardBorder: "#FDE68A",
      
      textPrimary: "#020617",    // Slate 950
      textSecondary: "#1E293B",  // Slate 800
      textMuted: "#475569",      // Slate 600
      
      headerBg: "#0F172A",       // Dark industrial banner
      headerText: "#FFFFFF",
      headerSubtitle: "#FBBF24",
      headerBorder: "#D97706",
      
      categoryHeaderBg: "#0F172A",
      categoryHeaderText: "#FBBF24",
      categoryHeaderBadgeBg: "#D97706",
      categoryHeaderBadgeText: "#FFFFFF",
      
      tableHeaderBg: "#0F172A",
      tableHeaderText: "#FBBF24",
      tableRowAltBg: "#FFFDF5",
      tableBorder: "#CBD5E1",
      tableHoverBg: "#FEF3C7",
      
      totalBoxBg: "#FFFBEB",
      totalBoxBorder: "#F59E0B",
      grandTotalBg: "#0F172A",
      grandTotalText: "#FBBF24",
      grandTotalLabelText: "#CBD5E1",
      
      badgeBg: "#FEF3C7",
      badgeText: "#92400E",
      badgeBorder: "#FCD34D",
      
      divider: "#E2E8F0",
      footerBorder: "#CBD5E1",
    },

    layout: {
      fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headingFontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headerStyle: "industrial-slab", // Heavy dark block header with amber border
      cardStyle: "industrial-bold",   // Solid borders with subtle amber tint
      tableStyle: "industrial-grid",   // Heavy table headers with yellow/amber highlights
      totalStyle: "industrial-total",  // High-contrast dark charcoal with amber text
      borderRadius: "rounded-md",
      badgeRadius: "rounded",
      borderWeight: "border-2",
    },
  },

  // Theme 4: Luxury Black & Gold
  "luxury-gold": {
    id: "luxury-gold",
    name: "Luxury Black & Gold",
    category: "Interior Design / Premium",
    industry: "Interior & Luxury",
    subtitle: "Deep charcoal with metallic gold typography and elegant borders",
    description: "High-end luxury aesthetic for interior designers, luxury renovators, architects, and premium brands.",

    mini: {
      headerBg: "#09090B",
      accentBg: "#CA8A04",
      tableHeaderBg: "#18181B",
      totalBg: "#09090B",
      badgeColor: "#FEF08A",
    },

    colors: {
      primary: "#09090B",        // Obsidian Black
      secondary: "#CA8A04",      // Gold Accent
      accent: "#EAB308",         // Metallic Gold
      pageBg: "#FFFFFF",
      cardBg: "#FAFAF9",        // Stone 50
      cardBorder: "#E7E5E4",
      
      textPrimary: "#0C0A09",    // Stone 950
      textSecondary: "#292524",  // Stone 800
      textMuted: "#78716C",      // Stone 500
      
      headerBg: "#09090B",       // Deep Obsidian Header
      headerText: "#FACC15",     // Brilliant Gold
      headerSubtitle: "#FEF08A", // Soft Gold
      headerBorder: "#CA8A04",
      
      categoryHeaderBg: "#18181B",
      categoryHeaderText: "#FACC15",
      categoryHeaderBadgeBg: "#854D0E",
      categoryHeaderBadgeText: "#FEF08A",
      
      tableHeaderBg: "#18181B",
      tableHeaderText: "#FACC15",
      tableRowAltBg: "#FAFAF9",
      tableBorder: "#E7E5E4",
      tableHoverBg: "#FEF9C3",
      
      totalBoxBg: "#FAFAF9",
      totalBoxBorder: "#CA8A04",
      grandTotalBg: "#09090B",
      grandTotalText: "#FACC15",
      grandTotalLabelText: "#D6D3D1",
      
      badgeBg: "#FEF9C3",
      badgeText: "#854D0E",
      badgeBorder: "#FDE047",
      
      divider: "#E7E5E4",
      footerBorder: "#D6D3D1",
    },

    layout: {
      fontFamily: "Georgia, Cambria, 'Times New Roman', serif",
      headingFontFamily: "Georgia, Cambria, 'Times New Roman', serif",
      headerStyle: "luxury-crest",     // Dark obsidian crest header with gold divider
      cardStyle: "luxury-framed",      // Elegant framed card with gold accents
      tableStyle: "luxury-gold-grid",  // Premium serif typography with gold column totals
      totalStyle: "luxury-gold-slab",  // Obsidian & gold high-contrast total box
      borderRadius: "rounded-lg",
      badgeRadius: "rounded-md",
      borderWeight: "border",
    },
  },

  // Theme 5: Paint Contractor
  "paint-contractor": {
    id: "paint-contractor",
    name: "Paint Contractor",
    category: "Painting",
    industry: "Painting & Renovation",
    subtitle: "Vibrant teal & emerald accents, clean white background and rate-per-sqft badges",
    description: "Designed specifically for painting contractors, waterproofing, surface coating, and finishing experts.",

    mini: {
      headerBg: "#0F766E",
      accentBg: "#0D9488",
      tableHeaderBg: "#0F766E",
      totalBg: "#0F766E",
      badgeColor: "#CCFBF1",
    },

    colors: {
      primary: "#0F766E",        // Teal 700
      secondary: "#0D9488",      // Teal 600
      accent: "#059669",         // Emerald 600
      pageBg: "#FFFFFF",
      cardBg: "#F0FDFA",        // Light teal tint
      cardBorder: "#CCFBF1",
      
      textPrimary: "#134E4A",    // Teal 900
      textSecondary: "#115E59",  // Teal 800
      textMuted: "#4B5563",      // Gray 600
      
      headerBg: "#0F766E",       // Teal Header Banner
      headerText: "#FFFFFF",
      headerSubtitle: "#99F6E4",
      headerBorder: "#0D9488",
      
      categoryHeaderBg: "#0F766E",
      categoryHeaderText: "#FFFFFF",
      categoryHeaderBadgeBg: "#0D9488",
      categoryHeaderBadgeText: "#FFFFFF",
      
      tableHeaderBg: "#0F766E",
      tableHeaderText: "#FFFFFF",
      tableRowAltBg: "#F0FDFA",
      tableBorder: "#CCFBF1",
      tableHoverBg: "#CCFBF1",
      
      totalBoxBg: "#F0FDFA",
      totalBoxBorder: "#99F6E4",
      grandTotalBg: "#0F766E",
      grandTotalText: "#FFFFFF",
      grandTotalLabelText: "#99F6E4",
      
      badgeBg: "#CCFBF1",
      badgeText: "#0F766E",
      badgeBorder: "#5EEAD4",
      
      divider: "#E5E7EB",
      footerBorder: "#CBD5E1",
    },

    layout: {
      fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headingFontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headerStyle: "banner-dark",     // Full-width teal banner with white typography
      cardStyle: "tinted-card",       // Soft teal background with crisp borders
      tableStyle: "fresh-table",      // Teal header with highlighted rate-per-sqft column
      totalStyle: "teal-slab",        // Teal grand total banner
      borderRadius: "rounded-xl",
      badgeRadius: "rounded-full",
      borderWeight: "border",
    },
  },

  // Theme 6: Modern Gradient
  "modern-gradient": {
    id: "modern-gradient",
    name: "Modern Gradient",
    category: "Modern Business",
    industry: "Startup & SaaS",
    subtitle: "Subtle violet-indigo gradients, rounded contemporary cards and modern typography",
    description: "Contemporary SaaS appearance for digital agencies, tech startups, and modern service firms.",

    mini: {
      headerBg: "#4F46E5",
      accentBg: "#7C3AED",
      tableHeaderBg: "#4338CA",
      totalBg: "#4F46E5",
      badgeColor: "#EDE9FE",
    },

    colors: {
      primary: "#4F46E5",        // Indigo 600
      secondary: "#7C3AED",      // Violet 600
      accent: "#6366F1",         // Indigo 500
      pageBg: "#FFFFFF",
      cardBg: "#FAFAFE",
      cardBorder: "#E0E7FF",
      
      textPrimary: "#1E1B4B",    // Indigo 950
      textSecondary: "#312E81",  // Indigo 900
      textMuted: "#6B7280",      // Gray 500
      
      headerBg: "linear-gradient(135deg, #3730A3 0%, #4F46E5 60%, #7C3AED 100%)",
      headerText: "#FFFFFF",
      headerSubtitle: "#C7D2FE",
      headerBorder: "#4F46E5",
      
      categoryHeaderBg: "linear-gradient(135deg, #4338CA 0%, #6366F1 100%)",
      categoryHeaderText: "#FFFFFF",
      categoryHeaderBadgeBg: "#312E81",
      categoryHeaderBadgeText: "#E0E7FF",
      
      tableHeaderBg: "#4338CA",
      tableHeaderText: "#FFFFFF",
      tableRowAltBg: "#F5F3FF",
      tableBorder: "#E0E7FF",
      tableHoverBg: "#EDE9FE",
      
      totalBoxBg: "#FAFAFE",
      totalBoxBorder: "#C7D2FE",
      grandTotalBg: "linear-gradient(135deg, #4338CA 0%, #6366F1 100%)",
      grandTotalText: "#FFFFFF",
      grandTotalLabelText: "#C7D2FE",
      
      badgeBg: "#EDE9FE",
      badgeText: "#5B21B6",
      badgeBorder: "#DDD6FE",
      
      divider: "#E5E7EB",
      footerBorder: "#E0E7FF",
    },

    layout: {
      fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headingFontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headerStyle: "gradient-stripe", // Sleek gradient top hero with rounded badges
      cardStyle: "modern-floating",   // Smooth rounded-2xl cards with soft indigo borders
      tableStyle: "gradient-grid",    // Gradient category header with rounded pill badges
      totalStyle: "gradient-pill",    // Modern gradient grand total card
      borderRadius: "rounded-2xl",
      badgeRadius: "rounded-full",
      borderWeight: "border",
    },
  },

  // Theme 7: Executive Navy
  "executive-navy": {
    id: "executive-navy",
    name: "Executive Navy",
    category: "Corporate / Enterprise",
    industry: "Enterprise & Boardroom",
    subtitle: "Deep executive navy with royal blue accents, sharp structure and strong hierarchy",
    description: "Executive boardroom presentation tailored for enterprise bids, institutional projects, and tenders.",

    mini: {
      headerBg: "#0A192F",
      accentBg: "#1E3A8A",
      tableHeaderBg: "#0A192F",
      totalBg: "#0A192F",
      badgeColor: "#E2E8F0",
    },

    colors: {
      primary: "#0A192F",        // Deep Midnight Navy
      secondary: "#1E3A8A",      // Corporate Blue
      accent: "#2563EB",         // Royal Blue
      pageBg: "#FFFFFF",
      cardBg: "#FFFFFF",
      cardBorder: "#CBD5E1",
      
      textPrimary: "#020617",    // Slate 950
      textSecondary: "#0F172A",  // Slate 900
      textMuted: "#475569",      // Slate 600
      
      headerBg: "#0A192F",       // Deep Midnight Navy Header
      headerText: "#FFFFFF",
      headerSubtitle: "#93C5FD",
      headerBorder: "#2563EB",
      
      categoryHeaderBg: "#0A192F",
      categoryHeaderText: "#FFFFFF",
      categoryHeaderBadgeBg: "#1E3A8A",
      categoryHeaderBadgeText: "#93C5FD",
      
      tableHeaderBg: "#0A192F",
      tableHeaderText: "#FFFFFF",
      tableRowAltBg: "#F8FAFC",
      tableBorder: "#CBD5E1",
      tableHoverBg: "#F1F5F9",
      
      totalBoxBg: "#FFFFFF",
      totalBoxBorder: "#94A3B8",
      grandTotalBg: "#0A192F",
      grandTotalText: "#FFFFFF",
      grandTotalLabelText: "#93C5FD",
      
      badgeBg: "#F1F5F9",
      badgeText: "#0A192F",
      badgeBorder: "#CBD5E1",
      
      divider: "#CBD5E1",
      footerBorder: "#94A3B8",
    },

    layout: {
      fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headingFontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headerStyle: "executive-boxed", // Heavy midnight navy banner with sharp lines
      cardStyle: "executive-sharp",   // Crisp rectangular cards with strong borders
      tableStyle: "executive-table",  // Sharp grid table with bold headers
      totalStyle: "executive-slab",   // Midnight navy solid total block
      borderRadius: "rounded-xs",
      badgeRadius: "rounded-none",
      borderWeight: "border",
    },
  },

  // Theme 8: Elegant Green
  "elegant-green": {
    id: "elegant-green",
    name: "Elegant Green",
    category: "Business / Services",
    industry: "Services & Commercial",
    subtitle: "Deep forest green with soft sage accents and refined section separators",
    description: "Harmonious and trustworthy design for commercial services, landscaping, facilities, and maintenance.",

    mini: {
      headerBg: "#14532D",
      accentBg: "#16A34A",
      tableHeaderBg: "#14532D",
      totalBg: "#14532D",
      badgeColor: "#DCFCE7",
    },

    colors: {
      primary: "#14532D",        // Green 900 Forest Green
      secondary: "#166534",      // Green 800
      accent: "#16A34A",         // Green 600
      pageBg: "#FFFFFF",
      cardBg: "#F0FDF4",        // Green 50 Soft Sage
      cardBorder: "#BBF7D0",
      
      textPrimary: "#052E16",    // Green 950
      textSecondary: "#14532D",  // Green 900
      textMuted: "#4B5563",      // Gray 600
      
      headerBg: "#FFFFFF",
      headerText: "#052E16",
      headerSubtitle: "#166534",
      headerBorder: "#14532D",
      
      categoryHeaderBg: "#14532D",
      categoryHeaderText: "#FFFFFF",
      categoryHeaderBadgeBg: "#166534",
      categoryHeaderBadgeText: "#DCFCE7",
      
      tableHeaderBg: "#14532D",
      tableHeaderText: "#FFFFFF",
      tableRowAltBg: "#F0FDF4",
      tableBorder: "#DCFCE7",
      tableHoverBg: "#DCFCE7",
      
      totalBoxBg: "#F0FDF4",
      totalBoxBorder: "#86EFAC",
      grandTotalBg: "#14532D",
      grandTotalText: "#FFFFFF",
      grandTotalLabelText: "#86EFAC",
      
      badgeBg: "#DCFCE7",
      badgeText: "#14532D",
      badgeBorder: "#86EFAC",
      
      divider: "#E5E7EB",
      footerBorder: "#86EFAC",
    },

    layout: {
      fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headingFontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headerStyle: "forest-ribbon",   // Clean white header with forest green accent band
      cardStyle: "sage-card",         // Soft sage cards with gentle rounded corners
      tableStyle: "forest-table",     // Deep forest header with clean alternating rows
      totalStyle: "forest-total",     // Deep green grand total block
      borderRadius: "rounded-lg",
      badgeRadius: "rounded-md",
      borderWeight: "border",
    },
  },

  // Theme 9: Modern Slate
  "modern-slate": {
    id: "modern-slate",
    name: "Modern Slate",
    category: "Engineering / Professional",
    industry: "Engineering & Technical",
    subtitle: "Graphite slate with cool grey surfaces and structured technical grid",
    description: "Clean engineering aesthetic with precision grid layout for mechanical, electrical, and civil projects.",

    mini: {
      headerBg: "#334155",
      accentBg: "#0284C7",
      tableHeaderBg: "#334155",
      totalBg: "#334155",
      badgeColor: "#E0F2FE",
    },

    colors: {
      primary: "#334155",        // Slate 700
      secondary: "#1E293B",      // Slate 800
      accent: "#0284C7",         // Sky 600 Technical Blue
      pageBg: "#FFFFFF",
      cardBg: "#F8FAFC",        // Slate 50
      cardBorder: "#E2E8F0",
      
      textPrimary: "#0F172A",    // Slate 900
      textSecondary: "#334155",  // Slate 700
      textMuted: "#64748B",      // Slate 500
      
      headerBg: "#334155",       // Slate Graphite Header
      headerText: "#FFFFFF",
      headerSubtitle: "#38BDF8",
      headerBorder: "#0284C7",
      
      categoryHeaderBg: "#334155",
      categoryHeaderText: "#FFFFFF",
      categoryHeaderBadgeBg: "#1E293B",
      categoryHeaderBadgeText: "#7DD3FC",
      
      tableHeaderBg: "#334155",
      tableHeaderText: "#FFFFFF",
      tableRowAltBg: "#F8FAFC",
      tableBorder: "#E2E8F0",
      tableHoverBg: "#E0F2FE",
      
      totalBoxBg: "#F8FAFC",
      totalBoxBorder: "#CBD5E1",
      grandTotalBg: "#334155",
      grandTotalText: "#FFFFFF",
      grandTotalLabelText: "#7DD3FC",
      
      badgeBg: "#E0F2FE",
      badgeText: "#0369A1",
      badgeBorder: "#BAE6FD",
      
      divider: "#E2E8F0",
      footerBorder: "#CBD5E1",
    },

    layout: {
      fontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headingFontFamily: "Inter, system-ui, -apple-system, sans-serif",
      headerStyle: "slate-tech",       // Technical slate header with blue accent line
      cardStyle: "technical-panel",    // Cool slate panels with sharp data grid
      tableStyle: "structured-grid",   // Engineered precision table layout
      totalStyle: "slate-total",       // Structured slate total container
      borderRadius: "rounded-md",
      badgeRadius: "rounded-sm",
      borderWeight: "border",
    },
  },

  // Theme 10: Premium Burgundy
  "premium-burgundy": {
    id: "premium-burgundy",
    name: "Premium Burgundy",
    category: "Premium Services",
    industry: "Luxury & Hospitality",
    subtitle: "Deep wine burgundy with warm cream background and sophisticated typography",
    description: "Exclusive luxury styling for hospitality, boutique event decor, premium services, and elite renovations.",

    mini: {
      headerBg: "#831843",
      accentBg: "#BE185D",
      tableHeaderBg: "#831843",
      totalBg: "#831843",
      badgeColor: "#FCE7F3",
    },

    colors: {
      primary: "#831843",        // Pink 900 / Deep Burgundy
      secondary: "#9D174D",      // Pink 800
      accent: "#DB2777",         // Pink 600
      pageBg: "#FFFFFF",
      cardBg: "#FFF1F2",        // Rose 50
      cardBorder: "#FECDD3",
      
      textPrimary: "#4C0519",    // Rose 950
      textSecondary: "#831843",  // Rose 900
      textMuted: "#6B7280",      // Gray 500
      
      headerBg: "#831843",       // Deep Wine Burgundy Header
      headerText: "#FFFFFF",
      headerSubtitle: "#FBCFE8",
      headerBorder: "#BE185D",
      
      categoryHeaderBg: "#831843",
      categoryHeaderText: "#FFFFFF",
      categoryHeaderBadgeBg: "#9D174D",
      categoryHeaderBadgeText: "#FCE7F3",
      
      tableHeaderBg: "#831843",
      tableHeaderText: "#FFFFFF",
      tableRowAltBg: "#FFF1F2",
      tableBorder: "#FECDD3",
      tableHoverBg: "#FCE7F3",
      
      totalBoxBg: "#FFF1F2",
      totalBoxBorder: "#FDA4AF",
      grandTotalBg: "#831843",
      grandTotalText: "#FFFFFF",
      grandTotalLabelText: "#FBCFE8",
      
      badgeBg: "#FCE7F3",
      badgeText: "#831843",
      badgeBorder: "#F472B6",
      
      divider: "#E5E7EB",
      footerBorder: "#FDA4AF",
    },

    layout: {
      fontFamily: "Georgia, Cambria, serif",
      headingFontFamily: "Georgia, Cambria, serif",
      headerStyle: "wine-elegance",     // Deep burgundy header with rose-gold accents
      cardStyle: "burgundy-framed",     // Warm cream-rose framed cards
      tableStyle: "wine-table",         // Elegant table headers with warm alternating rows
      totalStyle: "wine-total",         // Solid burgundy grand total block
      borderRadius: "rounded-xl",
      badgeRadius: "rounded-md",
      borderWeight: "border",
    },
  },
};

export const DEFAULT_THEME_ID = "corporate-blue";

/** Alias mapping to safely resolve legacy or alternate theme IDs */
export const THEME_ALIASES = {
  "corporate": "corporate-blue",
  "corporateblue": "corporate-blue",
  "corporate-blue": "corporate-blue",
  "classic": "corporate-blue",
  "classic-business": "corporate-blue",
  "classicbusiness": "corporate-blue",
  "business-pro": "corporate-blue",
  "enterprise": "executive-navy",
  "enterprise-proposal": "executive-navy",
  
  "minimal": "minimal-white",
  "minimalwhite": "minimal-white",
  "minimal-white": "minimal-white",
  "compact": "minimal-white",

  "construction": "construction-heavy",
  "construction-yellow": "construction-heavy",
  "construction-heavy": "construction-heavy",
  "contractor": "construction-heavy",
  "heavy": "construction-heavy",

  "luxury": "luxury-gold",
  "luxury-gold": "luxury-gold",
  "luxurygold": "luxury-gold",
  "luxury-black-gold": "luxury-gold",
  "obsidian": "luxury-gold",
  "sovereign": "luxury-gold",

  "paint": "paint-contractor",
  "paint-contractor": "paint-contractor",
  "paintcontractor": "paint-contractor",

  "gradient": "modern-gradient",
  "modern-gradient": "modern-gradient",
  "moderngradient": "modern-gradient",
  "modern": "modern-gradient",
  "signature": "modern-gradient",

  "executive": "executive-navy",
  "executive-navy": "executive-navy",
  "executivenavy": "executive-navy",
  "executive-proposal": "executive-navy",
  "executiveproposal": "executive-navy",

  "elegant": "elegant-green",
  "elegant-green": "elegant-green",
  "elegantgreen": "elegant-green",
  "invoice-hybrid": "elegant-green",
  "invoicehybrid": "elegant-green",

  "slate": "modern-slate",
  "modern-slate": "modern-slate",
  "modernslate": "modern-slate",
  "engineering": "modern-slate",

  "burgundy": "premium-burgundy",
  "premium-burgundy": "premium-burgundy",
  "premiumburgundy": "premium-burgundy",
  "creative-studio": "premium-burgundy",
  "creativestudio": "premium-burgundy",
};

/** Get theme configuration by ID */
export function getThemeById(themeId) {
  if (!themeId) return THEME_PRESETS[DEFAULT_THEME_ID];
  const normalized = String(themeId).toLowerCase().trim();
  const canonicalId = THEME_ALIASES[normalized] || normalized;
  return THEME_PRESETS[canonicalId] || THEME_PRESETS[DEFAULT_THEME_ID];
}

/** Get list of all 10 theme configurations in order */
export function getAllThemes() {
  return Object.values(THEME_PRESETS);
}

export default THEME_PRESETS;
