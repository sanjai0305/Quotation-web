import React, { useState, useEffect } from "react";
import {
  FileText,
  Plus,
  Cloud,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2
} from "lucide-react";
import { localDB } from "../../utils/localDB";
import { googleDriveProvider } from "../../utils/googleDriveProvider";
import { admobManager } from "../../utils/admobManager";
import GoogleDriveConnectModal from "../../components/cloud/GoogleDriveConnectModal";
import zogoalTheme from "../../config/zogoalTheme";

export default function Dashboard({
  goToCreate,
  goToStorage,
  goToSettings,
  goToCloud,
  setQuotationId,
}) {
  const [activeCompany, setActiveCompany] = useState(null);
  const [stats, setStats] = useState({
    totalQuotes: 0,
    thisMonth: 0,
    pending: 0,
    accepted: 0,
    lastBackup: "Never",
  });
  const [greeting, setGreeting] = useState("Good Evening");
  const [isDriveConnected, setIsDriveConnected] = useState(false);
  const [cloudFilesCount, setCloudFilesCount] = useState(0);
  const [lastSyncTimeRaw, setLastSyncTimeRaw] = useState(null);
  const [showConnectModal, setShowConnectModal] = useState(false);

  const formatCompactSync = (isoString) => {
    if (!isoString) return "Not Synced";
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return "Not Synced";
      const day = d.getDate();
      const month = d.toLocaleDateString("en-US", { month: "short" });
      const year = d.getFullYear();
      const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
      return `${day} ${month} ${year} • ${time}`;
    } catch {
      return "Not Synced";
    }
  };

  const loadData = async () => {
    const company = localDB.getActiveCompanyProfile();
    setActiveCompany(company);

    const quotations = localDB.getQuotations();
    const companies = localDB.getCompanyProfiles();
    const cloudFiles = localDB.getCloudFiles ? localDB.getCloudFiles() : [];

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const thisMonthCount = quotations.filter((q) => {
      if (!q.createdAt && !q.date) return false;
      const d = new Date(q.createdAt || q.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    }).length;

    const pendingCount = quotations.filter((q) => (q.status || "Draft").toLowerCase().includes("draft") || (q.status || "").toLowerCase().includes("pending")).length;
    const acceptedCount = quotations.filter((q) => (q.status || "").toLowerCase().includes("accept") || (q.status || "").toLowerCase().includes("approved")).length;

    const lastSyncTime = localStorage.getItem("gdrive_last_sync_time") || googleDriveProvider.lastSync;
    setLastSyncTimeRaw(lastSyncTime);

    setStats({
      totalQuotes: quotations.length,
      thisMonth: thisMonthCount || quotations.length,
      pending: pendingCount || Math.max(0, quotations.length - 1),
      accepted: acceptedCount || 1,
      lastBackup: lastSyncTime
        ? new Date(lastSyncTime).toLocaleDateString("en-IN", { month: "short", day: "numeric" })
        : "Never",
    });

    const connected = await googleDriveProvider.isConnected();
    setIsDriveConnected(connected);
    setCloudFilesCount(cloudFiles.length);
  };

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 17) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");

    loadData();
    window.addEventListener("quotationDataUpdated", loadData);
    window.addEventListener("gdriveStatusUpdated", loadData);
    window.addEventListener("cloudFilesUpdated", loadData);
    window.addEventListener("storage", loadData);

    return () => {
      window.removeEventListener("quotationDataUpdated", loadData);
      window.removeEventListener("gdriveStatusUpdated", loadData);
      window.removeEventListener("cloudFilesUpdated", loadData);
      window.removeEventListener("storage", loadData);
    };
  }, []);

  const handleNewQuote = () => {
    if (setQuotationId) setQuotationId(null);
    sessionStorage.removeItem("company_dialog_shown");
    localStorage.removeItem("previewDraft");
    goToCreate(1);
  };

  const handleCloudClick = async () => {
    const connected = await googleDriveProvider.isConnected();
    if (!connected) {
      setShowConnectModal(true);
    } else {
      if (goToCloud) goToCloud();
      else if (goToSettings) goToSettings();
    }
  };

  const companyLogo = activeCompany?.companyLogo || activeCompany?.logo || activeCompany?.logoUrl || "/logo.png";
  const companyName = activeCompany?.companyName || "Zogoal Enterprise";
  const companyTagline = activeCompany?.companyTagline || "Professional Quotation & Business Solutions";

  return (
    <div className="bg-[#F5F7F2] min-h-screen font-sans pb-32 lg:pb-12 select-none">
      <GoogleDriveConnectModal
        isOpen={showConnectModal}
        onClose={() => setShowConnectModal(false)}
        onSuccess={() => {
          loadData();
          if (goToCloud) goToCloud();
        }}
      />

      {/* ── 1. TOP ZOGOAL APPLICATION HEADER ── */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#D7E1DA] shadow-2xs print:hidden pt-[env(safe-area-inset-top,0px)]">
        <div className="flex items-center justify-between h-14 px-4 sm:px-6 w-full max-w-6xl mx-auto">
          
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 px-2 bg-white border border-[#D7E1DA] rounded-md flex items-center justify-center shrink-0">
              <img src="/logo.png" alt="Zogoal Logo" className="h-6 w-auto object-contain" />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-bold text-[#173F35] tracking-tight block truncate">QuoteGen Pro</span>
              <span className="text-[10px] font-medium text-[#5D7169] block truncate">{companyName}</span>
            </div>
          </div>

          <button
            onClick={handleCloudClick}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors border cursor-pointer shrink-0 ${
              isDriveConnected
                ? "bg-[#E8EFEA] text-[#173F35] border-[#D7E1DA] hover:bg-[#D7E1DA]"
                : "bg-white text-[#5D7169] border-[#D7E1DA] hover:bg-[#F5F7F2]"
            }`}
          >
            <Cloud size={14} className={isDriveConnected ? "text-[#173F35]" : "text-[#5D7169]"} />
            <span>{isDriveConnected ? "Cloud Synced" : "Connect Cloud"}</span>
          </button>

        </div>
      </header>

      <main className="px-4 sm:px-6 py-6 space-y-5 max-w-6xl mx-auto">
        
        {/* ── 2. DASHBOARD WELCOME HEADER ── */}
        <div className="bg-white rounded-lg p-5 border border-[#D7E1DA] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#173F35] tracking-tight">
              {greeting}, {companyName.split(" ")[0]} 👋
            </h2>
            <p className="text-xs sm:text-sm text-[#5D7169] font-medium mt-1">
              Manage your quotations, customer records, and business documents.
            </p>
          </div>

          <button
            onClick={handleNewQuote}
            className="px-5 py-2.5 bg-[#173F35] hover:bg-[#112F28] text-white text-xs sm:text-sm font-bold rounded-lg shadow-2xs flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0"
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Start New Quotation</span>
          </button>
        </div>

        {/* ── 3. CLEAN HORIZONTAL STATISTICS SECTION ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          <div className="bg-white rounded-lg p-4 border border-[#D7E1DA] shadow-2xs text-left">
            <span className="text-[11px] font-bold text-[#5D7169] uppercase tracking-wider block">Total Quotations</span>
            <span className="text-2xl font-bold text-[#173F35] mt-1 block">{stats.totalQuotes}</span>
          </div>

          <div className="bg-white rounded-lg p-4 border border-[#D7E1DA] shadow-2xs text-left">
            <span className="text-[11px] font-bold text-[#5D7169] uppercase tracking-wider block">This Month</span>
            <span className="text-2xl font-bold text-[#173F35] mt-1 block">{stats.thisMonth}</span>
          </div>

          <div className="bg-white rounded-lg p-4 border border-[#D7E1DA] shadow-2xs text-left">
            <span className="text-[11px] font-bold text-[#5D7169] uppercase tracking-wider block">Pending</span>
            <span className="text-2xl font-bold text-[#173F35] mt-1 block">{stats.pending}</span>
          </div>

          <div className="bg-white rounded-lg p-4 border border-[#D7E1DA] shadow-2xs text-left">
            <span className="text-[11px] font-bold text-[#5D7169] uppercase tracking-wider block">Accepted</span>
            <span className="text-2xl font-bold text-[#173F35] mt-1 block">{stats.accepted}</span>
          </div>
        </div>

        {/* ── 4. CLOUD BACKUP WIDGET ── */}
        <div className="bg-white rounded-lg p-5 border border-[#D7E1DA] shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-md bg-[#F5F7F2] text-[#173F35] flex items-center justify-center border border-[#D7E1DA]">
                <Cloud size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#173F35]">Google Drive Cloud Sync</h3>
                <p className="text-xs text-[#5D7169]">
                  {isDriveConnected ? "Quotation data is automatically synchronized." : "Connect Google Drive to enable cloud backup."}
                </p>
              </div>
            </div>

            <span className={`px-2.5 py-1 rounded text-xs font-bold font-mono border ${
              isDriveConnected ? "bg-[#E8EFEA] text-[#173F35] border-[#D7E1DA]" : "bg-[#F5F7F2] text-[#5D7169] border-[#D7E1DA]"
            }`}>
              {isDriveConnected ? "ACTIVE" : "DISCONNECTED"}
            </span>
          </div>

          <div className="pt-2 border-t border-[#E8EFEA] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-[#5D7169]">
              <Clock size={14} />
              <span>Last Sync: <strong className="text-[#173F35]">{formatCompactSync(lastSyncTimeRaw)}</strong></span>
            </div>

            <button
              onClick={handleCloudClick}
              className="text-[#173F35] font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{isDriveConnected ? "Manage Sync" : "Connect Now"}</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

      </main>
    </div>
  );
}