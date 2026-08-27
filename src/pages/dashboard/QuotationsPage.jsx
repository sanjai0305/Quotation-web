import React, { useState, useEffect, useMemo } from "react";
import {
  FileText, Search, Plus, Eye, Download, Share2, Copy,
  Edit3, Trash2, CheckCircle2, AlertCircle, RefreshCw, X, Check, Cloud,
  ArrowLeft, BookOpen, Filter, Calendar, Building2, User, MoreVertical,
  CloudUpload, HardDrive, ShieldCheck, Lock
} from "lucide-react";
import { localDB } from "../../utils/localDB";
import { googleDriveProvider } from "../../utils/googleDriveProvider";
import { normalizeQuotationData } from "../../utils/quotationMapper";
import { exportEnterprisePDF, generateQuotationPdf } from "../../utils/pdfExporter";
import { downloadQuotationPDF, shareQuotationWithPDF } from "../../utils/quotationShareService";
import { admobManager } from "../../utils/admobManager";
import QuotationTemplate from "../../components/quotation/QuotationTemplate";
import GoogleDriveConnectModal from "../../components/cloud/GoogleDriveConnectModal";

/**
 * 📄 QuotationsPage Component — Real Functional Quotation Library
 * Merges local offline quotations with Google Drive cloud-synced files.
 */
export default function QuotationsPage({
  goBack,
  goToCreate,
  goToPreview,
  goToExport,
  goToSettings,
  setQuotationId
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [isDriveConnected, setIsDriveConnected] = useState(false);
  const [driveUserEmail, setDriveUserEmail] = useState("");
  const [showConnectModal, setShowConnectModal] = useState(false);

  const [rawLocalQuotes, setRawLocalQuotes] = useState([]);
  const [rawCloudFiles, setRawCloudFiles] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState("all"); // "all" | "draft" | "final" | "exported" | "cloud"
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  // Modal States
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, item: null, isDeleting: false });
  const [syncingId, setSyncingId] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3500);
  };

  // Load real quotation data from localDB & Drive
  const refreshLibraryData = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch Local Saved Quotations
      const localList = localDB.getQuotations ? localDB.getQuotations() : [];
      setRawLocalQuotes(localList);

      // 2. Check Drive Connection
      const connected = await googleDriveProvider.isConnected();
      setIsDriveConnected(connected);
      if (connected) {
        setDriveUserEmail(googleDriveProvider.userEmail || localStorage.getItem("gdrive_user_email") || "Connected Account");
        const cloudList = localDB.getCloudFiles ? localDB.getCloudFiles() : [];
        setRawCloudFiles(cloudList);
      } else {
        setRawCloudFiles([]);
      }
    } catch (err) {
      console.error("[Quotation Library Load Error]:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshLibraryData();

    const handleUpdate = () => refreshLibraryData();
    window.addEventListener("quotationDataUpdated", handleUpdate);
    window.addEventListener("cloudFilesUpdated", handleUpdate);
    window.addEventListener("gdriveStatusUpdated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      window.removeEventListener("quotationDataUpdated", handleUpdate);
      window.removeEventListener("cloudFilesUpdated", handleUpdate);
      window.removeEventListener("gdriveStatusUpdated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  // ── UNIFIED QUOTATION DATA ARCHITECTURE ──
  const unifiedQuotations = useMemo(() => {
    const map = new Map();

    // 1. Process Local Saved Quotations
    rawLocalQuotes.forEach((item) => {
      const qNo = item.quotationNo || item.referenceNo || item.projectDetails?.referenceNo || item.projectDetails?.quotationNo || item.id || item._id || `QTN-${Date.now()}`;
      const cName = item.clientName || item.customerName || item.projectDetails?.clientName || item.clientDetails?.clientName || "Client";
      const compName = item.companyName || item.projectDetails?.companyName || "Zogoal Enterprise";
      const dateVal = item.createdAt || item.date || item.projectDetails?.date || item.updatedAt || new Date().toISOString();
      const amountVal = Number(item.totalAmount || item.total || item.summary?.grandTotal || 0);
      const isDraft = item.status === "draft" || item.isDraft === true;
      const isExported = item.status === "exported" || item.status === "final" || item.isExported === true;
      const statusLabel = isDraft ? "DRAFT" : isExported ? "EXPORTED" : "FINAL";

      map.set(qNo, {
        id: item._id || item.id || qNo,
        quotationNumber: qNo,
        customerName: cName,
        companyName: compName,
        date: dateVal,
        totalAmount: amountVal,
        status: statusLabel,
        isDraft,
        isExported,
        isLocal: true,
        isCloudSynced: !!(item.driveFileId || item.driveUrl || item.uploadStatus === "Uploaded"),
        driveFileId: item.driveFileId || null,
        driveUrl: item.driveUrl || null,
        rawLocal: item,
      });
    });

    // 2. Process Cloud Synced Records
    rawCloudFiles.forEach((file) => {
      const qNo = file.quotationNumber || file.referenceNo || file.fileName?.replace(/^Quotation_/, "").replace(/\.pdf$/, "") || file.id;
      const existing = map.get(qNo);

      if (existing) {
        map.set(qNo, {
          ...existing,
          isCloudSynced: true,
          driveFileId: file.driveFileId || file.fileId || existing.driveFileId,
          driveUrl: file.driveShareUrl || file.webViewLink || existing.driveUrl,
        });
      } else {
        map.set(qNo, {
          id: file.id || qNo,
          quotationNumber: qNo,
          customerName: file.customerName || "Client",
          companyName: file.companyName || "Zogoal Enterprise",
          date: file.createdAt || file.dateCreated || file.date || new Date().toISOString(),
          totalAmount: Number(file.totalAmount || file.amount || 0),
          status: "EXPORTED",
          isDraft: false,
          isExported: true,
          isLocal: false,
          isCloudSynced: true,
          driveFileId: file.driveFileId || file.fileId || null,
          driveUrl: file.driveShareUrl || file.webViewLink || null,
          rawCloud: file,
        });
      }
    });

    return Array.from(map.values());
  }, [rawLocalQuotes, rawCloudFiles]);

  // ── METRIC CALCULATIONS ──
  const metrics = useMemo(() => {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();

    let totalCount = unifiedQuotations.length;
    let thisMonthCount = 0;
    let draftsCount = 0;
    let exportedCount = 0;
    let cloudSyncedCount = 0;

    unifiedQuotations.forEach((item) => {
      const d = new Date(item.date);
      if (!isNaN(d.getTime()) && d.getFullYear() === curYear && d.getMonth() === curMonth) {
        thisMonthCount++;
      }
      if (item.isDraft) draftsCount++;
      if (item.isExported) exportedCount++;
      if (item.isCloudSynced) cloudSyncedCount++;
    });

    return {
      totalCount,
      thisMonthCount,
      draftsCount,
      exportedCount,
      cloudSyncedCount,
    };
  }, [unifiedQuotations]);

  // ── FILTER & SEARCH ──
  const filteredQuotations = useMemo(() => {
    return unifiedQuotations.filter((item) => {
      // Search
      const q = searchQuery.toLowerCase().trim();
      if (q) {
        const matchesNo = item.quotationNumber.toLowerCase().includes(q);
        const matchesCust = item.customerName.toLowerCase().includes(q);
        const matchesComp = item.companyName.toLowerCase().includes(q);
        const matchesDate = item.date.toLowerCase().includes(q);
        if (!matchesNo && !matchesCust && !matchesComp && !matchesDate) return false;
      }

      // Filter Tabs
      if (filterTab === "draft") return item.isDraft;
      if (filterTab === "final") return !item.isDraft && item.status === "FINAL";
      if (filterTab === "exported") return item.isExported;
      if (filterTab === "cloud") return item.isCloudSynced;
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [unifiedQuotations, searchQuery, filterTab]);

  // ── CHRONOLOGICAL TIMELINE GROUPING ENGINE ──
  const timelineGroups = useMemo(() => {
    const groups = {};
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterdayStart = todayStart - 86400000;
    const weekStart = todayStart - 6 * 86400000;

    filteredQuotations.forEach((item) => {
      const dateObj = new Date(item.date);
      const time = dateObj.getTime();

      let groupKey = "OLDER";
      if (!isNaN(time)) {
        if (time >= todayStart) {
          groupKey = "TODAY";
        } else if (time >= yesterdayStart) {
          groupKey = "YESTERDAY";
        } else if (time >= weekStart) {
          groupKey = "THIS WEEK";
        } else if (dateObj.getFullYear() === now.getFullYear() && dateObj.getMonth() === now.getMonth()) {
          groupKey = dateObj.toLocaleDateString("en-US", { month: "long", year: "numeric" }).toUpperCase();
        } else if (dateObj.getFullYear() === now.getFullYear()) {
          groupKey = dateObj.toLocaleDateString("en-US", { month: "long", year: "numeric" }).toUpperCase();
        } else {
          groupKey = String(dateObj.getFullYear());
        }
      }

      if (!groups[groupKey]) groups[groupKey] = [];
      groups[groupKey].push(item);
    });

    return groups;
  }, [filteredQuotations]);

  // ── ACTION HANDLERS ──
  const handleCreateNew = () => {
    if (goToCreate) goToCreate(1);
  };

  const handlePreview = (item) => {
    if (setQuotationId) setQuotationId(item.id);
    if (goToPreview) goToPreview();
  };

  const handleEdit = (item) => {
    if (item.rawLocal) {
      localDB.saveDraft(item.rawLocal);
    }
    if (setQuotationId) setQuotationId(item.id);
    if (goToCreate) goToCreate(1);
  };

  const handleDownloadPDF = async (item) => {
    showToast("📄 Preparing PDF download...");
    try {
      const targetData = item.rawLocal || normalizeQuotationData(item);
      const { pdf, blob, fileName } = await generateQuotationPdf(targetData);

      if (pdf) {
        admobManager.startTask("download_quotation");
        await downloadQuotationPDF({ pdf, pdfBlob: blob, filename: fileName });
        showToast("✓ PDF Downloaded Successfully");
        admobManager.showTaskAd("download_quotation");
      }
    } catch (e) {
      console.error("Library PDF download error:", e);
      handlePreview(item);
    }
  };

  const handleSharePDF = async (item) => {
    showToast("📄 Preparing PDF for sharing...");
    try {
      admobManager.startTask("share_quotation");
      const targetData = item.rawLocal || normalizeQuotationData(item);
      const { pdf, blob, file, fileName } = await generateQuotationPdf(targetData);

      if (!pdf) throw new Error("Could not generate PDF");

      console.log("[AdMob][Task] native share opened");
      const res = await shareQuotationWithPDF({
        quotationData: targetData,
        pdf,
        pdfBlob: blob,
        pdfFile: file,
        filename: fileName,
      });
      console.log("[AdMob][Task] native share returned");

      if (res?.aborted) return;
      if (res?.success) {
        showToast("✓ Shared PDF Successfully");
      }
      admobManager.showTaskAd("share_quotation");
    } catch (e) {
      if (e?.name === "AbortError" || String(e?.message || "").toLowerCase().includes("cancel")) return;
      console.error("Library PDF share error:", e);
      handlePreview(item);
    }
  };

  const handleSyncDrive = async (item) => {
    if (!isDriveConnected) {
      setShowConnectModal(true);
      return;
    }

    setSyncingId(item.id);
    showToast("☁ Syncing quotation to Google Drive...");

    try {
      const targetData = item.rawLocal || normalizeQuotationData(item);
      const res = await googleDriveProvider.uploadSingleQuotation(targetData);

      if (localDB.updateBackupStatus) {
        localDB.updateBackupStatus(item.id, {
          uploadStatus: "Uploaded",
          driveFileId: res.fileId,
          driveUrl: res.webViewLink,
          syncDate: new Date().toISOString()
        });
      }

      refreshLibraryData();
      showToast("✓ Quotation synced to Google Drive!", "success");
    } catch (err) {
      console.error("Cloud Sync Error:", err);
      showToast("❌ Unable to sync to Google Drive. Retry Sync.", "error");
    } finally {
      setSyncingId(null);
    }
  };

  const handleOpenDeleteModal = (item) => {
    setDeleteModal({ isOpen: true, item, isDeleting: false });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.item || deleteModal.isDeleting) return;
    setDeleteModal((prev) => ({ ...prev, isDeleting: true }));

    try {
      const id = deleteModal.item.id;
      if (deleteModal.item.isLocal) {
        localDB.deleteQuotation(id);
      }
      if (deleteModal.item.isCloudSynced && localDB.deleteCloudFile) {
        localDB.deleteCloudFile(id);
      }

      setDeleteModal({ isOpen: false, item: null, isDeleting: false });
      refreshLibraryData();
      showToast("✓ Quotation deleted from library", "success");
    } catch (err) {
      console.error("Delete quotation error:", err);
      setDeleteModal((prev) => ({ ...prev, isDeleting: false }));
      showToast("❌ Failed to delete quotation", "error");
    }
  };

  return (
    <div className="bg-[#F5F7F2] min-h-screen font-sans text-[#173F35] pb-28 select-none w-full max-w-full overflow-x-hidden">

      <GoogleDriveConnectModal
        isOpen={showConnectModal}
        onClose={() => setShowConnectModal(false)}
        onSuccess={() => {
          setShowConnectModal(false);
          refreshLibraryData();
        }}
      />

      {/* Toast Notification */}
      {toast.show && (
        <div
          className={`fixed top-16 right-4 sm:right-6 z-50 px-4 py-2.5 rounded-xl shadow-md text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-2 ${
            toast.type === "error"
              ? "bg-red-600 text-white"
              : "bg-[#173F35] text-white"
          }`}
        >
          {toast.type === "error" ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* ── 1. HEADER ── */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#D7E1DA] px-4 py-3 shadow-2xs w-full">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              onClick={() => {
                if (goBack) goBack();
                else if (goToSettings) goToSettings();
              }}
              className="p-1.5 text-[#5D7169] hover:text-[#173F35] hover:bg-[#F5F7F2] rounded-lg transition-colors cursor-pointer shrink-0"
              title="Return"
              aria-label="Back"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl font-bold text-[#173F35] tracking-tight truncate">
                  Quotation Library
                </h1>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA] font-mono shrink-0">
                  {metrics.totalCount} RECORDS
                </span>
              </div>
              <p className="text-xs text-[#5D7169] truncate hidden sm:block">
                Manage all your saved, exported and cloud-synced quotations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleCreateNew}
              className="px-3.5 py-1.5 sm:px-4 sm:py-2 bg-[#173F35] hover:bg-[#112F28] text-white font-bold text-xs rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus size={14} />
              <span className="hidden sm:inline">Create Quotation</span>
              <span className="sm:hidden">Create</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── MAIN CONTAINER ── */}
      <main className="max-w-[1200px] mx-auto px-4 sm:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5">

        {/* ── 2. METRICS SUMMARY HEADER (5 CARDS) ── */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3">
          <div className="bg-white border border-[#D7E1DA] rounded-xl p-3 sm:p-4 shadow-2xs">
            <span className="text-[10px] sm:text-xs font-bold text-[#5D7169] uppercase tracking-wider block">Total Quotations</span>
            <span className="text-lg sm:text-2xl font-bold text-[#173F35] mt-1 block">{metrics.totalCount}</span>
          </div>

          <div className="bg-white border border-[#D7E1DA] rounded-xl p-3 sm:p-4 shadow-2xs">
            <span className="text-[10px] sm:text-xs font-bold text-[#5D7169] uppercase tracking-wider block">This Month</span>
            <span className="text-lg sm:text-2xl font-bold text-[#173F35] mt-1 block">{metrics.thisMonthCount}</span>
          </div>

          <div className="bg-white border border-[#D7E1DA] rounded-xl p-3 sm:p-4 shadow-2xs">
            <span className="text-[10px] sm:text-xs font-bold text-[#5D7169] uppercase tracking-wider block">Drafts</span>
            <span className="text-lg sm:text-2xl font-bold text-amber-700 mt-1 block">{metrics.draftsCount}</span>
          </div>

          <div className="bg-white border border-[#D7E1DA] rounded-xl p-3 sm:p-4 shadow-2xs">
            <span className="text-[10px] sm:text-xs font-bold text-[#5D7169] uppercase tracking-wider block">Exported</span>
            <span className="text-lg sm:text-2xl font-bold text-[#173F35] mt-1 block">{metrics.exportedCount}</span>
          </div>

          <div className="bg-white border border-[#D7E1DA] rounded-xl p-3 sm:p-4 shadow-2xs col-span-2 sm:col-span-1">
            <span className="text-[10px] sm:text-xs font-bold text-[#5D7169] uppercase tracking-wider block">Cloud Synced</span>
            <span className="text-lg sm:text-2xl font-bold text-blue-700 mt-1 block">{metrics.cloudSyncedCount}</span>
          </div>
        </div>

        {/* ── 3. GOOGLE DRIVE BACKUP STATUS BANNER ── */}
        <div className="bg-white border border-[#D7E1DA] rounded-xl p-3.5 sm:p-4 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center border shrink-0 ${
              isDriveConnected ? "bg-[#E8EFEA] text-[#173F35] border-[#D7E1DA]" : "bg-slate-100 text-slate-500 border-slate-200"
            }`}>
              <Cloud size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#173F35]">Cloud Storage:</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                  isDriveConnected ? "bg-[#E8EFEA] text-[#173F35] border-[#D7E1DA]" : "bg-slate-100 text-slate-600 border-slate-200"
                }`}>
                  {isDriveConnected ? "Connected" : "Not Connected"}
                </span>
              </div>
              <p className="text-[11px] text-[#5D7169] mt-0.5 truncate">
                {isDriveConnected
                  ? `Google Drive Sync Active (${driveUserEmail})`
                  : "Connect Google Drive to back up quotations safely to your cloud drive."}
              </p>
            </div>
          </div>

          {!isDriveConnected && (
            <button
              onClick={() => setShowConnectModal(true)}
              className="px-3 py-1.5 bg-[#173F35] hover:bg-[#112F28] text-white text-xs font-bold rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <Cloud size={13} />
              <span>Connect Google Drive</span>
            </button>
          )}
        </div>

        {/* ── 4. SEARCH & CATEGORY FILTER BAR ── */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5D7169]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Quotation Number, Customer Name, Company or Date..."
                className="w-full h-11 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl pl-10 pr-4 text-xs sm:text-sm text-[#173F35] font-medium outline-none transition-colors shadow-2xs"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5D7169] hover:text-[#173F35]"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="w-full bg-white border border-[#D7E1DA] rounded-xl p-1 shadow-2xs overflow-x-auto no-scrollbar flex items-center gap-1 snap-x">
            {[
              { id: "all", label: `All (${unifiedQuotations.length})` },
              { id: "draft", label: `Draft (${metrics.draftsCount})` },
              { id: "final", label: `Final` },
              { id: "exported", label: `Exported (${metrics.exportedCount})` },
              { id: "cloud", label: `Cloud Synced (${metrics.cloudSyncedCount})` },
            ].map((tab) => {
              const isActive = filterTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 snap-start transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#173F35] text-white shadow-2xs"
                      : "text-[#173F35] bg-[#E8EFEA] border border-[#D7E1DA] hover:bg-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── 5. TIMELINE GROUPED QUOTATION CARDS ── */}
        {isLoading ? (
          <div className="space-y-3 py-4">
            <div className="h-20 bg-white border border-[#D7E1DA] rounded-xl animate-pulse" />
            <div className="h-20 bg-white border border-[#D7E1DA] rounded-xl animate-pulse" />
            <div className="h-20 bg-white border border-[#D7E1DA] rounded-xl animate-pulse" />
          </div>
        ) : filteredQuotations.length === 0 ? (
          /* Empty State */
          <div className="bg-white border border-[#D7E1DA] rounded-2xl p-8 sm:p-12 text-center shadow-2xs space-y-4 max-w-md mx-auto my-6">
            <div className="w-14 h-14 bg-[#E8EFEA] text-[#173F35] rounded-2xl flex items-center justify-center mx-auto border border-[#D7E1DA]">
              <BookOpen size={28} />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#173F35]">No quotations found</h3>
              <p className="text-xs text-[#5D7169]">
                {searchQuery || filterTab !== "all"
                  ? "No records match your search or filter criteria."
                  : "Create your first professional quotation to see it here."}
              </p>
            </div>
            <button
              onClick={handleCreateNew}
              className="px-4 py-2.5 bg-[#173F35] hover:bg-[#112F28] text-white text-xs font-bold rounded-xl shadow-2xs inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus size={15} />
              <span>+ Create Quotation</span>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.keys(timelineGroups).map((groupTitle) => {
              const groupItems = timelineGroups[groupTitle];
              if (!groupItems || groupItems.length === 0) return null;

              return (
                <div key={groupTitle} className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-[#D7E1DA] pb-1.5">
                    <span className="text-[11px] font-bold text-[#5D7169] tracking-wider uppercase font-mono">
                      {groupTitle}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA]">
                      {groupItems.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {groupItems.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white border border-[#D7E1DA] hover:border-[#173F35] rounded-xl p-4 shadow-2xs space-y-3 transition-all flex flex-col justify-between"
                      >
                        {/* Top Info */}
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-[#173F35] font-mono block truncate">
                                {item.quotationNumber}
                              </span>
                              <h3 className="text-sm font-bold text-[#173F35] mt-0.5 truncate">
                                {item.customerName}
                              </h3>
                            </div>

                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase shrink-0 ${
                              item.isDraft
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-[#E8EFEA] text-[#173F35] border-[#D7E1DA]"
                            }`}>
                              {item.status}
                            </span>
                          </div>

                          <div className="text-xs text-[#5D7169] space-y-0.5">
                            <p className="truncate font-medium">{item.companyName}</p>
                            <p className="text-[11px]">{new Date(item.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
                          </div>
                        </div>

                        {/* Amount & Storage Badges */}
                        <div className="pt-2 border-t border-[#E8EFEA] flex items-center justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-semibold text-[#5D7169] block">Total Amount</span>
                            <span className="text-sm font-bold text-[#173F35]">
                              ₹{item.totalAmount ? item.totalAmount.toLocaleString("en-IN") : "0"}
                            </span>
                          </div>

                          <div className="text-right">
                            {item.isLocal && item.isCloudSynced ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#173F35] bg-[#E8EFEA] border border-[#D7E1DA] px-2 py-0.5 rounded">
                                ● Local + ☁ Cloud Synced
                              </span>
                            ) : item.isCloudSynced ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                                ☁ Cloud Synced
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#173F35] bg-[#F5F7F2] border border-[#D7E1DA] px-2 py-0.5 rounded">
                                ● Local Saved
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Action Buttons Bar */}
                        <div className="pt-2 border-t border-[#E8EFEA] flex items-center justify-between gap-1.5">
                          <button
                            onClick={() => handlePreview(item)}
                            className="px-2.5 py-1.5 bg-[#173F35] hover:bg-[#112F28] text-white text-xs font-bold rounded-lg shadow-2xs flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Eye size={13} />
                            <span>Preview</span>
                          </button>

                          <div className="flex items-center gap-1">
                            {item.isLocal && (
                              <button
                                onClick={() => handleEdit(item)}
                                className="p-1.5 text-[#173F35] hover:bg-[#E8EFEA] rounded-lg border border-[#D7E1DA] transition-colors cursor-pointer"
                                title="Edit Quotation"
                              >
                                <Edit3 size={14} />
                              </button>
                            )}

                            <button
                              onClick={() => handleDownloadPDF(item)}
                              className="p-1.5 text-[#173F35] hover:bg-[#E8EFEA] rounded-lg border border-[#D7E1DA] transition-colors cursor-pointer"
                              title="Download PDF"
                            >
                              <Download size={14} />
                            </button>

                            <button
                              onClick={() => handleSharePDF(item)}
                              className="p-1.5 text-[#173F35] hover:bg-[#E8EFEA] rounded-lg border border-[#D7E1DA] transition-colors cursor-pointer"
                              title="Share PDF"
                            >
                              <Share2 size={14} />
                            </button>

                            {!item.isCloudSynced && (
                              <button
                                onClick={() => handleSyncDrive(item)}
                                disabled={syncingId === item.id}
                                className="p-1.5 text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors cursor-pointer disabled:opacity-50"
                                title="Sync to Google Drive"
                              >
                                <CloudUpload size={14} />
                              </button>
                            )}

                            <button
                              onClick={() => handleOpenDeleteModal(item)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg border border-red-200 transition-colors cursor-pointer"
                              title="Delete Quotation"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* ── DELETE CONFIRMATION MODAL ── */}
      {deleteModal.isOpen && deleteModal.item && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-2xs">
          <div className="bg-white rounded-2xl p-6 border border-[#D7E1DA] shadow-xl max-w-sm w-full space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Delete quotation?</h3>
                <p className="text-xs text-slate-500 font-medium">This action cannot be undone.</p>
              </div>
            </div>

            <div className="p-3 bg-[#F5F7F2] border border-[#D7E1DA] rounded-xl text-xs space-y-1">
              <p className="font-bold text-[#173F35] font-mono">{deleteModal.item.quotationNumber}</p>
              <p className="text-[#5D7169]">{deleteModal.item.customerName}</p>
              {deleteModal.item.isCloudSynced && (
                <p className="text-amber-800 font-semibold pt-1 border-t border-[#D7E1DA]">
                  ⚠️ Warning: This quotation is also stored in Google Drive.
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => setDeleteModal({ isOpen: false, item: null, isDeleting: false })}
                className="flex-1 py-2.5 bg-white border border-[#D7E1DA] text-[#173F35] font-bold text-xs rounded-xl hover:bg-[#F5F7F2] cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmDelete}
                disabled={deleteModal.isDeleting}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-2xs cursor-pointer disabled:opacity-60"
              >
                {deleteModal.isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
