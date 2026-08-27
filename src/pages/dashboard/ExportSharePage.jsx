import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  ArrowLeft,
  FileText,
  Download,
  Printer,
  Share2,
  Edit3,
  Eye,
  CheckCircle2,
  Plus,
  Link2,
  Copy,
  Loader2,
} from "lucide-react";
import { localDB } from "../../utils/localDB";
import { normalizeQuotationData } from "../../utils/quotationMapper";
import { admobManager } from "../../utils/admobManager";
import QuotationTemplate from "../../components/quotation/QuotationTemplate";
import { exportEnterprisePDF, generateQuotationPdf } from "../../utils/pdfExporter";
import {
  downloadQuotationPDF,
  shareQuotationWithPDF,
  shareQuotationViaWhatsApp,
  shareQuotationNative,
} from "../../utils/quotationShareService";

const PDFComponent = QuotationTemplate;

export default function ExportSharePage({
  goBack,
  goToDashboard,
  goToPreview,
  goToCreate,
  goToShareDrive,
  quotationId,
}) {
  // Safe Data Loading with Multi-Layer Recovery
  const [quotationData, setQuotationData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // 🔒 Thread-Safe Generation Guard & Single-File Cache Ref
  const isGeneratingRef = useRef(false);
  const generatedPdfRef = useRef(null);
  const templateRef = useRef(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    let data = null;
    try {
      if (quotationId && localDB.getQuotationById) {
        data = localDB.getQuotationById(quotationId);
      }
      if (!data) {
        try {
          const latestStr = localStorage.getItem("latestQuotation");
          if (latestStr) data = JSON.parse(latestStr);
        } catch (e) {}
      }
      if (!data && localDB.getDraft) {
        data = localDB.getDraft();
      }
      if (!data) {
        try {
          const previewStr = localStorage.getItem("previewDraft");
          if (previewStr) data = JSON.parse(previewStr);
        } catch (e) {}
      }
      if (!data && localDB.getQuotations) {
        const list = localDB.getQuotations();
        if (list && list.length > 0) data = list[0];
      }
    } catch (e) {
      console.warn("[ExportPage] Data recovery notice:", e);
    }

    if (data) {
      try {
        const activeCompany = (localDB.getCompanyProfile ? localDB.getCompanyProfile() : {}) || {};
        if (data.projectDetails && !data.projectDetails.companyLogo && activeCompany.companyLogo) {
          data.projectDetails.companyLogo = activeCompany.companyLogo;
        }
      } catch (e) {}
      setQuotationData(data);
    }
    setIsLoading(false);
  }, [quotationId]);

  // Invalidate cached PDF whenever source quotationData changes
  useEffect(() => {
    generatedPdfRef.current = null;
  }, [quotationData]);

  // Safe Normalized Quotation Model
  const mappedData = useMemo(() => {
    if (!quotationData) return null;
    try {
      return normalizeQuotationData(quotationData);
    } catch (e) {
      return {
        clientName: quotationData?.clientName || quotationData?.clientDetails?.clientName || "Client Name",
        companyName: quotationData?.companyName || quotationData?.projectDetails?.companyName || "Company Name",
        quotationNumber: quotationData?.quotationNumber || quotationData?.referenceNumber || "QTN-2026-001",
        date: quotationData?.date || quotationData?.dateCreated || "Today",
        totalAmount: quotationData?.totalAmount || quotationData?.total || 0,
        items: quotationData?.items || [],
      };
    }
  }, [quotationData]);

  // Helper to ensure PDF is generated once and cached
  const ensurePdfGenerated = async () => {
    const activeTpl = quotationData?.template || quotationData?.selectedTheme || localStorage.getItem("activeExportTemplate") || "corporate-blue";

    // Return cached PDF if already rendered for the same template
    if (generatedPdfRef.current && generatedPdfRef.current.template === activeTpl) {
      return generatedPdfRef.current;
    }

    if (!templateRef.current || !mappedData) {
      throw new Error("Quotation template element not ready for rendering");
    }

    const payload = await generateQuotationPdf(
      {
        ...mappedData,
        template: activeTpl,
        selectedTheme: activeTpl,
      },
      templateRef.current
    );

    generatedPdfRef.current = payload;
    return payload;
  };

  // 📄 1. DIRECT DOWNLOAD PDF ACTION
  const handleDownloadPdf = async () => {
    if (isGeneratingRef.current || !mappedData) return;
    isGeneratingRef.current = true;
    setIsGenerating(true);

    try {
      admobManager.startTask("download_quotation");
      const { pdf, blob, filename } = await ensurePdfGenerated();
      
      await downloadQuotationPDF({
        pdf,
        pdfBlob: blob,
        filename,
      });

      showToast("✓ PDF downloaded successfully");

      // Trigger Task-Completion Ad only AFTER verified download success
      admobManager.showTaskAd("download_quotation");
    } catch (e) {
      console.error("[Download PDF Error]:", e);
      showToast("❌ Unable to download PDF. Please try again.");
    } finally {
      isGeneratingRef.current = false;
      setIsGenerating(false);
    }
  };

  // 🖨 2. DIRECT PRINT QUOTATION ACTION
  const handlePrint = () => {
    window.print();
  };

  // 📤 3. DIRECT SHARE WITH PDF (Native Share Sheet, Capacitor, or Desktop Fallback)
  const handleSharePdf = async () => {
    if (isGeneratingRef.current || !mappedData) return;
    isGeneratingRef.current = true;
    setIsGenerating(true);

    try {
      admobManager.startTask("share_quotation");
      const { pdf, blob, file, filename } = await ensurePdfGenerated();

      console.log("[AdMob][Task] native share opened");
      const res = await shareQuotationWithPDF({
        quotationData: mappedData,
        pdf,
        pdfBlob: blob,
        pdfFile: file,
        filename,
      });
      console.log("[AdMob][Task] native share returned");

      if (res?.aborted) {
        // User closed/cancelled the share sheet intentionally — no error needed
        return;
      }

      if (res?.method === "capacitor-file" || res?.method === "web-share-file") {
        showToast("✓ Quotation PDF shared successfully");
      } else if (res?.method === "download-and-whatsapp") {
        showToast("✓ PDF downloaded. Opening WhatsApp...");
      } else if (res?.success) {
        showToast("✓ Quotation shared");
      }

      // Trigger Task-Completion Ad only AFTER native share sheet returns
      admobManager.showTaskAd("share_quotation");
    } catch (e) {
      if (
        e?.name !== "AbortError" &&
        !String(e?.message || "").toLowerCase().includes("cancel") &&
        !String(e || "").toLowerCase().includes("cancel")
      ) {
        console.error("[Share PDF Error]:", e);
        showToast("❌ Unable to share PDF. Please try again.");
      }
    } finally {
      isGeneratingRef.current = false;
      setIsGenerating(false);
    }
  };

  // 🔗 4. NAVIGATE TO DEDICATED SHARE DRIVE LINK PAGE
  const handleShareDriveLinkClick = () => {
    if (goToShareDrive) {
      goToShareDrive();
    }
  };

  const handleEditClick = () => {
    if (goToCreate) {
      goToCreate(1);
    } else if (goBack) {
      goBack();
    }
  };

  // Loading Skeleton State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans p-4 space-y-4 max-w-xl mx-auto">
        <div className="h-10 w-24 bg-slate-200 rounded-xl animate-pulse" />
        <div className="h-8 w-48 bg-slate-200 rounded-xl animate-pulse" />
        <div className="h-28 bg-slate-200 rounded-2xl animate-pulse" />
        <div className="space-y-3 pt-4">
          <div className="h-24 bg-slate-200 rounded-2xl animate-pulse" />
          <div className="h-24 bg-slate-200 rounded-2xl animate-pulse" />
          <div className="h-24 bg-slate-200 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  // Safe Empty State if No Data Available
  if (!quotationData && !mappedData) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-[24px] p-8 max-w-md w-full text-center shadow-lg space-y-4">
          <div className="w-16 h-16 bg-[#E8EFEA] text-[#173F35] rounded-2xl flex items-center justify-center mx-auto shadow-xs">
            <FileText size={32} />
          </div>
          <h2 className="text-base font-bold text-slate-900">No quotation found</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            The quotation data is unavailable. Please create a quotation first or reopen the exported document.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => {
                if (goBack) goBack();
                else if (goToDashboard) goToDashboard();
              }}
              className="flex-1 py-3 px-4 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 active:scale-98 transition-all"
            >
              Go Back
            </button>
            <button
              onClick={() => {
                if (goToCreate) goToCreate();
                else if (goToDashboard) goToDashboard();
              }}
              className="flex-1 py-3 px-4 bg-[#173F35] text-white rounded-xl text-xs font-bold hover:bg-[#112F28] shadow-md active:scale-98 transition-all flex items-center justify-center gap-1.5"
            >
              <Plus size={16} /> Create Quotation
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Safe Quotation Strings
  const clientNameStr = mappedData?.clientName || quotationData?.clientName || "Client Name";
  const companyNameStr = mappedData?.companyName || quotationData?.companyName || "Company Name";
  const qtnTitleStr = quotationData?.projectDetails?.projectName || mappedData?.quotationTitle || "Quotation Document";
  const qtnNumberStr = mappedData?.quotationNumber || quotationData?.quotationNumber || quotationData?.referenceNumber || "QTN-2026-001";
  const dateStr = mappedData?.date || quotationData?.date || quotationData?.dateCreated || "Today";
  const activeTemplate = quotationData?.template || quotationData?.selectedTheme || localStorage.getItem("activeExportTemplate") || "corporate-blue";

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-32 lg:pb-12 text-slate-800 select-none">
      {/* 🟢 Subtle Non-Blocking Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[9999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-200">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="max-w-xl mx-auto px-4 pt-6 space-y-6">
        {/* ====================================================
            PAGE HEADER
        ==================================================== */}
        <div className="space-y-3">
          <button
            onClick={() => {
              if (goBack) goBack();
              else if (goToDashboard) goToDashboard();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 font-semibold text-xs rounded-xl shadow-2xs hover:bg-slate-100 active:scale-98 transition-all cursor-pointer"
          >
            <ArrowLeft size={16} /> Back
          </button>

          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Export Quotation</h1>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              Download, print, or share your quotation.
            </p>
          </div>
        </div>

        {/* ====================================================
            QUOTATION SUMMARY CARD
        ==================================================== */}
        <div className="bg-white rounded-[18px] border border-slate-200/80 p-4 shadow-xs hover:shadow-sm transition-shadow flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 overflow-hidden">
            <div className="w-12 h-12 bg-[#E8EFEA] text-[#173F35] rounded-xl flex items-center justify-center shrink-0 border border-[#D7E1DA]">
              <FileText size={24} />
            </div>

            <div className="min-w-0">
              <h2 className="text-xs font-bold text-slate-900 truncate">{qtnTitleStr}</h2>
              <p className="text-[11px] font-semibold text-slate-700 truncate mt-0.5">{clientNameStr}</p>
              <p className="text-[10px] text-slate-500 truncate">{companyNameStr}</p>
              <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400 font-medium">
                <span>{qtnNumberStr}</span>
                <span>•</span>
                <span>{dateStr}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              if (goToPreview) goToPreview();
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200 active:scale-98 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Eye size={14} /> Preview
          </button>
        </div>

        {/* ====================================================
            DIRECT EXPORT OPTIONS
        ==================================================== */}
        <section className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            EXPORT OPTIONS
          </h3>

          <div className="space-y-3">
            {/* 📄 1. Download PDF (DIRECT DOWNLOAD) */}
            <button
              id="export-download-pdf-button"
              onClick={handleDownloadPdf}
              disabled={isGenerating}
              className="w-full h-[92px] bg-white border border-slate-200/80 rounded-[20px] p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 active:scale-98 transition-all flex items-center gap-4 text-left group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#E8EFEA] text-[#173F35] flex items-center justify-center shrink-0 group-hover:bg-[#173F35] group-hover:text-white transition-colors border border-[#D7E1DA]">
                {isGenerating ? <Loader2 size={24} className="animate-spin" /> : <Download size={24} />}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-slate-900">
                  {isGenerating ? "Generating PDF..." : "Download PDF"}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isGenerating ? "Preparing download file..." : `Generate and download Quotation_${qtnNumberStr}.pdf directly.`}
                </p>
              </div>
            </button>

            {/* 🖨 2. Print Quotation (DIRECT PRINT) */}
            <button
              onClick={handlePrint}
              className="w-full h-[92px] bg-white border border-slate-200/80 rounded-[20px] p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 active:scale-98 transition-all flex items-center gap-4 text-left group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#E8EFEA] text-[#173F35] flex items-center justify-center shrink-0 group-hover:bg-[#173F35] group-hover:text-white transition-colors border border-[#D7E1DA]">
                <Printer size={24} />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-slate-900">Print Quotation</h4>
                <p className="text-xs text-slate-500 mt-0.5">Print directly using your device printer.</p>
              </div>
            </button>

            {/* 📤 3. Share with PDF (DIRECT NATIVE SHARE SHEET) */}
            <button
              id="export-share-pdf-button"
              onClick={handleSharePdf}
              disabled={isGenerating}
              className="w-full h-[92px] bg-white border border-slate-200/80 rounded-[20px] p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 active:scale-98 transition-all flex items-center gap-4 text-left group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#E8EFEA] text-[#173F35] flex items-center justify-center shrink-0 group-hover:bg-[#173F35] group-hover:text-white transition-colors border border-[#D7E1DA]">
                {isGenerating ? <Loader2 size={24} className="animate-spin" /> : <Share2 size={24} />}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-slate-900">
                  {isGenerating ? "Preparing PDF..." : "Share with PDF"}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isGenerating
                    ? "Generating attachment for direct sharing..."
                    : "Share your quotation directly via WhatsApp, email, or other supported apps."}
                </p>
              </div>
            </button>

            {/* 🔗 4. Share Drive Link (DIRECT NAVIGATION TO /share-drive) */}
            <button
              onClick={handleShareDriveLinkClick}
              className="w-full h-[92px] bg-white border border-slate-200/80 rounded-[20px] p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 active:scale-98 transition-all flex items-center gap-4 text-left group border-l-4 border-l-[#2563EB] cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-colors border border-indigo-100">
                <Link2 size={24} />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  Share Drive Link <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-md">Page</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">Manage Google Drive link and auto-sync settings.</p>
              </div>
            </button>
          </div>
        </section>

        {/* ====================================================
            BOTTOM SECTION — EDIT QUOTATION
        ==================================================== */}
        <div className="pt-2 pb-8 text-center space-y-3">
          <p className="text-xs font-semibold text-slate-500">Need to make changes?</p>
          <button
            onClick={handleEditClick}
            className="w-full py-3.5 px-4 bg-white border border-slate-300 rounded-[18px] text-slate-800 font-bold text-xs hover:bg-slate-100 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
          >
            <Edit3 size={16} /> Edit Quotation
          </button>
        </div>
      </main>

      {/* Offscreen Template Renderer for Enterprise PDF Generation (Theme-Aware) */}
      {mappedData && (
        <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }}>
          <div ref={templateRef} style={{ width: "794px" }} className="bg-white">
            <PDFComponent data={mappedData} templateKey={activeTemplate} />
          </div>
        </div>
      )}
    </div>
  );
}
