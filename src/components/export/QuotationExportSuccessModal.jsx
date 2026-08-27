import React, { useState } from "react";
import {
  CheckCircle2, Download, Share2, Copy, Check, X, FileText,
  MessageCircle, ExternalLink
} from "lucide-react";
import { getThemeById } from "../../config/quotationThemes";
import {
  shareQuotationViaWhatsApp,
  shareQuotationNative,
  buildQuotationShareMessage
} from "../../utils/quotationShareService";

/** Official WhatsApp Brand Logo */
function WhatsAppIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414-.074-.124-.272-.198-.57-.347z"
        fill="#FFFFFF"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.477 2 12c0 2.159.685 4.158 1.854 5.8l-1.215 4.436 4.542-1.191A9.956 9.956 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm-8 10c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8a7.95 7.95 0 01-4.228-1.205l-.303-.18-2.696.707.719-2.628-.197-.313A7.956 7.956 0 014 12z"
        fill="#25D366"
      />
    </svg>
  );
}

/**
 * 🚀 QuotationExportSuccessModal — Centered & Theme-Aware Post-Export Sharing Sheet
 * REUSES the existing generated PDF File/Blob with ZERO duplicate generation or auto-downloads.
 */
export default function QuotationExportSuccessModal({
  isOpen,
  onClose,
  quotationData,
  selectedTheme = "corporate-blue",
  pdfBlob = null,
  pdfFile = null,
  pdfInstance = null,
  filename = "Quotation.pdf",
}) {
  const [copiedDetails, setCopiedDetails] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  if (!isOpen) return null;

  const theme = getThemeById(selectedTheme);
  const qtnNo = quotationData?.referenceNo || quotationData?.quotationNo || "Quotation";
  const clientName = quotationData?.clientName || "Valued Client";
  const totalStr = Number(quotationData?.grandTotal || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  // 1. WhatsApp Sharing Trigger — Reuses Existing PDF File without regenerating
  const handleWhatsAppClick = async () => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      await shareQuotationViaWhatsApp({
        quotationData,
        pdf: pdfInstance,
        pdfBlob,
        pdfFile,
        filename,
      });
    } catch (err) {
      console.error("[WhatsApp Share Error]:", err);
    } finally {
      setIsSharing(false);
    }
  };

  // 2. Native Share Trigger — Reuses Existing PDF File without regenerating
  const handleNativeShareClick = async () => {
    if (isSharing) return;
    setIsSharing(true);
    try {
      const res = await shareQuotationNative({
        quotationData,
        pdf: pdfInstance,
        pdfBlob,
        pdfFile,
        filename,
      });
      if (res?.method === "clipboard") {
        setCopiedDetails(true);
        setTimeout(() => setCopiedDetails(false), 2000);
      }
    } catch (err) {
      console.error("[Native Share Error]:", err);
    } finally {
      setIsSharing(false);
    }
  };

  // 3. User-Initiated Download — Uses existing Blob/Instance without regenerating
  const handleDownloadClick = () => {
    if (pdfInstance) {
      pdfInstance.save(filename);
      return;
    }

    if (pdfBlob) {
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return;
    }

    if (pdfFile) {
      const url = URL.createObjectURL(pdfFile);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  // 4. Copy Message Details Text
  const handleCopyDetails = () => {
    const text = buildQuotationShareMessage(quotationData);
    navigator.clipboard.writeText(text);
    setCopiedDetails(true);
    setTimeout(() => setCopiedDetails(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-[99999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200 select-none">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col animate-in zoom-in-95 duration-200 max-h-[90vh]">
        
        {/* ── 1. Top Header Banner with Theme Accent ── */}
        <div
          className="p-5 text-white flex items-center justify-between relative overflow-hidden shrink-0"
          style={{ background: theme.colors.headerBg || theme.colors.primary }}
        >
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/30 text-white">
              <CheckCircle2 size={22} className="text-emerald-300 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-black text-base leading-tight">Quotation Ready</h3>
              <p className="text-xs text-white/80 font-medium mt-0.5">Your quotation has been generated successfully.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer relative z-10"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* ── 2. Modal Body ── */}
        <div className="p-5 space-y-4 overflow-y-auto">
          
          {/* File Card representation */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-100">
                <FileText size={20} />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-xs text-slate-900 truncate">{filename}</p>
                <p className="text-[10px] text-slate-500 font-mono truncate">
                  {clientName} • ₹{totalStr}
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full shrink-0">
              ✓ Ready
            </span>
          </div>

          {/* 🌟 3. Primary Action: Prominent Direct WhatsApp Button */}
          <button
            onClick={handleWhatsAppClick}
            disabled={isSharing}
            className="w-full py-3.5 px-4 bg-[#25D366] hover:bg-[#1EBE5D] active:scale-[0.98] text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer group disabled:opacity-50"
          >
            <WhatsAppIcon className="w-6 h-6 group-hover:scale-110 transition-transform shrink-0" />
            <span>Share via WhatsApp</span>
          </button>

          {/* ── 4. Secondary Actions Grid: Native Share & Download PDF ── */}
          <div className="grid grid-cols-2 gap-2.5">
            {/* Native Share */}
            <button
              onClick={handleNativeShareClick}
              disabled={isSharing}
              className="py-3 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-98 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs disabled:opacity-50"
            >
              <Share2 size={15} className="text-slate-600" />
              <span>Native Share</span>
            </button>

            {/* Download PDF */}
            <button
              onClick={handleDownloadClick}
              className="py-3 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-98 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs"
            >
              <Download size={15} className="text-slate-600" />
              <span>Download PDF</span>
            </button>
          </div>

          {/* ── 5. Copy Quotation Details Text Button ── */}
          <button
            onClick={handleCopyDetails}
            className="w-full py-2.5 px-3 rounded-xl bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {copiedDetails ? (
              <>
                <Check size={14} className="text-emerald-600" />
                <span className="text-emerald-700">Quotation Details Copied!</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy Quotation Details</span>
              </>
            )}
          </button>

        </div>

        {/* ── 6. Footer: Theme Name & Done Button ── */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span className="truncate pr-2">Theme: <strong className="text-slate-800 font-bold">{theme.name}</strong></span>
          <button
            onClick={onClose}
            className="font-extrabold text-[#173F35] hover:text-[#112F28] bg-[#E8EFEA] hover:bg-[#D7E1DA] px-4 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
}
