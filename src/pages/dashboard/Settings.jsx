import React, { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Building2,
  Sliders,
  FileText,
  Layout,
  FileSignature,
  Cloud,
  HardDrive,
  Shield,
  Save,
  Check,
  LogOut,
  Upload,
  RefreshCw,
  Trash2,
  Lock,
  Globe,
  Mail,
  Phone,
  MapPin,
  Landmark,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  FileDown,
  FileUp,
  KeyRound,
  ShieldCheck,
  ChevronRight,
  BookOpen
} from "lucide-react";
import { localDB } from "../../utils/localDB";
import { googleDriveProvider } from "../../utils/googleDriveProvider";
import { TEMPLATE_COLLECTIONS } from "../../utils/templateRegistry";
import BRAND_CONFIG from "../../config/branding";
import { AboutZogoalSection } from "../settings/AboutPage";
import packageJson from "../../../package.json";

const SUPPORTED_CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee (₹)" },
  { code: "USD", symbol: "$", name: "US Dollar ($)" },
  { code: "EUR", symbol: "€", name: "Euro (€)" },
  { code: "GBP", symbol: "£", name: "British Pound (£)" },
  { code: "AED", symbol: "AED", name: "UAE Dirham (AED)" },
  { code: "CAD", symbol: "$", name: "Canadian Dollar ($)" },
  { code: "AUD", symbol: "$", name: "Australian Dollar ($)" },
  { code: "SGD", symbol: "$", name: "Singapore Dollar ($)" },
];

export default function Settings({ goToDashboard, goToCreate, goToPreview, goToExport, goToQuotations, goToCompanyProfiles, goToCompanyWorkspace, goToHelp, goToCloud, goToCloudBackup }) {
  const [settingsLandingView, setSettingsLandingView] = useState(true);
  const [mobileSelectedCategory, setMobileSelectedCategory] = useState(null);
  const [activeCategory, setActiveCategory] = useState("profile"); // "profile" | "preferences" | "about" | "pdf" | "templates" | "watermark" | "cloud" | "data" | "security"
  const [saveNotification, setSaveNotification] = useState(null);

  // Live Quotation Count for Library Card
  const quotationCount = (localDB.getQuotations ? localDB.getQuotations() : []).length;

  // Google Drive State
  const [gdriveConnected, setGdriveConnected] = useState(false);
  const [gdriveEmail, setGdriveEmail] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [lastBackupTime, setLastBackupTime] = useState("");

  const handleManageDrive = () => {
    if (goToCloud) goToCloud();
    else if (goToCloudBackup) goToCloudBackup();
    else {
      setSettingsLandingView(false);
      setActiveCategory("cloud");
    }
  };

  const fileInputRef = useRef(null);

  // Form State initialized from Active Company Profile
  const [form, setForm] = useState(() => {
    const active = localDB.getActiveCompanyProfile() || {};
    return {
      id: active.id || "cp_default",
      companyLogo: active.companyLogo || "",
      companyName: active.companyName || "Zogoal Enterprise",
      companyTagline: active.companyTagline || active.tagline || "Professional Quotation & ERP Solutions",
      email: active.companyEmail || active.email || "contact@zogoal.com",
      phone: active.companyPhone || active.phone || "+91 98765 43210",
      altPhone: active.companyAltPhone || active.altPhone || "",
      website: active.website || "https://zogoal.com",
      address: active.companyAddress || active.address || "123 Business Boulevard, Industrial Zone",
      city: active.city || "Salem",
      state: active.state || "Tamil Nadu",
      pincode: active.pincode || "636001",
      country: active.country || "India",
      gstNo: active.gstNo || "33ABCDE1234F1Z5",
      panNo: active.panNo || "ABCDE1234F",
      businessType: active.businessType || "Private Limited",
      timeZone: active.timeZone || "Asia/Kolkata (GMT+5:30)",

      // Banking
      bankName: active.bankDetails?.bankName || "HDFC Bank",
      accountHolder: active.bankDetails?.accountHolder || "Zogoal Enterprise",
      accountNumber: active.bankDetails?.accountNumber || "50100234567890",
      ifscCode: active.bankDetails?.ifscCode || "HDFC0001234",
      branch: active.branch || active.bankDetails?.branch || "Main Branch",
      upiId: active.bankDetails?.upiId || "Zogoal@hdfcbank",
      qrCodeImage: active.bankDetails?.qrCodeImage || "",

      // Tax & Preferences
      taxPercentage: active.taxPercentage || "18",
      hsnCode: active.hsnCode || "998311",
      currencyCode: active.currencyCode || "INR",
      currencySymbol: active.currencySymbol || "₹",
      quotationPrefix: active.quotationPrefix || "QTN-",
      autoNumbering: active.autoNumbering !== false,
      dateFormat: active.dateFormat || "DD/MM/YYYY",

      // PDF Configuration
      paperSize: active.paperSize || "A4",
      pageOrientation: active.pageOrientation || "Portrait",
      showLogo: active.showLogo !== false,
      showBankDetails: active.showBankDetails !== false,
      showTerms: active.showTerms !== false,
      showPageNumbers: active.showPageNumbers !== false,
      headerText: active.headerText || "",
      footerText: active.footerText || "Zogoal QuoteGen Pro — Professional Quotation Software",

      // Watermark & Terms
      showWatermark: active.showWatermark === true,
      companyWatermark: active.companyWatermark || "ZOGOAL ORIGINAL",
      termsConditions: active.termsConditions || active.defaultTerms || "1. Goods once sold will not be taken back.\n2. Payment terms: 50% advance, balance upon completion.\n3. Warranty covers manufacturing defects for 12 months.",

      // Signature
      signatoryName: active.signature?.name || "Authorized Signatory",
      designation: active.signature?.designation || "Managing Director",
      signatureImage: active.signature?.signatureImage || "",

      // Selected Template
      selectedTemplate: active.template || localStorage.getItem("activeExportTemplate") || "corporate-blue",

      // Security
      passcodeEnabled: active.passcodeEnabled === true,
      passcodePin: active.passcodePin || "",
      encryptionEnabled: active.encryptionEnabled !== false,
    };
  });

  const checkDriveStatus = async () => {
    try {
      const isConn = await googleDriveProvider.isConnected();
      setGdriveConnected(isConn);
      if (isConn) {
        setGdriveEmail(googleDriveProvider.userEmail || localStorage.getItem("gdrive_user_email") || "Connected Account");
        const syncIso = localStorage.getItem("gdrive_last_sync_time") || localStorage.getItem("gdrive_last_backup_time");
        if (syncIso) {
          try {
            const d = new Date(syncIso);
            const isToday = d.toDateString() === new Date().toDateString();
            const timeStr = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
            setLastBackupTime(isToday ? `Today, ${timeStr}` : `${d.toLocaleDateString("en-US", { day: "numeric", month: "short" })}, ${timeStr}`);
          } catch {
            setLastBackupTime("Sync status unavailable");
          }
        } else {
          setLastBackupTime("Sync status unavailable");
        }
      }
    } catch {
      setGdriveConnected(false);
    }
  };

  useEffect(() => {
    checkDriveStatus();
    window.addEventListener("gdriveStatusUpdated", checkDriveStatus);
    return () => window.removeEventListener("gdriveStatusUpdated", checkDriveStatus);
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm((prev) => ({ ...prev, companyLogo: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignatureUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm((prev) => ({ ...prev, signatureImage: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveAllSettings = () => {
    const updated = {
      id: form.id,
      companyLogo: form.companyLogo,
      companyName: form.companyName,
      companyTagline: form.companyTagline,
      companyEmail: form.email,
      companyPhone: form.phone,
      companyAltPhone: form.altPhone,
      website: form.website,
      companyAddress: form.address,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
      country: form.country,
      gstNo: form.gstNo,
      panNo: form.panNo,
      businessType: form.businessType,
      timeZone: form.timeZone,
      taxPercentage: form.taxPercentage,
      hsnCode: form.hsnCode,
      currencyCode: form.currencyCode,
      currencySymbol: form.currencySymbol,
      quotationPrefix: form.quotationPrefix,
      autoNumbering: form.autoNumbering,
      dateFormat: form.dateFormat,
      paperSize: form.paperSize,
      pageOrientation: form.pageOrientation,
      showLogo: form.showLogo,
      showBankDetails: form.showBankDetails,
      showTerms: form.showTerms,
      showPageNumbers: form.showPageNumbers,
      headerText: form.headerText,
      footerText: form.footerText,
      showWatermark: form.showWatermark,
      companyWatermark: form.companyWatermark,
      termsConditions: form.termsConditions,
      defaultTerms: form.termsConditions,
      signature: {
        name: form.signatoryName,
        designation: form.designation,
        signatureImage: form.signatureImage,
      },
      template: form.selectedTemplate,
      passcodeEnabled: form.passcodeEnabled,
      passcodePin: form.passcodePin,
      encryptionEnabled: form.encryptionEnabled,
      bankDetails: {
        bankName: form.bankName,
        accountHolder: form.accountHolder,
        accountNumber: form.accountNumber,
        ifscCode: form.ifscCode,
        branch: form.branch,
        upiId: form.upiId,
        qrCodeImage: form.qrCodeImage,
      },
    };

    localDB.saveCompanyProfileById(updated);
    localStorage.setItem("activeExportTemplate", form.selectedTemplate);
    window.dispatchEvent(new Event("quotationDataUpdated"));

    setSaveNotification("Settings saved successfully.");
    setTimeout(() => setSaveNotification(null), 3000);
  };

  const handleConnectDrive = async () => {
    setIsConnecting(true);
    try {
      await googleDriveProvider.authenticate();
      await checkDriveStatus();
    } catch (err) {
      alert(err.message || "Failed to connect to Google Drive");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnectDrive = async () => {
    if (window.confirm("Are you sure you want to disconnect Google Drive? Local quotation data remains safe.")) {
      await googleDriveProvider.disconnect();
      await checkDriveStatus();
    }
  };

  const handleExportBackup = () => {
    try {
      const dataStr = JSON.stringify(localDB.getAllData ? localDB.getAllData() : localStorage, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Zogoal_QuoteGen_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(`Export failed: ${err.message}`);
    }
  };

  const handleImportBackup = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed) {
          localStorage.setItem("zogoal_workspace_backup", JSON.stringify(parsed));
          alert("Workspace backup imported successfully!");
          window.location.reload();
        }
      } catch (err) {
        alert("Invalid backup file format.");
      }
    };
    reader.readAsText(file);
  };

  const handleClearCache = () => {
    localStorage.removeItem("previewDraft");
    alert("Preview cache cleared.");
  };

  // Sidebar Menu Items Definition
  const NAV_GROUPS = [
    {
      group: "GENERAL",
      items: [
        { id: "profile", label: "Company Profile", icon: Building2 },
        { id: "preferences", label: "App Preferences", icon: Sliders },
        { id: "about", label: "About QuoteGen Pro", icon: HelpCircle },
      ],
    },
    {
      group: "DOCUMENTS",
      items: [
        { id: "pdf", label: "PDF Settings", icon: FileText },
        { id: "templates", label: "Quotation Templates", icon: Layout },
        { id: "watermark", label: "Watermark & Terms", icon: FileSignature },
      ],
    },
    {
      group: "CLOUD & DATA",
      items: [
        { id: "cloud", label: "Cloud Backup", icon: Cloud },
        { id: "data", label: "Data Management", icon: HardDrive },
      ],
    },
    {
      group: "SECURITY",
      items: [
        { id: "security", label: "Security & Access", icon: Shield },
      ],
    },
  ];

  return (
    <div className="bg-[#F5F7F2] min-h-screen font-sans text-[#173F35] pb-28 lg:pb-12 select-none">
      
      {/* ── 1. TOP APPLICATION HEADER ── */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#D7E1DA] shadow-2xs pt-[env(safe-area-inset-top,0px)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-14 px-3 sm:px-8 gap-2 select-none">
          
          {/* Left: Back Action + Page Title */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              onClick={() => {
                if (!settingsLandingView) {
                  setSettingsLandingView(true);
                  setMobileSelectedCategory(null);
                } else {
                  goToDashboard();
                }
              }}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-[#5D7169] hover:text-[#173F35] hover:bg-[#F5F7F2] active:bg-[#E8EFEA] transition-colors cursor-pointer shrink-0"
              title="Return"
              aria-label="Back"
            >
              <ArrowLeft size={18} strokeWidth={2.2} />
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <h1 className="text-sm sm:text-lg font-bold text-[#173F35] tracking-tight truncate leading-tight">
                  Settings
                </h1>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA] uppercase font-mono shrink-0 hidden xs:inline-block">
                  Zogoal
                </span>
              </div>
              <p className="text-xs text-[#5D7169] hidden sm:block truncate -mt-0.5">
                Manage your company profile, cloud backup, and application data.
              </p>
            </div>
          </div>

          {/* Right: Save Action + Brand Avatar */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleSaveAllSettings}
              className="h-9 px-3 sm:px-4 bg-[#173F35] hover:bg-[#112F28] active:scale-98 text-white font-bold text-xs rounded-xl shadow-2xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              aria-label="Save Changes"
            >
              <Save size={14} />
              <span className="hidden sm:inline">Save Changes</span>
              <span className="sm:hidden">Save</span>
            </button>

            <div className="w-8 h-8 rounded-xl bg-[#E8EFEA] text-[#173F35] font-black text-xs flex items-center justify-center border border-[#D7E1DA] shadow-xs shrink-0">
              {form.companyName ? form.companyName.charAt(0).toUpperCase() : "Z"}
            </div>
          </div>

        </div>
      </header>

      {/* Save Toast Notification */}
      {saveNotification && (
        <div className="fixed top-16 right-6 z-50 bg-[#173F35] text-white px-4 py-2.5 rounded-lg shadow-md text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 size={16} />
          <span>{saveNotification}</span>
        </div>
      )}

      {/* ── 2. MAIN RESPONSIVE LAYOUT CONTAINER ── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-5 sm:py-6">

        {/* 🏛️ COMPACT DESKTOP & MOBILE SETTINGS LANDING DASHBOARD */}
        {settingsLandingView ? (
          <div className="space-y-5 animate-in fade-in duration-150 max-w-5xl mx-auto">
            
            {/* 1. COMPACT ACTIVE COMPANY PROFILE BANNER */}
            <div className="bg-white border border-[#D7E1DA] rounded-xl p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold text-[#5D7169] uppercase tracking-wider block">🏢 ACTIVE COMPANY PROFILE</span>
                <h2 className="text-lg font-bold text-[#173F35] mt-0.5">{form.companyName || "Zogoal Enterprise"}</h2>
                <p className="text-xs text-[#5D7169] mt-0.5">1 Registered Workspace Profile • Consolidated Business Configuration</p>
              </div>
              <button
                onClick={() => {
                  if (goToCompanyProfiles) {
                    goToCompanyProfiles();
                  } else {
                    setSettingsLandingView(false);
                    setActiveCategory("profile");
                  }
                }}
                className="px-4 py-2 bg-white border border-[#D7E1DA] hover:bg-[#E8EFEA] text-[#173F35] text-xs font-bold rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                <span>Manage Profile</span>
                <ChevronRight size={14} />
              </button>
            </div>

            {/* 2. SYSTEM NAVIGATION CARDS */}
            <div className="space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#5D7169]">SYSTEM NAVIGATION</h3>
              
              {/* Card A: Company Profile */}
              <div
                onClick={() => {
                  if (goToCompanyProfiles) {
                    goToCompanyProfiles();
                  } else {
                    setSettingsLandingView(false);
                    setActiveCategory("profile");
                  }
                }}
                className="bg-white border border-[#D7E1DA] hover:border-[#173F35] rounded-xl p-4 shadow-2xs flex items-center justify-between gap-4 cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-lg bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA] flex items-center justify-center shrink-0">
                    <Building2 size={20} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#173F35]">Company Profile</h4>
                    <p className="text-xs text-[#5D7169] mt-0.5 truncate">Company info, bank details, tax, billing, PDF settings, watermarks & encryption</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-[#173F35] shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </div>

              {/* Card B: Cloud & Backup */}
              <div
                onClick={handleManageDrive}
                className="bg-white border border-[#D7E1DA] hover:border-[#173F35] rounded-xl p-4 sm:p-4.5 shadow-2xs space-y-3 cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-lg bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA] flex items-center justify-center shrink-0">
                      <Cloud size={20} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-[#173F35]">Cloud &amp; Backup</h4>
                        <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded border ${gdriveConnected ? "bg-[#E8EFEA] text-[#173F35] border-[#D7E1DA]" : "bg-[#F5F7F2] text-[#5D7169] border-[#D7E1DA]"}`}>
                          {gdriveConnected ? "CONNECTED" : "NOT CONNECTED"}
                        </span>
                      </div>
                      <p className="text-xs text-[#5D7169] mt-0.5 truncate">
                        {gdriveConnected
                          ? `Connected account: ${gdriveEmail || "sanjai0940@gmail.com"}`
                          : "Connect your Google Drive account for automatic backup and cloud sharing."}
                      </p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-[#173F35] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </div>

                <div className="pt-2 border-t border-[#E8EFEA] flex items-center justify-between">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleManageDrive();
                    }}
                    className="px-4 py-2 min-h-[38px] bg-[#173F35] hover:bg-[#112F28] text-white text-xs font-bold rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Cloud size={14} />
                    <span>{gdriveConnected ? "Manage Google Drive" : "Connect Google Drive"}</span>
                  </button>
                </div>
              </div>

              {/* Card C: Quotation Library */}
              <div
                onClick={() => {
                  if (goToQuotations) goToQuotations();
                  else if (goToDashboard) goToDashboard();
                }}
                className="bg-white border border-[#D7E1DA] hover:border-[#173F35] rounded-xl p-4 shadow-2xs flex items-center justify-between gap-4 cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-lg bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA] flex items-center justify-center shrink-0">
                    <BookOpen size={20} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-[#173F35]">Quotation Library</h4>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA]">
                        {quotationCount > 0 ? `${quotationCount} Quotation${quotationCount > 1 ? "s" : ""}` : "No quotations yet"}
                      </span>
                    </div>
                    <p className="text-xs text-[#5D7169] mt-0.5 truncate">View, manage and sync all your saved quotations.</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-[#173F35] shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </div>

              {/* Card D: About Zogoal QuoteGen Pro */}
              <div
                onClick={() => { setSettingsLandingView(false); setActiveCategory("about"); }}
                className="bg-white border border-[#D7E1DA] hover:border-[#173F35] rounded-xl p-4 shadow-2xs flex items-center justify-between gap-4 cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-lg bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA] flex items-center justify-center shrink-0">
                    <HelpCircle size={20} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#173F35]">About Zogoal QuoteGen Pro</h4>
                    <p className="text-xs text-[#5D7169] mt-0.5 truncate">Professional Quotation Management Software • v{packageJson.version || "1.0.0"}</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-[#173F35] shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>

            {/* 3. DANGER ZONE */}
            <div className="space-y-2.5 pt-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-red-600">DANGER ZONE</h3>
              <div className="bg-red-50/50 border border-red-200/80 rounded-xl p-4 shadow-2xs flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-red-900">Clear Cache & Transient State</h4>
                  <p className="text-xs text-red-700/80 mt-0.5">Purge temporary preview cache and draft state without deleting saved records.</p>
                </div>
                <button
                  onClick={() => {
                    localStorage.removeItem("previewDraft");
                    setSaveNotification("Temporary cache purged.");
                    setTimeout(() => setSaveNotification(null), 3000);
                  }}
                  className="px-3.5 py-2 bg-white border border-red-300 hover:bg-red-100/50 text-red-700 font-bold text-xs rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  Clear Cache
                </button>
              </div>
            </div>

          </div>
        ) : (
          /* ⚙️ DETAILED CONFIGURATION VIEW WITH SIDEBAR AND CATEGORY FORMS */
          <div className="space-y-4">
            <button
              onClick={() => setSettingsLandingView(true)}
              className="flex items-center gap-1.5 text-xs font-bold text-[#173F35] bg-white border border-[#D7E1DA] px-3 py-1.5 rounded-lg shadow-2xs cursor-pointer hover:bg-[#E8EFEA] mb-2"
            >
              <ArrowLeft size={14} />
              <span>Back to Settings Overview</span>
            </button>

            <div className="flex flex-col md:flex-row gap-6">
              
              {/* DESKTOP SIDEBAR */}
              <aside className="w-full md:w-64 shrink-0 bg-white border border-[#D7E1DA] rounded-lg p-2 flex flex-row md:flex-col overflow-x-auto no-scrollbar shadow-2xs self-start">
                {NAV_GROUPS.map((grp, gIdx) => (
                  <div key={grp.group} className="flex flex-row md:flex-col shrink-0">
                    <div className="hidden md:block px-3 pt-3 pb-1 text-[10px] font-bold tracking-wider text-[#5D7169] uppercase font-mono">
                      {grp.group}
                    </div>
                    <div className="flex flex-row md:flex-col gap-1">
                      {grp.items.map((item) => {
                        const isActive = activeCategory === item.id;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              setActiveCategory(item.id);
                              setMobileSelectedCategory(item.id);
                            }}
                            className={`w-full px-3 py-2 rounded-md text-xs font-semibold transition-all flex items-center gap-2.5 cursor-pointer text-left shrink-0 ${
                              isActive
                                ? "bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA] font-bold"
                                : "text-[#5D7169] hover:text-[#173F35] hover:bg-[#F5F7F2]"
                            }`}
                          >
                            <Icon size={16} className={isActive ? "text-[#173F35]" : "text-[#5D7169]"} />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    {gIdx < NAV_GROUPS.length - 1 && <div className="hidden md:block h-px bg-[#E8EFEA] my-2 mx-2" />}
                  </div>
                ))}
              </aside>

              {/* RIGHT MAIN CONTENT PANEL */}
              <section className="flex-1 bg-white border border-[#D7E1DA] rounded-lg p-4 sm:p-6 shadow-2xs">
                {activeCategory === "profile" && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                      <div>
                        <h2 className="text-base font-bold text-slate-900">Company Profile</h2>
                        <p className="text-xs text-slate-500">Business identification, tax information, and banking details.</p>
                      </div>
                      <span className="text-xs font-mono text-slate-400">ID: {form.id}</span>
                    </div>

              {/* Logo Upload Box */}
              <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="w-16 h-16 bg-white border border-slate-300 rounded-lg p-1 flex items-center justify-center overflow-hidden shrink-0">
                  {form.companyLogo ? (
                    <img src={form.companyLogo} alt="Company Logo" className="w-full h-full object-contain" />
                  ) : (
                    <Building2 size={28} className="text-slate-300" />
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-800">Company Logo</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">Recommended size 300x300px. Appears on quotation headers.</p>
                  <label className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-md text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors shadow-2xs">
                    <Upload size={13} />
                    <span>Upload Logo</span>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              {/* Company Info Form Grid */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1">
                  1. General Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
                    <input
                      type="text"
                      value={form.companyName}
                      onChange={(e) => handleChange("companyName", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="e.g. Zogoal Enterprise"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline / Slogan</label>
                    <input
                      type="text"
                      value={form.companyTagline}
                      onChange={(e) => handleChange("companyTagline", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="e.g. Professional Quotation & ERP Solutions"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Business Type</label>
                    <select
                      value={form.businessType}
                      onChange={(e) => handleChange("businessType", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    >
                      <option value="Private Limited">Private Limited</option>
                      <option value="Proprietorship">Proprietorship</option>
                      <option value="Partnership">Partnership</option>
                      <option value="LLP">Limited Liability Partnership (LLP)</option>
                      <option value="Public Limited">Public Limited</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Official Website</label>
                    <input
                      type="text"
                      value={form.website}
                      onChange={(e) => handleChange("website", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="https://zogoal.com"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="contact@zogoal.com"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="+91 98765 43210"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Address</label>
                    <textarea
                      rows={2}
                      value={form.address}
                      onChange={(e) => handleChange("address", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="Street address, building name"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => handleChange("city", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">State / Province</label>
                    <input
                      type="text"
                      value={form.state}
                      onChange={(e) => handleChange("state", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">PIN / Zip Code</label>
                    <input
                      type="text"
                      value={form.pincode}
                      onChange={(e) => handleChange("pincode", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                    <input
                      type="text"
                      value={form.country}
                      onChange={(e) => handleChange("country", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />
                  </div>
                </div>
              </div>

              {/* Tax & Banking Section */}
              <div className="space-y-4 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-1">
                  2. Business Identifiers &amp; Banking
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">GST Number (GSTIN)</label>
                    <input
                      type="text"
                      value={form.gstNo}
                      onChange={(e) => handleChange("gstNo", e.target.value)}
                      className="w-full text-xs font-mono uppercase bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="33ABCDE1234F1Z5"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">PAN Number</label>
                    <input
                      type="text"
                      value={form.panNo}
                      onChange={(e) => handleChange("panNo", e.target.value)}
                      className="w-full text-xs font-mono uppercase bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="ABCDE1234F"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Default Currency</label>
                    <select
                      value={form.currencyCode}
                      onChange={(e) => {
                        const sel = SUPPORTED_CURRENCIES.find((c) => c.code === e.target.value);
                        setForm((prev) => ({
                          ...prev,
                          currencyCode: e.target.value,
                          currencySymbol: sel ? sel.symbol : "₹",
                        }));
                      }}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    >
                      {SUPPORTED_CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Default GST / Tax Rate (%)</label>
                    <input
                      type="number"
                      value={form.taxPercentage}
                      onChange={(e) => handleChange("taxPercentage", e.target.value)}
                      className="w-full text-xs font-mono bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="18"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Name</label>
                    <input
                      type="text"
                      value={form.bankName}
                      onChange={(e) => handleChange("bankName", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="HDFC Bank"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Account Holder Name</label>
                    <input
                      type="text"
                      value={form.accountHolder}
                      onChange={(e) => handleChange("accountHolder", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="Zogoal Enterprise"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Account Number</label>
                    <input
                      type="text"
                      value={form.accountNumber}
                      onChange={(e) => handleChange("accountNumber", e.target.value)}
                      className="w-full text-xs font-mono bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="50100234567890"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">IFSC Code</label>
                    <input
                      type="text"
                      value={form.ifscCode}
                      onChange={(e) => handleChange("ifscCode", e.target.value)}
                      className="w-full text-xs font-mono uppercase bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                      placeholder="HDFC0001234"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end">
                <button
                  onClick={handleSaveAllSettings}
                  className="px-5 py-2.5 bg-[#107C41] hover:bg-[#0B5C30] text-white font-bold text-xs rounded-md shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Save size={14} />
                  <span>Save Company Profile</span>
                </button>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              CATEGORY 2: APPLICATION PREFERENCES
          ───────────────────────────────────────────────────────────── */}
          {activeCategory === "preferences" && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-base font-bold text-slate-900">Application Preferences</h2>
                <p className="text-xs text-slate-500">Configure numbering schemes, regional formats, and operational rules.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Quotation Number Prefix</label>
                  <input
                    type="text"
                    value={form.quotationPrefix}
                    onChange={(e) => handleChange("quotationPrefix", e.target.value)}
                    className="w-full text-xs font-mono bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600"
                    placeholder="QTN-"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date Format</label>
                  <select
                    value={form.dateFormat}
                    onChange={(e) => handleChange("dateFormat", e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 20/08/2026)</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 08/20/2026)</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-08-20)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Time Zone</label>
                  <input
                    type="text"
                    value={form.timeZone}
                    onChange={(e) => handleChange("timeZone", e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-md">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800">Auto Numbering</h3>
                    <p className="text-[11px] text-slate-500">Automatically increment quotation serial numbers.</p>
                  </div>
                  <button
                    onClick={() => handleChange("autoNumbering", !form.autoNumbering)}
                    className={`w-10 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                      form.autoNumbering ? "bg-[#107C41]" : "bg-slate-300"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${form.autoNumbering ? "translate-x-4" : "translate-x-0"}`} />
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end">
                <button
                  onClick={handleSaveAllSettings}
                  className="px-5 py-2.5 bg-[#107C41] hover:bg-[#0B5C30] text-white font-bold text-xs rounded-md shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Save size={14} />
                  <span>Save Preferences</span>
                </button>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              CATEGORY 3: PDF SETTINGS
          ───────────────────────────────────────────────────────────── */}
          {activeCategory === "pdf" && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-base font-bold text-slate-900">PDF Document Settings</h2>
                <p className="text-xs text-slate-500">Page size, margins, visibility toggles, and printable header/footer layout.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Page Size</label>
                  <select
                    value={form.paperSize}
                    onChange={(e) => handleChange("paperSize", e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600"
                  >
                    <option value="A4">A4 (Standard 210 x 297 mm)</option>
                    <option value="Letter">US Letter (8.5 x 11 in)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Orientation</label>
                  <select
                    value={form.pageOrientation}
                    onChange={(e) => handleChange("pageOrientation", e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600"
                  >
                    <option value="Portrait">Portrait</option>
                    <option value="Landscape">Landscape</option>
                  </select>
                </div>

                {/* Toggles Grid */}
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-md">
                    <span className="text-xs font-bold text-slate-800">Show Company Logo</span>
                    <button
                      onClick={() => handleChange("showLogo", !form.showLogo)}
                      className={`w-10 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${form.showLogo ? "bg-[#107C41]" : "bg-slate-300"}`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white transition-transform ${form.showLogo ? "translate-x-4" : "translate-x-0"}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-md">
                    <span className="text-xs font-bold text-slate-800">Show Bank Details</span>
                    <button
                      onClick={() => handleChange("showBankDetails", !form.showBankDetails)}
                      className={`w-10 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${form.showBankDetails ? "bg-[#107C41]" : "bg-slate-300"}`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white transition-transform ${form.showBankDetails ? "translate-x-4" : "translate-x-0"}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-md">
                    <span className="text-xs font-bold text-slate-800">Show Terms &amp; Conditions</span>
                    <button
                      onClick={() => handleChange("showTerms", !form.showTerms)}
                      className={`w-10 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${form.showTerms ? "bg-[#107C41]" : "bg-slate-300"}`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white transition-transform ${form.showTerms ? "translate-x-4" : "translate-x-0"}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-md">
                    <span className="text-xs font-bold text-slate-800">Show Page Numbers</span>
                    <button
                      onClick={() => handleChange("showPageNumbers", !form.showPageNumbers)}
                      className={`w-10 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${form.showPageNumbers ? "bg-[#107C41]" : "bg-slate-300"}`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white transition-transform ${form.showPageNumbers ? "translate-x-4" : "translate-x-0"}`} />
                    </button>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Footer Note String</label>
                  <input
                    type="text"
                    value={form.footerText}
                    onChange={(e) => handleChange("footerText", e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end">
                <button
                  onClick={handleSaveAllSettings}
                  className="px-5 py-2.5 bg-[#107C41] hover:bg-[#0B5C30] text-white font-bold text-xs rounded-md shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Save size={14} />
                  <span>Save PDF Settings</span>
                </button>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              CATEGORY 4: QUOTATION TEMPLATES
          ───────────────────────────────────────────────────────────── */}
          {activeCategory === "templates" && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-base font-bold text-slate-900">Quotation Templates</h2>
                <p className="text-xs text-slate-500">Select default layout design for PDF proposals.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {TEMPLATE_COLLECTIONS.pdf.map((tpl) => {
                  const isSelected = form.selectedTemplate === tpl.id;
                  return (
                    <div
                      key={tpl.id}
                      onClick={() => handleChange("selectedTemplate", tpl.id)}
                      className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between h-28 relative ${
                        isSelected
                          ? "border-[#107C41] bg-emerald-50/50 ring-1 ring-[#107C41]"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${tpl.color}`} />
                          <h3 className="text-xs font-bold text-slate-900">{tpl.name}</h3>
                        </div>
                        {isSelected && <Check size={16} className="text-[#107C41] font-bold" />}
                      </div>

                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">{tpl.subtitle}</p>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mt-2 pt-1 border-t border-slate-100">
                        <span>{tpl.industry}</span>
                        {isSelected && <span className="font-bold text-[#107C41]">ACTIVE</span>}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end">
                <button
                  onClick={handleSaveAllSettings}
                  className="px-5 py-2.5 bg-[#107C41] hover:bg-[#0B5C30] text-white font-bold text-xs rounded-md shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Save size={14} />
                  <span>Save Selected Template</span>
                </button>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              CATEGORY 5: WATERMARK & TERMS
          ───────────────────────────────────────────────────────────── */}
          {activeCategory === "watermark" && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-base font-bold text-slate-900">Watermark &amp; Signature Terms</h2>
                <p className="text-xs text-slate-500">Document security watermark, standard terms, and authorized signature.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800">Enable PDF Watermark</h3>
                    <p className="text-[11px] text-slate-500">Overlay faint background text across PDF pages.</p>
                  </div>
                  <button
                    onClick={() => handleChange("showWatermark", !form.showWatermark)}
                    className={`w-10 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${form.showWatermark ? "bg-[#107C41]" : "bg-slate-300"}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${form.showWatermark ? "translate-x-4" : "translate-x-0"}`} />
                  </button>
                </div>

                {form.showWatermark && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Watermark Text</label>
                    <input
                      type="text"
                      value={form.companyWatermark}
                      onChange={(e) => handleChange("companyWatermark", e.target.value)}
                      className="w-full text-xs font-mono uppercase bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600"
                      placeholder="ZOGOAL ORIGINAL"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Standard Terms &amp; Conditions</label>
                  <textarea
                    rows={4}
                    value={form.termsConditions}
                    onChange={(e) => handleChange("termsConditions", e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Authorized Signatory Name</label>
                    <input
                      type="text"
                      value={form.signatoryName}
                      onChange={(e) => handleChange("signatoryName", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Designation</label>
                    <input
                      type="text"
                      value={form.designation}
                      onChange={(e) => handleChange("designation", e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                {/* Signature Image */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-12 bg-white border border-slate-300 rounded flex items-center justify-center p-1 overflow-hidden">
                      {form.signatureImage ? (
                        <img src={form.signatureImage} alt="Signature" className="max-h-full object-contain" />
                      ) : (
                        <span className="text-[10px] font-mono text-slate-400">No Image</span>
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">Digital Signature Image</h4>
                      <p className="text-[11px] text-slate-500">Transparent PNG recommended.</p>
                    </div>
                  </div>
                  <label className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer shadow-2xs">
                    Upload
                    <input type="file" accept="image/*" onChange={handleSignatureUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end">
                <button
                  onClick={handleSaveAllSettings}
                  className="px-5 py-2.5 bg-[#107C41] hover:bg-[#0B5C30] text-white font-bold text-xs rounded-md shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Save size={14} />
                  <span>Save Watermark &amp; Terms</span>
                </button>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              CATEGORY 6: CLOUD BACKUP
          ───────────────────────────────────────────────────────────── */}
          {activeCategory === "cloud" && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-base font-bold text-slate-900">Cloud Backup</h2>
                <p className="text-xs text-slate-500">Automated Google Drive synchronization and cloud workspace storage.</p>
              </div>

              <div className="border border-slate-200 rounded-lg p-5 bg-white space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${gdriveConnected ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"}`}>
                      <Cloud size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Google Drive Integration</h3>
                      <p className="text-xs text-slate-500">Automatically back up quotation data to Google Drive folder ({BRAND_CONFIG.driveFolderName}).</p>
                    </div>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded text-xs font-bold font-mono border ${
                    gdriveConnected ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}>
                    {gdriveConnected ? "CONNECTED" : "NOT CONNECTED"}
                  </span>
                </div>

                {gdriveConnected ? (
                  <div className="bg-slate-50 border border-slate-200 rounded-md p-3.5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="text-slate-500 font-medium">Connected Account: </span>
                        <span className="font-bold text-slate-800 font-mono">{gdriveEmail}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 font-medium">Last Sync: </span>
                        <span className="font-bold text-slate-800 font-mono">{lastBackupTime}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                      <button
                        onClick={handleManageDrive}
                        className="px-4 py-2 bg-[#173F35] hover:bg-[#112F28] text-white text-xs font-bold rounded-md shadow-2xs cursor-pointer transition-colors flex items-center gap-1.5"
                      >
                        <Cloud size={14} />
                        <span>Manage Google Drive</span>
                      </button>

                      <button
                        onClick={async () => {
                          const active = localDB.getLatestQuotation();
                          if (active) {
                            await googleDriveProvider.uploadSingleQuotation(active);
                            checkDriveStatus();
                            alert("Quotation synced to Google Drive!");
                          } else {
                            await googleDriveProvider.syncNow();
                            checkDriveStatus();
                            alert("Workspace synced to Google Drive!");
                          }
                        }}
                        className="px-3.5 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-xs font-bold rounded-md shadow-2xs cursor-pointer transition-colors"
                      >
                        Sync Now
                      </button>

                      <button
                        onClick={handleDisconnectDrive}
                        className="px-3.5 py-2 bg-white border border-slate-300 text-slate-700 hover:bg-red-50 hover:text-red-700 text-xs font-bold rounded-md transition-colors cursor-pointer"
                      >
                        Disconnect
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2">
                    <button
                      onClick={handleManageDrive}
                      disabled={isConnecting}
                      className="px-5 py-2.5 bg-[#173F35] hover:bg-[#112F28] text-white font-bold text-xs rounded-md shadow-xs flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Cloud size={15} />
                      <span>{isConnecting ? "Connecting to Google Drive..." : "Connect Google Drive"}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              CATEGORY 7: DATA MANAGEMENT
          ───────────────────────────────────────────────────────────── */}
          {activeCategory === "data" && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-base font-bold text-slate-900">Data Management</h2>
                <p className="text-xs text-slate-500">Export offline workspace backup, restore files, and manage cache.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-2">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <FileDown size={16} className="text-emerald-700" /> Export JSON Workspace Backup
                  </h3>
                  <p className="text-xs text-slate-500">Download entire workspace database including profile, terms, and quotations.</p>
                  <button
                    onClick={handleExportBackup}
                    className="mt-2 px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-md cursor-pointer transition-colors shadow-2xs"
                  >
                    Download JSON Backup
                  </button>
                </div>

                <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 space-y-2">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <FileUp size={16} className="text-blue-700" /> Import JSON Workspace Backup
                  </h3>
                  <p className="text-xs text-slate-500">Restore workspace configurations and quotation records from JSON file.</p>
                  <label className="mt-2 inline-flex px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-md cursor-pointer transition-colors shadow-2xs">
                    Choose Backup File
                    <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="p-4 border border-rose-200 bg-rose-50/50 rounded-lg flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-rose-900">Clear Preview Cache</h3>
                  <p className="text-[11px] text-rose-600">Purge temporary draft preview memory if UI appears stuck.</p>
                </div>
                <button
                  onClick={handleClearCache}
                  className="px-3.5 py-1.5 bg-white border border-rose-300 text-rose-700 hover:bg-rose-100 text-xs font-bold rounded-md cursor-pointer transition-colors"
                >
                  Clear Cache
                </button>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              CATEGORY 8: SECURITY & ACCESS
          ───────────────────────────────────────────────────────────── */}
          {activeCategory === "security" && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-3">
                <h2 className="text-base font-bold text-slate-900">Security &amp; Access</h2>
                <p className="text-xs text-slate-500">Local database encryption status, passcode protection, and access locks.</p>
              </div>

              <div className="space-y-4">
                <div className="p-4 border border-slate-200 rounded-lg bg-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <ShieldCheck size={24} className="text-emerald-700" />
                    <div>
                      <h3 className="text-xs font-bold text-slate-900">Local Storage Encryption</h3>
                      <p className="text-xs text-slate-500">Quotations and customer records are protected with device-level key encryption.</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px] uppercase font-mono">
                    ACTIVE
                  </span>
                </div>

                <div className="p-4 border border-slate-200 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold text-slate-900">App Launch Passcode</h3>
                      <p className="text-xs text-slate-500">Require 4-digit PIN when opening Zogoal QuoteGen Pro.</p>
                    </div>
                    <button
                      onClick={() => handleChange("passcodeEnabled", !form.passcodeEnabled)}
                      className={`w-10 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${form.passcodeEnabled ? "bg-[#107C41]" : "bg-slate-300"}`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white transition-transform ${form.passcodeEnabled ? "translate-x-4" : "translate-x-0"}`} />
                    </button>
                  </div>

                  {form.passcodeEnabled && (
                    <div className="pt-2 border-t border-slate-100">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Set 4-Digit Passcode PIN</label>
                      <input
                        type="password"
                        maxLength={4}
                        value={form.passcodePin}
                        onChange={(e) => handleChange("passcodePin", e.target.value)}
                        className="w-32 text-center text-sm font-mono tracking-widest bg-white border border-slate-300 rounded-md px-3 py-1.5 text-slate-900 focus:outline-none focus:border-emerald-600"
                        placeholder="••••"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end">
                <button
                  onClick={handleSaveAllSettings}
                  className="px-5 py-2.5 bg-[#107C41] hover:bg-[#0B5C30] text-white font-bold text-xs rounded-md shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Save size={14} />
                  <span>Save Security Settings</span>
                </button>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────────────────────
              CATEGORY 9: ABOUT ZOGOAL QUOTEGEN PRO
          ───────────────────────────────────────────────────────────── */}
          {activeCategory === "about" && (
            <AboutZogoalSection goToHelp={goToHelp} />
          )}
        </section>
      </div>
    </div>
  )}
</main>
</div>
);
}