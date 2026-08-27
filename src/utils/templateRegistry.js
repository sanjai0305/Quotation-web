import { THEME_PRESETS, getAllThemes, getThemeById, DEFAULT_THEME_ID, THEME_ALIASES } from "../config/quotationThemes.js";

/**
 * 🎨 TemplateRegistry — Unified Quotation Theme & Format Architecture
 * Maps the 10 official quotation themes to PDF and Word export workflows.
 */

export const FORMAT_TYPES = [
  { id: "pdf", label: "PDF", name: "PDF Document", icon: "📄", description: "Print-ready vector PDF proposal" },
  { id: "docx", label: "WORD", name: "Microsoft Word", icon: "📝", description: "Native editable Word document (.docx)" },
];

export const TEMPLATE_COLLECTIONS = {
  pdf: getAllThemes().map((t) => ({
    id: t.id,
    name: t.name,
    format: "pdf",
    category: t.category,
    industry: t.industry,
    subtitle: t.subtitle,
    description: t.description,
    mini: t.mini,
    color: t.colors.primary,
    rendererKey: t.id,
  })),

  docx: [
    {
      id: "word-standard",
      name: "Editable Word Document",
      format: "docx",
      category: "Document",
      subtitle: "Native Microsoft Word Document (.docx)",
      color: "#1E3A8A",
      rendererKey: "docx",
    },
  ],
};

/** Get templates for a specific format */
export function getTemplatesByFormat(format = "pdf") {
  const normalized = format.toLowerCase();
  return TEMPLATE_COLLECTIONS[normalized] || TEMPLATE_COLLECTIONS.pdf;
}

/** Find template object by ID across all formats */
export function getTemplateDetails(templateId) {
  const theme = getThemeById(templateId);
  return {
    id: theme.id,
    name: theme.name,
    format: "pdf",
    category: theme.category,
    industry: theme.industry,
    subtitle: theme.subtitle,
    description: theme.description,
    mini: theme.mini,
    color: theme.colors.primary,
    rendererKey: theme.id,
  };
}

/** Get default template for a format */
export function getDefaultTemplateForFormat(format = "pdf") {
  if (format === "docx") return TEMPLATE_COLLECTIONS.docx[0];
  return TEMPLATE_COLLECTIONS.pdf[0];
}

export { THEME_PRESETS, getAllThemes, getThemeById, DEFAULT_THEME_ID, THEME_ALIASES };
