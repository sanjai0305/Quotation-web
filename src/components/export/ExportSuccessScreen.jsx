import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2, Download, MessageSquare, Mail,
  CloudUpload, Share2, ArrowLeft
} from "lucide-react";
import ShareDialogModal from "./ShareDialogModal.jsx";
import { localDB } from "../../utils/localDB";
import { downloadQuotationPDF, shareQuotationWithPDF } from "../../utils/quotationShareService";

const formatBytes = (bytes) => {
  if (!bytes || bytes === 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const FORMAT_META = {
  pdf: { icon: "📄", label: "PDF Document", desc: "Print-ready PDF", color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-100" },
  docx: { icon: "📝", label: "Word Document", desc: "Editable .docx", color: "text-indigo-700", bg: "bg-indigo-50", border: "border-indigo-100" },
};

function ActionCard({ icon, iconBg, title, desc, onClick, isLoading, disabled, badge, delay = 0 }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3, ease: "easeOut" }}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      whileTap={disabled ? {} : { scale: 0.98 }}
      className={`w-full bg-white border border-slate-200/90 rounded-2xl p-4 flex items-center justify-between text-left shadow-2xs hover:shadow-md transition-all group ${
        disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer hover:border-slate-300"
      }`}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
          {icon}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-slate-800 tracking-tight">{title}</h4>
            {badge && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                {badge}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 truncate mt-0.5">{desc}</p>
        </div>
      </div>
      <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-slate-100 flex items-center justify-center shrink-0 text-slate-400 group-hover:text-slate-600 transition-colors">
        {isLoading ? (
          <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
        ) : (
          <span className="text-sm">→</span>
        )}
      </div>
    </motion.button>
  );
}

export default function ExportSuccessScreen({
  filename = "Quotation.pdf",
  fileSize = null,
  blob = null,
  format = "pdf",
  quotationData = null,
  onBackToDashboard,
  onViewQuotations,
}) {
  const [sharingWA, setSharingWA] = useState(false);
  const [sharingEmail, setSharingEmail] = useState(false);
  const [toastNotice, setToastNotice] = useState("");
  const [showShareModal, setShowShareModal] = useState(false);

  const mappedData = quotationData || localDB.getLatestQuotation() || {};
  const refNo = mappedData?.referenceNo || mappedData?.quotationNo || "QTN-001";
  const meta = FORMAT_META[format] || FORMAT_META.pdf;

  const showNotice = (msg) => {
    setToastNotice(msg);
    setTimeout(() => setToastNotice(""), 4000);
  };

  const downloadFile = async () => {
    if (!blob) return;
    try {
      admobManager.startTask("download_quotation");
      await downloadQuotationPDF({ pdfBlob: blob, filename });
      showNotice("✓ Downloaded successfully");
      admobManager.showTaskAd("download_quotation");
    } catch {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const shareFile = async () => {
    if (!blob) return;
    try {
      admobManager.startTask("share_quotation");
      const file = new File([blob], filename, { type: blob.type || "application/pdf" });
      const res = await shareQuotationWithPDF({
        quotationData: mappedData,
        pdfBlob: blob,
        pdfFile: file,
        filename,
      });
      if (res?.aborted) return;
      if (res?.success) showNotice("✓ Quotation shared");
      admobManager.showTaskAd("share_quotation");
    } catch {
      downloadFile();
    }
  };

  // Direct 1-Click WhatsApp Sharing Workflow
  const shareWhatsApp = async () => {
    if (!blob || sharingWA) return;

    setSharingWA(true);
    try {
      const file = new File([blob], filename, { type: blob.type || "application/pdf" });
      const res = await shareQuotationWithPDF({
        quotationData: mappedData,
        pdfBlob: blob,
        pdfFile: file,
        filename,
      });

      if (res?.aborted) return;
      if (res?.success) {
        showNotice("✓ Quotation shared");
      }
    } catch (err) {
      console.error("[Direct WhatsApp Share Error]:", err);
      showNotice("Unable to share quotation. Please try again.");
    } finally {
      setSharingWA(false);
    }
  };

  const sendEmail = async () => {
    if (sharingEmail) return;
    setSharingEmail(true);
    const clientEmail = mappedData?.clientEmail || "";
    try {
      const file = new File([blob], filename, { type: blob.type || "application/pdf" });
      const res = await shareQuotationWithPDF({
        quotationData: mappedData,
        pdfBlob: blob,
        pdfFile: file,
        filename,
      });
      if (res?.aborted) return;
      if (res?.success) showNotice("✓ Quotation shared");
    } catch {
      window.location.href = `mailto:${encodeURIComponent(clientEmail)}?subject=${encodeURIComponent(
        `Quotation — ${refNo}`
      )}&body=${encodeURIComponent("Please find attached quotation.")}`;
    } finally {
      setSharingEmail(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-32 overflow-y-auto relative">
      {/* Toast Notice */}
      {toastNotice && (
        <div className="fixed top-16 left-4 right-4 z-[150] px-4 py-3 rounded-2xl shadow-xl bg-slate-900 text-white text-xs font-semibold flex items-center justify-between animate-in fade-in">
          <span>{toastNotice}</span>
        </div>
      )}

      {/* Top Section — Success Hero */}
      <div className="px-5 pt-12 pb-6 flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 350, damping: 20, delay: 0.08 }}
          className="mb-5"
        >
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 size={52} className="text-emerald-500" strokeWidth={1.75} />
            </div>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="text-2xl font-black text-slate-900 tracking-tight text-center"
        >
          Export Completed!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-xs font-medium text-slate-500 mt-1 text-center"
        >
          Your quotation was generated successfully.
        </motion.p>
      </div>

      {/* File Card Banner */}
      <div className="px-4 mb-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-3.5">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${fmt.bg} ${fmt.border} border`}>
            {fmt.icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-black text-slate-900 truncate">{filename || `Quotation_${refNo}`}</p>
            <p className="text-xs text-slate-600 font-medium mt-0.5">{fmt.label} • {formatBytes(fileSize)}</p>
          </div>
        </div>
      </div>

      {/* Action Options List */}
      <div className="px-4 space-y-2.5 max-w-lg mx-auto">
        <ActionCard
          icon={<Download size={22} className="text-blue-600" />}
          iconBg="bg-blue-50"
          title={`Download ${fmt.label}`}
          desc="Save file directly to your device"
          onClick={downloadFile}
          delay={0.24}
        />

        <ActionCard
          icon={<MessageSquare size={22} className="text-emerald-600" />}
          iconBg="bg-emerald-50"
          title="Send to WhatsApp"
          desc="Instant 1-click share with client"
          onClick={shareWhatsApp}
          isLoading={sharingWA}
          delay={0.28}
        />

        <ActionCard
          icon={<Mail size={22} className="text-indigo-600" />}
          iconBg="bg-indigo-50"
          title="Send via Email"
          desc="Attach exported file in email client"
          onClick={sendEmail}
          isLoading={sharingEmail}
          delay={0.32}
        />

        <ActionCard
          icon={<CloudUpload size={22} className="text-teal-600" />}
          iconBg="bg-teal-50"
          title="Save to Google Drive"
          desc={driveResult ? "Uploaded to Drive • Tap to view" : "Upload to Google Drive cloud folder"}
          onClick={onGoogleDrive}
          isLoading={isUploadingDrive}
          disabled={!isOnline}
          delay={0.36}
        />

        <ActionCard
          icon={<Share2 size={22} className="text-slate-600" />}
          iconBg="bg-slate-100"
          title="Share File (System)"
          desc="Use native sharing options"
          onClick={shareFile}
          delay={0.4}
        />
      </div>

      {/* Sticky Bottom Actions */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-slate-200 z-50 flex items-center justify-between gap-3 shadow-lg">
        <button
          onClick={onBack}
          className="flex-1 h-12 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Done</span>
        </button>
      </div>
    </div>
  );
}
