import React, { useState, useEffect, useRef, useMemo } from "react";
import MobileHeader from "../../components/mobile/MobileHeader";
import TemplateSelector from "../../components/theme/TemplateSelector";
import { WordNativeTemplate } from "../../components/theme/NativeFormatPreviews";
import QuotationTemplate from "../../components/quotation/QuotationTemplate";
import { admobManager } from "../../utils/admobManager";
import { localDB } from "../../utils/localDB";
import { normalizeQuotationData } from "../../utils/quotationMapper";
import { getDefaultTemplateForFormat } from "../../utils/templateRegistry";
import { Download, Edit3, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";

export default function Preview({
  goBack, goToDashboard, goToCreate, goToExport,
  goToStorage, goToSettings, goToHelp, quotationId
}) {
  const [quotationData, setQuotationData] = useState(null);
  const [selectedFormat, setSelectedFormat] = useState(() => localStorage.getItem("activeExportFormat") || "pdf");
  const [selectedTemplate, setSelectedTemplate] = useState(() => localStorage.getItem("activeExportTemplate") || "corporate-blue");
  const [isExporting, setIsExporting] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // 🔒 Thread-Safe Export Transition Lock
  const isExportingRef = useRef(false);

  const [scale, setScale] = useState(0.48);
  const [userZoom, setUserZoom] = useState(1);
  const [scaledHeight, setScaledHeight] = useState("auto");
  const wrapperRef = useRef(null);
  const templateRef = useRef(null);
  const touchStartDistRef = useRef(0);
  const initialZoomRef = useRef(1);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadLatestQuotation = () => {
    let data = null;
    if (quotationId) {
      data = localDB.getQuotationById(quotationId);
    }
    if (!data) {
      data = localDB.getDraft ? localDB.getDraft() : null;
    }
    if (!data) {
      const list = localDB.getQuotations();
      if (list && list.length > 0) data = list[0];
    }
    
    if (data) {
      const activeCompany = localDB.getCompanyProfile() || {};
      if (data.projectDetails && !data.projectDetails.companyLogo && activeCompany.companyLogo) {
        data.projectDetails.companyLogo = activeCompany.companyLogo;
      }
      setQuotationData(data);
      const fmt = data.format || localStorage.getItem("activeExportFormat") || "pdf";
      const tpl = data.template || data.selectedTheme || localStorage.getItem("activeExportTemplate") || "corporate-blue";
      setSelectedFormat(fmt);
      setSelectedTemplate(tpl);
    }
  };

  useEffect(() => {
    loadLatestQuotation();

    const handleDataUpdate = () => {
      loadLatestQuotation();
    };

    window.addEventListener("quotationDataUpdated", handleDataUpdate);
    window.addEventListener("storage", handleDataUpdate);

    return () => {
      window.removeEventListener("quotationDataUpdated", handleDataUpdate);
      window.removeEventListener("storage", handleDataUpdate);
    };
  }, [quotationId]);

  // Handle format and template change -> persist immediately in draft & storage without triggering any export
  const handleFormatSelect = (fmtId) => {
    setSelectedFormat(fmtId);
    const defaultTpl = getDefaultTemplateForFormat(fmtId);
    const targetTplId = defaultTpl ? defaultTpl.id : selectedTemplate;
    setSelectedTemplate(targetTplId);
    persistTemplateSelection(fmtId, targetTplId);
  };

  const handleTemplateSelect = (tplId) => {
    setSelectedTemplate(tplId);
    persistTemplateSelection(selectedFormat, tplId);
  };

  const persistTemplateSelection = (fmtId, tplId) => {
    localStorage.setItem("activeExportFormat", fmtId);
    localStorage.setItem("activeExportTemplate", tplId);
    
    if (!quotationData) return;
    const updated = {
      ...quotationData,
      format: fmtId,
      template: tplId,
      selectedTheme: tplId,
    };
    setQuotationData(updated);
    if (localDB.saveDraft) {
      localDB.saveDraft(updated);
    } else {
      localStorage.setItem("previewDraft", JSON.stringify(updated));
    }
    if (quotationId) {
      localDB.saveQuotation(updated);
    }
  };

  // Unified Data Mapping Model using Centralized Normalizer
  const mappedData = useMemo(() => {
    const norm = normalizeQuotationData(quotationData);
    if (norm) {
      norm.template = selectedTemplate;
      norm.selectedTheme = selectedTemplate;
      norm.format = selectedFormat;
    }
    return norm;
  }, [quotationData, selectedTemplate, selectedFormat]);

  // Dynamic Base Scale Calculation for responsive viewport
  useEffect(() => {
    const updateScale = () => {
      if (wrapperRef.current) {
        const containerWidth = wrapperRef.current.clientWidth - 16;
        const templateWidth = 794;
        const newScale = Math.min(1, Math.max(0.32, containerWidth / templateWidth));
        setScale(newScale);

        if (templateRef.current) {
          const fullHeight = templateRef.current.scrollHeight;
          setScaledHeight(`${fullHeight * newScale + 24}px`);
        }
      }
    };

    updateScale();
    const timer = setTimeout(updateScale, 150);
    window.addEventListener("resize", updateScale);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateScale);
    };
  }, [mappedData, selectedTemplate]);

  // Two-Finger Pinch Zoom Gestures
  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchStartDistRef.current = dist;
      initialZoomRef.current = userZoom;
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches && e.touches.length === 2 && touchStartDistRef.current > 0) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const factor = dist / touchStartDistRef.current;
      const newZoom = Math.min(2.8, Math.max(1.0, initialZoomRef.current * factor));
      setUserZoom(newZoom);
    }
  };

  const handleDoubleTapReset = () => {
    setUserZoom((prev) => (prev > 1.1 ? 1.0 : 1.5));
  };

  // 🚀 User clicks Export PDF from Preview -> Triggers Zogoal Transition into /export
  const handleExportClick = () => {
    // Prevent duplicate clicks or concurrent transitions
    if (isExportingRef.current || !mappedData) return;
    isExportingRef.current = true;
    setIsExporting(true);

    try {
      // Persist current template & format
      persistTemplateSelection(selectedFormat, selectedTemplate);

      // Trigger full-screen Zogoal transition overlay then navigate to /export
      if (goToExport) {
        goToExport(selectedTemplate);
      }
    } finally {
      setTimeout(() => {
        isExportingRef.current = false;
        setIsExporting(false);
      }, 500);
    }
  };

  const handleEditClick = () => {
    let targetStep = 1;
    if (quotationData && typeof quotationData.savedStep === "number") {
      targetStep = quotationData.savedStep;
    } else {
      try {
        const d = localStorage.getItem("previewDraft");
        if (d) {
          const parsed = JSON.parse(d);
          if (parsed.savedStep) targetStep = parsed.savedStep;
        }
      } catch (e) {}
    }
    if (goToCreate) goToCreate(targetStep);
  };

  const effectiveScale = scale * userZoom;

  return (
    <div className="bg-[#F5F7F2] min-h-screen font-sans pb-36 lg:pb-12 relative overflow-x-hidden select-none">
      <MobileHeader
        title="Quotation Preview &amp; Export"
        onBack={handleEditClick}
      />

      {/* Toast Notification (only shown when modal is not active) */}
      {toastMessage && !isExportSuccessOpen && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#173F35] text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <CheckCircle2 size={16} className="text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── 10-THEME SELECTOR + FORMAT BAR ── */}
      <TemplateSelector
        selectedFormat={selectedFormat}
        selectedTemplate={selectedTemplate}
        onSelectFormat={handleFormatSelect}
        onSelectTemplate={handleTemplateSelect}
        onEdit={handleEditClick}
        onExport={handleExportClick}
        isExporting={isExporting}
      />

      {/* Document Viewport Container */}
      <div
        ref={wrapperRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onDoubleClick={handleDoubleTapReset}
        className="w-full max-w-full flex justify-center px-2 py-4 overflow-x-auto box-border allow-pinch-zoom touch-pan-x touch-pan-y"
      >
        {mappedData ? (
          selectedFormat === "docx" ? (
            <div className="w-full max-w-4xl mx-auto px-2 sm:px-4">
              <WordNativeTemplate data={mappedData} />
            </div>
          ) : (
            /* 📄 PDF NATIVE A4 PREVIEW */
            <div
              className="relative overflow-hidden rounded-xl shadow-lg border border-slate-300 bg-white transition-all duration-150"
              style={{
                width: `${794 * effectiveScale}px`,
                height:
                  typeof scaledHeight === "string" && scaledHeight.endsWith("px")
                    ? `${parseFloat(scaledHeight) * userZoom}px`
                    : scaledHeight,
              }}
            >
              <div
                ref={templateRef}
                style={{
                  width: "794px",
                  transform: `scale(${effectiveScale})`,
                  transformOrigin: "top left",
                }}
                className="bg-white text-slate-900 font-sans"
              >
                <QuotationTemplate data={mappedData} templateKey={selectedTemplate} />
              </div>
            </div>
          )
        ) : (
          <div className="w-full max-w-md mx-auto bg-white rounded-2xl p-6 sm:p-8 text-center border border-[#D7E1DA] my-6 shadow-xs">
            <div className="w-12 h-12 bg-[#E8EFEA] text-[#173F35] rounded-xl flex items-center justify-center mx-auto mb-3 border border-[#D7E1DA]">
              <AlertCircle size={22} />
            </div>
            <p className="text-sm font-bold text-[#173F35] mb-1">No quotation data available.</p>
            <p className="text-xs text-[#5D7169] mb-4">Please create and save a quotation before opening Preview.</p>
            <button
              onClick={handleEditClick}
              className="bg-[#173F35] hover:bg-[#112F28] text-white text-xs font-bold px-5 py-2.5 rounded-lg cursor-pointer shadow-xs active:scale-98 transition-all"
            >
              + Create Quotation
            </button>
          </div>
        )}
      </div>

      {/* Sticky Bottom Actions Bar */}
      <div className="fixed bottom-[calc(56px+env(safe-area-inset-bottom,0px))] left-0 right-0 w-full z-40 bg-white border-t border-slate-200 px-4 py-2.5 flex items-center gap-3 print:hidden shadow-md">
        <button
          onClick={handleEditClick}
          className="flex-1 h-10 rounded-xl border border-slate-300 bg-white text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-50 transition-colors"
        >
          <Edit3 size={15} /> Edit Details
        </button>
        <button
          onClick={handleExportClick}
          disabled={isExporting || !mappedData}
          className="flex-1 h-10 rounded-xl bg-[#173F35] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer hover:bg-[#112F28] transition-all disabled:opacity-50"
        >
          {isExporting ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
          <span>{isExporting ? "Transitioning..." : `Export ${selectedFormat.toUpperCase()}`}</span>
        </button>
      </div>
    </div>
  );
}