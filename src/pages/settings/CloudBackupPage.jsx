import React, { useState, useEffect, useMemo } from "react";
import {
  ArrowLeft, Cloud, RefreshCw, CheckCircle2, AlertCircle,
  LogOut, FileText, ExternalLink, Copy, Share2, Search,
  X, Check, ShieldCheck, HardDrive, ToggleLeft, ToggleRight
} from "lucide-react";
import { googleDriveProvider } from "../../utils/googleDriveProvider";
import { localDB } from "../../utils/localDB";

/**
 * Clean SVG Google Drive Icon
 */
const GoogleDriveIcon = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 87.3 78" xmlns="http://www.w3.org/2000/svg">
    <path d="M6.6 66.85l3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8H0c0 1.55.4 3.1 1.2 4.5l5.4 9.35z" fill="#0066DA"/>
    <path d="M43.65 25L29.9 1.2C28.5.4 26.95 0 25.35 0h-13.5c-1.6 0-3.15.4-4.55 1.2L21.05 25h22.6z" fill="#00AC47"/>
    <path d="M73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l10.45-18.1c.8-1.4 1.2-2.95 1.2-4.5H61.05l12.5 25.9z" fill="#EA4335"/>
    <path d="M43.65 25L57.4 1.2C56 0.4 54.45 0 52.85 0H25.35c1.6 0 3.15.4 4.55 1.2L43.65 25z" fill="#00832D"/>
    <path d="M61.05 50H13.75L0 73.8c1.4.8 2.95 1.2 4.55 1.2h68.2c1.6 0 3.15-.4 4.55-1.2L61.05 50z" fill="#2684FC"/>
    <path d="M73.55 25L61.05 50h26.25c0-1.55-.4-3.1-1.2-4.5L75.65 26.15c-.8-1.4-1.95-2.5-3.3-3.3L73.55 25z" fill="#FFBA00"/>
  </svg>
);

/**
 * ☁️ CloudBackupPage — Dedicated Google Drive Management Screen for Zogoal QuoteGen Pro
 */
export default function CloudBackupPage({ goBack, goToDashboard, onBack }) {
  const handleMainMenuBack = onBack || goBack || goToDashboard;

  // Connection & Account States
  const [connectionCheckStatus, setConnectionCheckStatus] = useState("checking"); // "checking" | "ready" | "error"
  const [isConnected, setIsConnected] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [userPicture, setUserPicture] = useState("");
  const [lastSync, setLastSync] = useState(null);

  // Syncing & Connecting UI States
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  // Disconnect Confirmation Modal State
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);

  // Uploaded Files Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [cloudFiles, setCloudFiles] = useState([]);

  // Auto-backup configuration
  const [cloudSettings, setCloudSettings] = useState(() => {
    const s = localDB.getCloudSettings();
    return s || { autoBackupQuotations: true, backupFrequency: "realtime" };
  });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3500);
  };

  /** Load actual connected state, email, and files */
  const loadData = async () => {
    try {
      const connected = await googleDriveProvider.isConnected();
      setIsConnected(connected);

      const email = googleDriveProvider.userEmail || localStorage.getItem("gdrive_user_email") || "";
      const name = googleDriveProvider.userName || localStorage.getItem("gdrive_user_name") || "";
      const pic = googleDriveProvider.userPicture || localStorage.getItem("gdrive_user_picture") || "";
      const lastSyncTime = localStorage.getItem("gdrive_last_sync_time") || googleDriveProvider.lastSync;

      setUserEmail(email);
      setUserName(name);
      setUserPicture(pic);
      setLastSync(lastSyncTime);

      // Gather real uploaded files from localDB and quotations
      const storedFiles = localDB.getCloudFiles ? localDB.getCloudFiles().filter((f) => !f.isDeleted) : [];
      const quotations = localDB.getQuotations ? localDB.getQuotations() : [];
      
      const fileMap = new Map();

      storedFiles.forEach((f) => {
        const fileId = f.driveFileId || f.id;
        if (fileId) {
          fileMap.set(fileId, {
            id: fileId,
            driveFileId: f.driveFileId || f.id,
            fileName: f.fileName || (f.quotationNumber ? `${f.quotationNumber}_Quotation.pdf` : "Quotation.pdf"),
            customerName: f.customerName || "Customer",
            createdAt: f.createdAt || f.updatedAt || new Date().toISOString(),
            shareUrl: f.shareUrl || (f.driveFileId ? `https://drive.google.com/file/d/${f.driveFileId}/view` : ""),
            size: f.size || 0,
            type: "PDF",
          });
        }
      });

      quotations.forEach((q) => {
        if (q.driveFileId || q.driveUrl) {
          const fileId = q.driveFileId || q._id || q.id;
          if (!fileMap.has(fileId)) {
            const qtnNum = q.projectDetails?.referenceNo || q.projectDetails?.quotationNo || q.quotationNo || "QTN-001";
            fileMap.set(fileId, {
              id: fileId,
              driveFileId: q.driveFileId || fileId,
              fileName: `${qtnNum}_Quotation.pdf`,
              customerName: q.projectDetails?.clientName || q.clientName || "Customer",
              createdAt: q.syncDate || q.updatedAt || q.createdAt || new Date().toISOString(),
              shareUrl: q.driveUrl || (q.driveFileId ? `https://drive.google.com/file/d/${q.driveFileId}/view` : ""),
              size: q.fileSize || 0,
              type: "PDF",
            });
          }
        }
      });

      setCloudFiles(Array.from(fileMap.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      setConnectionCheckStatus("ready");
    } catch (err) {
      console.warn("[CloudBackupPage loadData Error]:", err);
      setIsConnected(false);
      setConnectionCheckStatus("ready");
    }
  };

  useEffect(() => {
    loadData();
    const handleUpdate = () => loadData();
    window.addEventListener("gdriveStatusUpdated", handleUpdate);
    window.addEventListener("cloudFilesUpdated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("gdriveStatusUpdated", handleUpdate);
      window.removeEventListener("cloudFilesUpdated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  /** Connect Google Drive through existing OAuth flow */
  const handleConnect = async () => {
    if (isConnecting) return;
    setIsConnecting(true);
    try {
      await googleDriveProvider.authenticate();
      await loadData();
      showToast("Google Drive connected successfully!", "success");
    } catch (err) {
      console.error("[Google Drive Connect Error]:", err);
      showToast(err.message || "Failed to connect to Google Drive", "error");
    } finally {
      setIsConnecting(false);
    }
  };

  /** Open Google Drive in system browser (Navigation only, NO OAuth) */
  const handleOpenGoogleDrive = () => {
    window.open("https://drive.google.com", "_blank");
  };

  /** Open specific Google Drive file in system browser */
  const handleOpenDriveFile = (file) => {
    const url = file.shareUrl || (file.driveFileId ? `https://drive.google.com/file/d/${file.driveFileId}/view` : "https://drive.google.com");
    window.open(url, "_blank");
  };

  /** Copy Google Drive file link */
  const handleCopyLink = (file) => {
    const url = file.shareUrl || (file.driveFileId ? `https://drive.google.com/file/d/${file.driveFileId}/view` : "");
    if (!url) {
      showToast("No share link available for this file.", "error");
      return;
    }
    navigator.clipboard.writeText(url);
    showToast("✓ Link copied to clipboard!", "success");
  };

  /** Native Share sheet / Web Share */
  const handleShareFile = async (file) => {
    const url = file.shareUrl || (file.driveFileId ? `https://drive.google.com/file/d/${file.driveFileId}/view` : "");
    if (!url) {
      showToast("No link available to share.", "error");
      return;
    }

    if (window.Capacitor && window.Capacitor.isPluginAvailable("Share")) {
      try {
        const { Share } = await import("@capacitor/share");
        await Share.share({
          title: file.fileName || "Quotation PDF",
          text: `View quotation document: ${file.fileName}`,
          url: url,
          dialogTitle: "Share Google Drive Quotation",
        });
        return;
      } catch (err) {
        if (err.name === "AbortError") return;
      }
    }

    if (navigator.share) {
      try {
        await navigator.share({
          title: file.fileName || "Quotation PDF",
          text: `View quotation document: ${file.fileName}`,
          url: url,
        });
        return;
      } catch (err) {
        if (err.name === "AbortError") return;
      }
    }

    // Fallback: Copy to clipboard
    navigator.clipboard.writeText(url);
    showToast("✓ Share link copied to clipboard!", "success");
  };

  /** Sync Now action */
  const handleSyncNow = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setSyncMessage("Syncing quotation data to Google Drive...");
    try {
      await googleDriveProvider.syncNow();
      await loadData();
      setSyncMessage("Sync completed ✓");
      showToast("✓ Quotations backed up to Google Drive!", "success");
      setTimeout(() => setSyncMessage(""), 4000);
    } catch (err) {
      console.error("[Sync Now Error]:", err);
      setSyncMessage("Sync failed. Check internet connection.");
      showToast("Sync failed. Check internet connection.", "error");
      setTimeout(() => setSyncMessage(""), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  /** Confirmed Disconnect action */
  const handleConfirmDisconnect = async () => {
    setShowDisconnectModal(false);
    try {
      await googleDriveProvider.disconnect();
      await loadData();
      showToast("Google Drive account disconnected.", "success");
    } catch (err) {
      console.error("[Disconnect Error]:", err);
      showToast("Failed to disconnect account.", "error");
    }
  };

  /** Toggle Auto-Backup */
  const handleToggleAutoBackup = () => {
    const current = localDB.getCloudSettings();
    const updatedVal = !current?.autoBackupQuotations;
    const updated = localDB.saveCloudSettings({
      ...current,
      autoBackupQuotations: updatedVal,
      autoBackup: updatedVal,
    });
    setCloudSettings(updated);
    showToast(`Auto Backup ${updatedVal ? "Enabled" : "Disabled"}`, "success");
  };

  /** Format Date / Time */
  const formatCustomerDate = (isoString) => {
    if (!isoString) return "Sync status unavailable";
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return "Sync status unavailable";
      const now = new Date();
      const isToday = d.toDateString() === now.toDateString();
      const timeStr = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
      if (isToday) return `Today, ${timeStr}`;
      const dateStr = d.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
      return `${dateStr}, ${timeStr}`;
    } catch {
      return "Sync status unavailable";
    }
  };

  const formatShortDate = (isoString) => {
    if (!isoString) return "Today";
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return "Today";
      const now = new Date();
      if (d.toDateString() === now.toDateString()) return "Today";
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return "Today";
    }
  };

  // Filtered files list for search
  const filteredFiles = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return cloudFiles;
    return cloudFiles.filter(
      (f) =>
        (f.fileName || "").toLowerCase().includes(q) ||
        (f.customerName || "").toLowerCase().includes(q)
    );
  }, [cloudFiles, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-[calc(7rem+env(safe-area-inset-bottom))] text-slate-800 select-none w-full max-w-full overflow-x-hidden box-border">
      {/* 🟢 Toast Notification */}
      {toast.show && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[9999] px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 text-xs font-bold text-white max-w-[90vw] text-center animate-in fade-in slide-in-from-top-4 duration-200 ${
          toast.type === "success" ? "bg-slate-900" : "bg-rose-600"
        }`}>
          {toast.type === "success" ? (
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle size={16} className="text-white shrink-0" />
          )}
          <span className="truncate">{toast.message}</span>
        </div>
      )}

      {/* ====================================================
          1. STICKY PAGE HEADER (Mobile Safe-Area Aware)
      ==================================================== */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-3.5 sm:px-4 py-3 pt-[calc(0.75rem+env(safe-area-inset-top))] shadow-2xs w-full max-w-full box-border">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2.5">
          <button
            onClick={() => {
              if (handleMainMenuBack) handleMainMenuBack();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-200 active:scale-98 transition-all cursor-pointer shrink-0"
          >
            <ArrowLeft size={16} /> <span>Back</span>
          </button>

          <div className="text-center flex-1 min-w-0 px-1">
            <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">Manage Google Drive</h1>
            <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 truncate">
              Cloud &amp; Backup Settings for Quotations
            </p>
          </div>

          <div className="w-10 sm:w-16 shrink-0" />
        </div>
      </header>

      <main className="w-full max-w-4xl mx-auto px-3.5 sm:px-4 pt-4 sm:pt-6 space-y-4 sm:space-y-6 box-border">
        
        {/* ── LOADING STATE ── */}
        {connectionCheckStatus === "checking" && (
          <section className="bg-white border border-slate-200/80 rounded-[24px] p-8 text-center shadow-2xs space-y-3 w-full box-border">
            <div className="w-10 h-10 border-3 border-[#173F35] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-600">Checking Google Drive connection...</p>
          </section>
        )}

        {/* ── ERROR CHECKING STATE ── */}
        {connectionCheckStatus === "error" && (
          <section className="bg-rose-50 border border-rose-200 rounded-[24px] p-5 text-center shadow-2xs space-y-3 w-full box-border">
            <AlertCircle size={28} className="text-rose-600 mx-auto" />
            <div>
              <h3 className="text-sm font-bold text-rose-900">Unable to load Google Drive status</h3>
              <p className="text-xs text-rose-600 mt-0.5">Please check your network connection and try again.</p>
            </div>
            <button
              onClick={loadData}
              className="px-4 py-2 min-h-[40px] bg-rose-600 text-white text-xs font-bold rounded-xl hover:bg-rose-700 active:scale-98 transition-all inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <RefreshCw size={14} /> <span>Retry</span>
            </button>
          </section>
        )}

        {/* ====================================================
            2. MANAGEMENT STATE (WHEN CONNECTED)
        ==================================================== */}
        {connectionCheckStatus === "ready" && isConnected && (
          <>
            {/* ── CONNECTED ACCOUNT CARD ── */}
            <section className="bg-white border border-[#D7E1DA] rounded-[24px] p-4 sm:p-5 shadow-2xs space-y-4 w-full max-w-full box-border">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-[#E8EFEA] border border-[#D7E1DA] flex items-center justify-center shrink-0 p-2">
                    <GoogleDriveIcon size={24} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#173F35]">
                      Google Drive
                    </h2>
                    <p className="text-[11px] text-slate-500 font-medium truncate">
                      Cloud Sync &amp; Backup
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-mono font-bold shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Connected ✓
                </span>
              </div>

              {/* Account Information Row */}
              <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-2 w-full box-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#173F35] text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                    {userPicture ? (
                      <img src={userPicture} alt="User" className="w-full h-full object-cover" />
                    ) : (
                      (userEmail || "G")[0].toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {userName || "Connected Google Account"}
                    </p>
                    <p className="text-[11px] font-mono text-slate-600 truncate">
                      {userEmail || "Connected account"}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Last synced:</span>
                  <span className="font-bold text-slate-800 font-mono">
                    {formatCustomerDate(lastSync)}
                  </span>
                </div>
              </div>

              {/* Connected Account Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full box-border">
                <button
                  onClick={handleOpenGoogleDrive}
                  className="w-full min-h-[44px] py-2.5 px-4 bg-[#173F35] hover:bg-[#112F28] active:scale-98 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
                >
                  <ExternalLink size={15} />
                  <span>Open Google Drive</span>
                </button>

                <button
                  onClick={() => setShowDisconnectModal(true)}
                  className="w-full min-h-[44px] py-2.5 px-4 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 active:scale-98 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                >
                  <LogOut size={15} />
                  <span>Disconnect Account</span>
                </button>
              </div>
            </section>

            {/* ── GOOGLE DRIVE BACKUP MANAGEMENT CARD ── */}
            <section className="bg-white border border-slate-200/80 rounded-[24px] p-4 sm:p-5 shadow-2xs space-y-4 w-full max-w-full box-border">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
                  Google Drive Backup Management
                </h2>
                {syncMessage && (
                  <span className="text-[10px] font-bold text-[#173F35] truncate animate-in fade-in duration-200">
                    {syncMessage}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full box-border">
                {/* Backup Status Tile */}
                <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Backup Status
                  </span>
                  <p className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                    <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                    <span>Connected ✓</span>
                  </p>
                </div>

                {/* Auto-Backup Toggle Tile */}
                <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-2xl flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Auto Backup
                    </span>
                    <p className={`text-xs font-bold ${cloudSettings?.autoBackupQuotations ? "text-emerald-700" : "text-slate-500"}`}>
                      {cloudSettings?.autoBackupQuotations ? "Enabled" : "Disabled"}
                    </p>
                  </div>
                  <button
                    onClick={handleToggleAutoBackup}
                    className="p-1 text-[#173F35] hover:text-[#112F28] transition-colors cursor-pointer"
                    title="Toggle auto-backup"
                  >
                    {cloudSettings?.autoBackupQuotations ? (
                      <ToggleRight size={28} className="text-[#173F35]" />
                    ) : (
                      <ToggleLeft size={28} className="text-slate-400" />
                    )}
                  </button>
                </div>

                {/* Last Sync Tile */}
                <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Last Sync
                  </span>
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {formatCustomerDate(lastSync)}
                  </p>
                </div>

                {/* Files Backed Up Tile */}
                <div className="p-3.5 bg-slate-50 border border-slate-200/70 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Files Backed Up
                  </span>
                  <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <FileText size={14} className="text-[#173F35] shrink-0" />
                    <span>
                      {cloudFiles.length > 0
                        ? `${cloudFiles.length} quotation${cloudFiles.length > 1 ? "s" : ""}`
                        : "0 quotations"}
                    </span>
                  </p>
                </div>
              </div>

              {/* Backup Management Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 w-full box-border">
                <button
                  onClick={handleSyncNow}
                  disabled={isSyncing}
                  className="w-full min-h-[44px] py-2.5 px-3 bg-[#173F35] hover:bg-[#112F28] active:scale-98 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} />
                  <span>{isSyncing ? "Syncing..." : "Sync Now"}</span>
                </button>

                <button
                  onClick={handleOpenGoogleDrive}
                  className="w-full min-h-[44px] py-2.5 px-3 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 active:scale-98 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                >
                  <ExternalLink size={14} />
                  <span>Open Google Drive</span>
                </button>

                <button
                  onClick={() => setShowDisconnectModal(true)}
                  className="w-full min-h-[44px] py-2.5 px-3 bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 active:scale-98 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <LogOut size={14} />
                  <span>Disconnect</span>
                </button>
              </div>
            </section>

            {/* ── UPLOADED FILES SECTION ── */}
            <section className="bg-white border border-slate-200/80 rounded-[24px] p-4 sm:p-5 shadow-2xs space-y-4 w-full max-w-full box-border">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                    Uploaded Files
                  </h2>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Backed-up quotation PDFs in Google Drive ({cloudFiles.length})
                  </p>
                </div>

                {/* Search Bar */}
                {cloudFiles.length > 0 && (
                  <div className="relative w-full sm:w-64">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search quotation PDF..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-8 pr-7 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:bg-white focus:border-[#173F35] min-h-[38px] box-border"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* List of Files */}
              {filteredFiles.length > 0 ? (
                <div className="space-y-2.5">
                  {filteredFiles.map((file) => (
                    <div
                      key={file.id || file.driveFileId}
                      className="p-3 sm:p-3.5 bg-slate-50 hover:bg-[#E8EFEA]/40 border border-slate-200/80 hover:border-[#D7E1DA] rounded-2xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full box-border"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-xl bg-white text-[#173F35] border border-slate-200 flex items-center justify-center shrink-0 shadow-2xs font-bold">
                          <FileText size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-xs font-bold text-slate-900 truncate" title={file.fileName}>
                            📄 {file.fileName}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 font-medium mt-0.5">
                            <span>Uploaded: {formatShortDate(file.createdAt)}</span>
                            <span>•</span>
                            <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200/60">
                              Type: PDF
                            </span>
                            <span>•</span>
                            <span className="truncate max-w-[140px]">{file.customerName}</span>
                          </div>
                        </div>
                      </div>

                      {/* File Item Action Buttons */}
                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          onClick={() => handleOpenFile(file)}
                          className="px-3 py-1.5 min-h-[38px] bg-[#173F35] hover:bg-[#112F28] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                          title="Open PDF in Google Drive"
                        >
                          <ExternalLink size={13} />
                          <span>Open</span>
                        </button>

                        <button
                          onClick={() => handleCopyLink(file)}
                          className="px-2.5 py-1.5 min-h-[38px] bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                          title="Copy Link"
                        >
                          <Copy size={13} />
                        </button>

                        <button
                          onClick={() => handleShareFile(file)}
                          className="px-2.5 py-1.5 min-h-[38px] bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                          title="Share"
                        >
                          <Share2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* No Files State */
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center space-y-2 w-full box-border">
                  <FileText size={28} className="text-slate-400 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">No quotation PDFs found</p>
                  <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                    Export or sync your quotations to Google Drive to see them backed up here.
                  </p>
                  <button
                    onClick={handleSyncNow}
                    disabled={isSyncing}
                    className="mt-2 px-4 py-2 min-h-[40px] bg-[#173F35] text-white font-bold text-xs rounded-xl hover:bg-[#112F28] active:scale-98 transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <RefreshCw size={13} className={isSyncing ? "animate-spin" : ""} />
                    <span>Sync Quotations Now</span>
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {/* ====================================================
            3. DISCONNECTED STATE (WHEN NOT CONNECTED)
        ==================================================== */}
        {connectionCheckStatus === "ready" && !isConnected && (
          <section className="bg-white border border-slate-200/80 rounded-[24px] p-5 sm:p-6 shadow-2xs space-y-4 w-full max-w-full box-border text-center">
            <div className="w-14 h-14 bg-[#E8EFEA] border border-[#D7E1DA] rounded-2xl flex items-center justify-center mx-auto p-2.5 shadow-xs">
              <GoogleDriveIcon size={32} />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-900">Google Drive Not Connected</h2>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
                Connect your Google Drive account to enable automatic cloud backups, real-time sync, and PDF sharing for all your quotations.
              </p>
            </div>

            <div className="max-w-xs mx-auto pt-2">
              <button
                onClick={handleConnect}
                disabled={isConnecting}
                className="w-full min-h-[44px] py-3 px-4 bg-[#173F35] text-white font-bold text-xs rounded-xl hover:bg-[#112F28] active:scale-98 transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isConnecting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Connecting OAuth...</span>
                  </>
                ) : (
                  <>
                    <GoogleDriveIcon size={18} />
                    <span>Connect Google Drive</span>
                  </>
                )}
              </button>
            </div>

            {/* Security Assurance Card */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-left flex items-start gap-3 max-w-md mx-auto mt-4">
              <ShieldCheck size={18} className="text-emerald-700 shrink-0 mt-0.5" />
              <div className="text-[11px] text-slate-600 leading-relaxed">
                <span className="font-bold text-slate-800 block">Personal Cloud Storage</span>
                Your quotation files are stored directly in your personal Google Drive folder. Zogoal QuoteGen Pro never stores your files on private third-party servers.
              </div>
            </div>
          </section>
        )}

      </main>

      {/* ====================================================
          4. DISCONNECT CONFIRMATION MODAL
      ==================================================== */}
      {showDisconnectModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-[24px] p-5 sm:p-6 max-w-sm w-full shadow-2xl space-y-4 border border-slate-100 text-center animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center mx-auto shadow-xs">
              <LogOut size={22} />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">Disconnect Google Drive?</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                You are about to disconnect Google Drive from Zogoal QuoteGen Pro. Existing quotations already saved to Google Drive will not be deleted.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                onClick={() => setShowDisconnectModal(false)}
                className="w-full min-h-[44px] py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition-all cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmDisconnect}
                className="w-full min-h-[44px] py-2.5 px-3 bg-rose-600 hover:bg-rose-700 active:scale-98 text-white rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
