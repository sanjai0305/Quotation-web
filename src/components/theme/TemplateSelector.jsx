import React, { useRef } from "react";
import { Check, FileText, FileCode, Edit3, Download, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { FORMAT_TYPES, getTemplatesByFormat } from "../../utils/templateRegistry.js";
import { getAllThemes, getThemeById } from "../../config/quotationThemes.js";

/**
 * 🎨 TemplateSelector — Professional 10-Theme Customization Strip & Format Switcher
 * Renders rich theme preview cards with mini design samples, category badges, and instant selection.
 */
export default function TemplateSelector({
  selectedTemplate = "corporate-blue",
  selectedFormat = "pdf",
  onSelectFormat,
  onSelectTemplate,
  onEdit,
  onExport,
  isExporting = false,
}) {
  const scrollContainerRef = useRef(null);
  const currentFormatObj = FORMAT_TYPES.find((f) => f.id === selectedFormat) || FORMAT_TYPES[0];
  const allThemes = getAllThemes();
  const currentThemeObj = getThemeById(selectedTemplate);

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === "left" ? -280 : 280;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const handleFormatChange = (fmtId) => {
    if (onSelectFormat) onSelectFormat(fmtId);
  };

  return (
    <div className="bg-white border-b border-slate-200 shadow-xs sticky top-0 z-30 print:hidden transition-all">
      
      {/* ── TOP CONTROL BAR: FORMAT TABS + ACTIONS ── */}
      <div className="px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80">
        
        {/* Left: Format Selector Tabs */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 hidden sm:inline">
            Export Format:
          </span>
          <div className="flex items-center bg-slate-200/80 p-1 rounded-xl gap-1">
            {FORMAT_TYPES.map((fmt) => {
              const isSelected = selectedFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  onClick={() => handleFormatChange(fmt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? "bg-[#173F35] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                  }`}
                  title={fmt.description}
                >
                  {fmt.id === "docx" ? <FileCode size={14} /> : <FileText size={14} />}
                  <span>{fmt.label}</span>
                </button>
              );
            })}
          </div>

          {selectedFormat === "pdf" && (
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 font-medium pl-2 border-l border-slate-200">
              <Sparkles size={13} className="text-amber-500" />
              <span>Theme: <strong className="text-slate-900 font-bold">{currentThemeObj.name}</strong></span>
            </div>
          )}
        </div>

        {/* Right: Quick Action Buttons */}
        <div className="flex items-center gap-2 ml-auto">
          {onEdit && (
            <button
              onClick={onEdit}
              className="px-3 py-1.5 text-slate-700 hover:bg-white hover:text-slate-900 rounded-lg transition-all border border-slate-200 bg-slate-100/80 shadow-2xs cursor-pointer flex items-center gap-1.5 text-xs font-bold"
              title="Edit Quotation Form Details"
            >
              <Edit3 size={13} />
              <span>Edit Details</span>
            </button>
          )}

          {onExport && (
            <button
              onClick={onExport}
              disabled={isExporting}
              className="px-4 py-1.5 bg-[#173F35] hover:bg-[#112F28] active:scale-98 text-white text-xs font-bold rounded-lg shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              title={`Generate ${currentFormatObj.name}`}
            >
              <Download size={14} />
              <span>{isExporting ? "Generating..." : `Export ${currentFormatObj.label}`}</span>
            </button>
          )}
        </div>
      </div>

      {/* ── 10 THEMES SELECTOR CARDS STRIP (PDF Mode) ── */}
      {selectedFormat === "pdf" && (
        <div className="px-3 sm:px-6 py-3 bg-white">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center gap-1.5">
                <span>Choose Quotation Theme</span>
                <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                  10 Themes
                </span>
              </h2>
            </div>

            {/* Scroll Navigation Arrows for desktop/tablet */}
            <div className="hidden sm:flex items-center gap-1">
              <button
                onClick={() => scroll("left")}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer border border-slate-200"
                title="Scroll Left"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                onClick={() => scroll("right")}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer border border-slate-200"
                title="Scroll Right"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          {/* Theme Cards Horizontal Responsive Container */}
          <div
            ref={scrollContainerRef}
            className="flex items-stretch gap-3 overflow-x-auto pb-1 pt-0.5 snap-x snap-mandatory scroll-smooth [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-200"
          >
            {allThemes.map((theme) => {
              const isSelected = selectedTemplate === theme.id;
              const mini = theme.mini || {};

              return (
                <button
                  key={theme.id}
                  onClick={() => onSelectTemplate && onSelectTemplate(theme.id)}
                  className={`min-w-[170px] sm:min-w-[190px] max-w-[210px] flex-1 p-2.5 rounded-xl border-2 transition-all duration-200 text-left flex flex-col justify-between shrink-0 snap-start cursor-pointer group relative ${
                    isSelected
                      ? "border-[#173F35] bg-[#F4F8F6] shadow-md ring-2 ring-[#173F35]/20"
                      : "border-slate-200 bg-white hover:border-slate-400 hover:shadow-xs"
                  }`}
                >
                  {/* Selected Indicator Badge */}
                  {isSelected && (
                    <div className="absolute top-2 right-2 z-10 w-5 h-5 rounded-full bg-[#173F35] text-white flex items-center justify-center shadow-xs">
                      <Check size={12} strokeWidth={3} />
                    </div>
                  )}

                  {/* 🖼️ MINI VISUAL THEME PREVIEW MOCKUP */}
                  <div className="w-full h-18 rounded-lg overflow-hidden border border-slate-200 bg-white p-1 mb-2.5 flex flex-col justify-between shadow-2xs group-hover:scale-[1.02] transition-transform">
                    
                    {/* Mockup Header Stripe */}
                    <div
                      className="w-full h-4 rounded-xs px-1.5 flex items-center justify-between"
                      style={{ background: mini.headerBg || theme.colors.primary }}
                    >
                      <div className="w-8 h-1 rounded-full bg-white/80" />
                      <div className="w-4 h-1 rounded-full bg-white/60" />
                    </div>

                    {/* Mockup Table Lines */}
                    <div className="space-y-0.5 px-0.5">
                      <div
                        className="w-full h-1.5 rounded-xs"
                        style={{ background: mini.tableHeaderBg || theme.colors.tableHeaderBg }}
                      />
                      <div className="flex gap-1">
                        <div className="w-2/3 h-1 bg-slate-100 rounded-xs" />
                        <div
                          className="w-1/3 h-1 rounded-xs"
                          style={{ background: mini.accentBg || theme.colors.accent }}
                        />
                      </div>
                      <div className="flex gap-1">
                        <div className="w-2/3 h-1 bg-slate-100 rounded-xs" />
                        <div className="w-1/3 h-1 bg-slate-200 rounded-xs" />
                      </div>
                    </div>

                    {/* Mockup Total Pill */}
                    <div className="flex justify-end pt-0.5">
                      <div
                        className="w-12 h-2 rounded-xs flex items-center justify-center"
                        style={{ background: mini.totalBg || theme.colors.grandTotalBg }}
                      >
                        <div className="w-7 h-0.5 bg-white/90 rounded-full" />
                      </div>
                    </div>
                  </div>

                  {/* Theme Info & Category */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                        isSelected
                          ? "bg-[#173F35] text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}>
                        {theme.category.split('/')[0].trim()}
                      </span>
                    </div>

                    <h3 className={`font-bold text-xs leading-tight ${
                      isSelected ? "text-[#173F35]" : "text-slate-900 group-hover:text-slate-800"
                    }`}>
                      {theme.name}
                    </h3>

                    <p className="text-[10px] text-slate-500 leading-snug line-clamp-1">
                      {theme.subtitle}
                    </p>
                  </div>

                  {/* Selected Footer Pill */}
                  <div className="pt-2 mt-1 border-t border-slate-100 flex items-center justify-between">
                    <span className={`text-[10px] font-bold ${
                      isSelected ? "text-[#173F35]" : "text-slate-400 group-hover:text-slate-600"
                    }`}>
                      {isSelected ? "✓ Active Theme" : "Select Theme"}
                    </span>
                    <div
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ background: theme.colors.primary }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Word Format Info Strip */}
      {selectedFormat === "docx" && (
        <div className="px-4 sm:px-6 py-2.5 bg-blue-50/70 border-t border-blue-100 flex items-center gap-2 text-xs font-semibold text-blue-900">
          <FileCode size={15} className="text-blue-700 shrink-0" />
          <span>Editable Microsoft Word (.docx) proposal with formatted tables, cover data, and calculated rates.</span>
        </div>
      )}
    </div>
  );
}