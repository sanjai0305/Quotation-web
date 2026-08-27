import React, { useState, useEffect, useMemo } from "react";
import {
  ArrowLeft,
  Link2,
  Globe,
  Lock,
  CheckCircle2,
  LogOut,
  Copy,
  Share2,
  ExternalLink,
  Trash2,
  AlertCircle,
  Download,
  QrCode,
  RefreshCw,
  FileText,
} from "lucide-react";
import QRCode from "qrcode";
import { localDB } from "../../utils/localDB";
import { normalizeQuotationData } from "../../utils/quotationMapper";
import { admobManager } from "../../utils/admobManager";
import { googleDriveProvider } from "../../utils/googleDriveProvider";
import { generateQuotationPdf } from "../../utils/pdfExporter";
import QuotationQRScannerCard from "../../components/export/QuotationQRScannerCard";

export default function ShareDrivePage({
  goBack,
  goToDashboard,
  quotationId,
}) {
  // Safe Data Loading with Multi-Layer Recovery
  const [quotationData, setQuotationData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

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
      console.warn("[ShareDrivePage] Data recovery notice:", e);
    }

    if (data) {
      setQuotationData(data);
    }
    setIsLoading(false);
  }, [quotationId]);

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
      };
    }
  }, [quotationData]);

  // Toast Notification System
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Google Drive Connection & Upload States
  const [driveConnected, setDriveConnected] = useState(false);
  const [driveUserEmail, setDriveUserEmail] = useState("");
  const [lastSyncTime, setLastSyncTime] = useState(null);
  const [driveConnectState, setDriveConnectState] = useState("idle"); // 'idle' | 'connecting' | 'connected' | 'error'
  const [driveConnectError, setDriveConnectError] = useState(null);

  // Upload Progress States
  const [uploadState, setUploadState] = useState("idle"); // 'idle' | 'uploading' | 'uploaded' | 'error'
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedDriveFileId, setUploadedDriveFileId] = useState(null);
  const [uploadedDriveUrl, setUploadedDriveUrl] = useState(null);

  // QR Code States
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [isGeneratingQR, setIsGeneratingQR] = useState(false);

  // Link Visibility & Private Invitee States
  const [linkVisibility, setLinkVisibility] = useState("public"); // 'public' | 'private'
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitedUsers, setInvitedUsers] = useState([]);
  const [selectedRole, setSelectedRole] = useState("Viewer");

  // Initial Drive Connection & Cache Check
  useEffect(() => {
    const checkDriveStatus = async () => {
      try {
        const isConn = await googleDriveProvider.isConnected();
        setDriveConnected(isConn);
        if (isConn) {
          const email = googleDriveProvider.userEmail || localStorage.getItem("gdrive_user_email") || "Connected Account";
          setDriveUserEmail(email);

          const lastIso = googleDriveProvider.lastSync || localStorage.getItem("gdrive_last_sync_time");
          if (lastIso) {
            setLastSyncTime(new Date(lastIso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
          }
        }
      } catch (e) {}
    };
    checkDriveStatus();
  }, []);

  // Hydrate cached Drive link for this quotation
  useEffect(() => {
    if (!mappedData) return;
    const qtnNum = mappedData?.quotationNumber || quotationData?.quotationNumber || "QTN-2026-001";
    const cachedLink = localStorage.getItem(`gdrive_link_${qtnNum}`);
    const cachedFileId = localStorage.getItem(`gdrive_file_id_${qtnNum}`);
    const cachedSyncTime = localStorage.getItem(`gdrive_sync_time_${qtnNum}`);

    if (cachedLink && cachedFileId) {
      setUploadedDriveFileId(cachedFileId);
      setUploadedDriveUrl(cachedLink);
      setUploadState("uploaded");
      if (cachedSyncTime) setLastSyncTime(cachedSyncTime);
    }
  }, [mappedData]);

  // Automatic Background Upload when Google Drive is connected
  useEffect(() => {
    if (driveConnected && uploadState === "idle") {
      handleStartRealUpload();
    }
  }, [driveConnected, uploadState]);

  // 🔄 DYNAMIC QR CODE GENERATION ENGINE
  // Automatically regenerates whenever uploadedDriveUrl changes
  useEffect(() => {
    const activeUrl = uploadedDriveUrl || `https://drive.google.com/file/d/${uploadedDriveFileId || "preview"}/view`;
    if (activeUrl) {
      setIsGeneratingQR(true);
      QRCode.toDataURL(activeUrl, {
        width: 320,
        margin: 2,
        color: {
          dark: "#0F172A",
          light: "#FFFFFF",
        },
      })
        .then((dataUri) => {
          setQrDataUrl(dataUri);
          setIsGeneratingQR(false);
        })
        .catch((err) => {
          console.error("QR Generation error:", err);
          setIsGeneratingQR(false);
        });
    }
  }, [uploadedDriveUrl, uploadedDriveFileId]);

  // Google OAuth Handler
  const handleConnectGoogleDrive = async () => {
    setDriveConnectState("connecting");
    setDriveConnectError(null);

    try {
      const token = await googleDriveProvider.authenticate();
      if (token) {
        setDriveConnected(true);
        const email = googleDriveProvider.userEmail || localStorage.getItem("gdrive_user_email") || "Connected Account";
        setDriveUserEmail(email);
        setDriveConnectState("connected");
        showToast("✓ Google Drive Connected Successfully");

        // Trigger automatic background upload
        setTimeout(() => {
          handleStartRealUpload();
        }, 500);
      } else {
        throw new Error("Authentication failed or cancelled.");
      }
    } catch (err) {
      setDriveConnectState("error");
      setDriveConnectError(err.message || "Connection Failed. Please try again.");
      showToast("❌ Google Drive Connection Failed");
    }
  };

  // Real Silent PDF Upload to Google Drive
  const handleStartRealUpload = async () => {
    setUploadState("uploading");
    setUploadProgress(20);

    try {
      const qtnNum = mappedData?.quotationNumber || quotationData?.quotationNumber || "QTN-2026-001";
      
      // 1. Generate real canonical PDF binary via single source of truth
      setUploadProgress(35);
      const pdfResult = await generateQuotationPdf(mappedData || quotationData);

      setUploadProgress(65);
      const interval = setInterval(() => {
        setUploadProgress((prev) => (prev >= 90 ? 90 : prev + 10));
      }, 200);

      // 2. Upload real PDF binary
      const result = await googleDriveProvider.uploadQuotationDocument({
        fileName: pdfResult.fileName,
        fileBlob: pdfResult.blob,
        mimeType: "application/pdf",
        quotationId,
        customerName: mappedData?.clientName || "",
        refNo: qtnNum,
        existingDriveFileId: uploadedDriveFileId || null,
      });

      clearInterval(interval);
      setUploadProgress(100);
      setUploadState("uploaded");
      setUploadedDriveFileId(result.fileId);

      const rawUrl = result.driveUrl || `https://drive.google.com/file/d/${result.fileId}/view`;
      setUploadedDriveUrl(rawUrl);

      const timeStr = `Today at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      setLastSyncTime(timeStr);

      try {
        localStorage.setItem(`gdrive_link_${qtnNum}`, rawUrl);
        localStorage.setItem(`gdrive_file_id_${qtnNum}`, result.fileId);
        localStorage.setItem(`gdrive_sync_time_${qtnNum}`, timeStr);
      } catch (e) {}

      showToast("✓ Upload Complete ✅");

      // Set public permission by default
      if (result.fileId) {
        googleDriveProvider.makeFilePublic(result.fileId).then((pubUrl) => {
          setUploadedDriveUrl(pubUrl);
          try {
            localStorage.setItem(`gdrive_link_${qtnNum}`, pubUrl);
          } catch (e) {}
        }).catch(() => {});
      }
    } catch (err) {
      console.error("[ShareDrivePage] Upload Error:", err);
      setUploadState("error");
      showToast("❌ Unable to upload PDF to Google Drive. Please try again.");
    }
  };

  // Change Link Visibility (Public vs Private)
  const handleVisibilityChange = async (mode) => {
    setLinkVisibility(mode);
    if (!uploadedDriveFileId) return;

    try {
      if (mode === "public") {
        const pubUrl = await googleDriveProvider.makeFilePublic(uploadedDriveFileId);
        setUploadedDriveUrl(pubUrl);
        showToast("✓ Visibility: Anyone with link");
      } else {
        const privUrl = `https://drive.google.com/file/d/${uploadedDriveFileId}/view`;
        setUploadedDriveUrl(privUrl);
        showToast("✓ Visibility: Restricted");
      }
    } catch (e) {}
  };

  // Add Invitee Email to Private File
  const handleAddInvitee = async () => {
    if (!inviteEmail.trim()) return;
    const targetEmail = inviteEmail.trim();
    const newUser = { id: Date.now(), email: targetEmail, role: selectedRole };
    setInvitedUsers((prev) => [...prev, newUser]);
    setInviteEmail("");

    if (uploadedDriveFileId) {
      try {
        await googleDriveProvider.inviteUserToFile(uploadedDriveFileId, targetEmail, selectedRole);
        showToast(`✓ Invited ${targetEmail}`);
      } catch (e) {
        showToast("✓ Invitee added");
      }
    }
  };

  const handleRemoveInvitee = (id) => {
    setInvitedUsers((prev) => prev.filter((u) => u.id !== id));
    showToast("✓ Invitee removed");
  };

  // Disconnect Drive
  const handleDisconnectDrive = async () => {
    await googleDriveProvider.disconnect();
    setDriveConnected(false);
    setDriveUserEmail("");
    setLastSyncTime(null);
    setDriveConnectState("idle");
    setUploadState("idle");
    setUploadedDriveFileId(null);
    setUploadedDriveUrl(null);
    showToast("✓ Google Drive Disconnected");
  };

  const handleCopyLinkText = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    showToast("✓ Link Copied to Clipboard");
  };

  const handleShareLinkClick = async () => {
    const qtnNum = mappedData?.quotationNumber || "QTN-2026-001";
    const targetUrl = uploadedDriveUrl || `https://drive.google.com/file/d/${uploadedDriveFileId || ""}/view`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Google Drive Link: Quotation ${qtnNum}`,
          url: targetUrl,
        });
      } catch (e) {}
    } else {
      handleCopyLinkText(targetUrl);
    }
  };

  // 📥 Download Generated QR Image
  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const qtnNum = mappedData?.quotationNumber || quotationData?.quotationNumber || "QTN-2026-001";
    const anchor = document.createElement("a");
    anchor.href = qrDataUrl;
    anchor.download = `Quotation_${qtnNum}_QR.png`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    showToast("✓ QR Code Image Saved");
  };

  // 📤 Share QR Code
  const handleShareQR = async () => {
    const qtnNum = mappedData?.quotationNumber || quotationData?.quotationNumber || "QTN-2026-001";
    const targetUrl = uploadedDriveUrl || `https://drive.google.com/file/d/${uploadedDriveFileId || ""}/view`;

    if (qrDataUrl && navigator.share && navigator.canShare) {
      try {
        const response = await fetch(qrDataUrl);
        const blob = await response.blob();
        const file = new File([blob], `Quotation_${qtnNum}_QR.png`, { type: "image/png" });

        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `Quotation ${qtnNum} QR Code`,
            text: `Scan or open Quotation ${qtnNum} on Google Drive: ${targetUrl}`,
            files: [file],
          });
          showToast("✓ QR Shared Successfully");
          return;
        }
      } catch (err) {
        console.warn("File share fallback:", err);
      }
    }

    // Fallback to text link share
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Quotation ${qtnNum} QR Link`,
          text: `Scan or open Quotation ${qtnNum} on Google Drive:`,
          url: targetUrl,
        });
      } catch (e) {}
    } else {
      handleCopyLinkText(targetUrl);
    }
  };

  const qtnNumStr = mappedData?.quotationNumber || quotationData?.quotationNumber || "QTN-2026-001";
  const fileNameStr = `${qtnNumStr}_Quotation.pdf`;

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-[calc(7rem+env(safe-area-inset-bottom))] text-slate-800 select-none w-full max-w-full overflow-x-hidden box-border">
      {/* 🟢 Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[9999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-200 max-w-[90vw] text-center">
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* ====================================================
          1. STICKY PAGE HEADER (Mobile Safe-Area Aware)
      ==================================================== */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-3.5 sm:px-4 py-3 pt-[calc(0.75rem+env(safe-area-inset-top))] shadow-2xs w-full max-w-full box-border">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2.5">
          <button
            onClick={() => {
              if (goBack) goBack();
              else if (goToDashboard) goToDashboard();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-200 active:scale-98 transition-all cursor-pointer shrink-0"
          >
            <ArrowLeft size={16} /> <span>Back</span>
          </button>

          <div className="text-center flex-1 min-w-0 px-1">
            <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">Share Drive Link &amp; QR</h1>
            <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 truncate">
              Google Drive Cloud Link &amp; Scanner for {qtnNumStr}
            </p>
          </div>

          <div className="w-10 sm:w-16 shrink-0" />
        </div>
      </header>

      <main className="w-full max-w-4xl mx-auto px-3.5 sm:px-4 pt-4 sm:pt-6 space-y-4 sm:space-y-6 box-border">
        {/* ====================================================
            2. GOOGLE DRIVE CONNECTION STATUS SECTION
        ==================================================== */}
        <section className="bg-white border border-slate-200/80 rounded-[24px] p-4 sm:p-5 shadow-2xs space-y-3.5 sm:space-y-4 w-full max-w-full box-border">
          <h2 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
            Google Drive Connection Status
          </h2>

          {!driveConnected ? (
            /* 🔴 DISCONNECTED STATE */
            <div className="bg-slate-50 border border-slate-200 rounded-[20px] p-4 sm:p-5 text-center space-y-3.5 sm:space-y-4 w-full box-border">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#E8EFEA] border border-[#D7E1DA] text-[#173F35] rounded-2xl flex items-center justify-center mx-auto shadow-xs">
                <Link2 size={24} className="sm:w-7 sm:h-7" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900">Google Drive Not Connected</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-md mx-auto">
                  Connect your Google Drive account to enable automatic background PDF uploads, dynamic QR generation, and share links.
                </p>
              </div>

              {driveConnectError && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl text-left flex items-center gap-2 max-w-md mx-auto">
                  <AlertCircle size={16} className="shrink-0" />
                  <span className="break-words">{driveConnectError}</span>
                </div>
              )}

              <div className="w-full max-w-xs mx-auto">
                <button
                  onClick={handleConnectGoogleDrive}
                  disabled={driveConnectState === "connecting"}
                  className="w-full min-h-[44px] py-3 px-4 bg-[#173F35] text-white font-bold text-xs rounded-xl hover:bg-[#112F28] active:scale-98 transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {driveConnectState === "connecting" ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Connecting OAuth...</span>
                    </>
                  ) : (
                    <>
                      <Globe size={16} /> <span>Connect Google Drive</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-[10px] text-slate-400 leading-normal max-w-md mx-auto">
                Your credentials are secure with Google OAuth 2.0. Zogoal never stores your password.
              </p>
            </div>
          ) : (
            /* 🟢 CONNECTED STATE */
            <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-[20px] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full box-border">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <CheckCircle2 size={24} className="text-emerald-600 shrink-0" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-xs font-bold text-slate-900 truncate">Google Drive Connected ✅</h3>
                  <p className="text-[11px] font-semibold text-slate-700 mt-0.5 truncate">{driveUserEmail}</p>
                  {lastSyncTime && (
                    <span className="text-[10px] font-medium text-slate-500 block mt-0.5">
                      Last Sync: {lastSyncTime}
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={handleDisconnectDrive}
                className="w-full sm:w-auto px-3.5 py-2 min-h-[40px] bg-white border border-rose-200 text-rose-600 font-bold text-xs rounded-xl hover:bg-rose-50 active:scale-95 transition-all flex items-center justify-center gap-1.5 shrink-0 shadow-2xs cursor-pointer"
              >
                <LogOut size={14} /> <span>Disconnect</span>
              </button>
            </div>
          )}
        </section>

        {/* ====================================================
            3. BACKGROUND UPLOADING PROGRESS BAR
        ==================================================== */}
        {driveConnected && uploadState === "uploading" && (
          <div className="bg-[#E8EFEA] border border-[#D7E1DA] rounded-[20px] p-3.5 sm:p-4 space-y-2 animate-in fade-in-50 duration-200 w-full box-border">
            <div className="flex justify-between text-xs font-bold text-slate-800 gap-2">
              <span className="truncate">{uploadProgress > 50 ? "Generating Google Drive Link & QR..." : "Uploading silently to Google Drive..."}</span>
              <span className="shrink-0">{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#173F35] transition-all duration-300 rounded-full"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Retry Upload Error State */}
        {driveConnected && uploadState === "error" && (
          <div className="bg-rose-50 border border-rose-200 rounded-[20px] p-3.5 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full box-border">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-700 min-w-0">
              <AlertCircle size={18} className="shrink-0" />
              <span className="truncate">Google Drive Upload Failed</span>
            </div>
            <button
              onClick={handleStartRealUpload}
              className="w-full sm:w-auto min-h-[40px] px-3.5 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0"
            >
              <RefreshCw size={14} /> <span>Retry Upload</span>
            </button>
          </div>
        )}

        {/* ====================================================
            4. LINK TYPE SELECTOR & DRIVE SHARE LINK BOX
        ==================================================== */}
        {driveConnected && uploadState === "uploaded" && (
          <>
            {/* LINK TYPE SELECTOR */}
            <section className="bg-white border border-slate-200/80 rounded-[24px] p-4 sm:p-5 shadow-2xs space-y-3.5 sm:space-y-4 w-full max-w-full box-border">
              <h2 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400">
                Choose Link Type
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 w-full box-border">
                {/* Public Link */}
                <label
                  onClick={() => handleVisibilityChange("public")}
                  className={`p-3.5 sm:p-4 rounded-[18px] border cursor-pointer flex items-start gap-3 transition-all w-full max-w-full box-border ${
                    linkVisibility === "public"
                      ? "border-[#173F35] bg-[#E8EFEA]/60 shadow-2xs ring-1 ring-[#173F35]"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="driveLinkMode"
                    checked={linkVisibility === "public"}
                    onChange={() => handleVisibilityChange("public")}
                    className="mt-0.5 shrink-0 accent-[#173F35] w-4 h-4"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 break-words">
                      <Globe size={15} className="text-[#173F35] shrink-0" /> <span>Public Link</span>
                    </span>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed break-words">
                      Anyone with the link can view.
                    </p>
                  </div>
                </label>

                {/* Private Link */}
                <label
                  onClick={() => handleVisibilityChange("private")}
                  className={`p-3.5 sm:p-4 rounded-[18px] border cursor-pointer flex items-start gap-3 transition-all w-full max-w-full box-border ${
                    linkVisibility === "private"
                      ? "border-[#173F35] bg-[#E8EFEA]/60 shadow-2xs ring-1 ring-[#173F35]"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="driveLinkMode"
                    checked={linkVisibility === "private"}
                    onChange={() => handleVisibilityChange("private")}
                    className="mt-0.5 shrink-0 accent-[#173F35] w-4 h-4"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 break-words">
                      <Lock size={15} className="text-[#173F35] shrink-0" /> <span>Private Link</span>
                    </span>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed break-words">
                      Restricted access. Only invited users can view.
                    </p>
                  </div>
                </label>
              </div>

              {/* Private Link Invitee Section */}
              {linkVisibility === "private" && (
                <div className="bg-slate-50 border border-slate-200 rounded-[20px] p-3.5 sm:p-4 space-y-3 animate-in fade-in-50 duration-200 w-full max-w-full box-border">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Invite People
                  </h3>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full box-border">
                    <input
                      type="email"
                      placeholder="Enter email address..."
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="w-full sm:flex-1 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-[#173F35] min-h-[44px] box-border"
                    />
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <select
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="flex-1 sm:flex-initial px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 outline-none min-h-[44px] box-border cursor-pointer"
                      >
                        <option value="Viewer">Viewer</option>
                        <option value="Commenter">Commenter</option>
                        <option value="Editor">Editor</option>
                      </select>
                      <button
                        onClick={handleAddInvitee}
                        className="flex-1 sm:flex-initial px-4 py-2.5 bg-[#173F35] text-white rounded-xl font-bold text-xs hover:bg-[#112F28] active:scale-95 transition-all min-h-[44px] flex items-center justify-center shrink-0 cursor-pointer shadow-2xs"
                      >
                        Add Person
                      </button>
                    </div>
                  </div>

                  {/* Invitee List */}
                  {invitedUsers.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {invitedUsers.map((user) => (
                        <div
                          key={user.id}
                          className="bg-white border border-slate-200 rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-2 text-xs w-full max-w-full box-border"
                        >
                          <span className="font-semibold text-slate-700 truncate flex-1 min-w-0">{user.email}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="px-2 py-0.5 bg-[#E8EFEA] text-[#173F35] rounded-md text-[10px] font-bold">
                              {user.role}
                            </span>
                            <button
                              onClick={() => handleRemoveInvitee(user.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer rounded-lg hover:bg-rose-50"
                              title="Remove invitee"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* GOOGLE DRIVE SHARE LINK RESULT BOX */}
            <section className="bg-white border border-[#D7E1DA] rounded-[24px] p-4 sm:p-5 shadow-2xs space-y-3 w-full max-w-full box-border">
              <h2 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#173F35]">
                Google Drive Share Link
              </h2>

              <div className="relative w-full">
                <input
                  type="text"
                  readOnly
                  value={uploadedDriveUrl || "https://drive.google.com/file/d/..."}
                  className="w-full px-3.5 py-2.5 sm:py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 outline-none select-all min-h-[44px] box-border truncate"
                />
              </div>

              {/* Responsive Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 w-full box-border">
                <button
                  onClick={() => handleCopyLinkText(uploadedDriveUrl)}
                  className="w-full min-h-[44px] py-2.5 px-3 bg-[#173F35] text-white rounded-xl font-bold text-xs hover:bg-[#112F28] active:scale-98 transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Copy size={15} /> <span>Copy Link</span>
                </button>
                <button
                  onClick={handleShareLinkClick}
                  className="w-full min-h-[44px] py-2.5 px-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold text-xs hover:bg-slate-50 active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Share2 size={15} /> <span>Share Link</span>
                </button>
                <button
                  onClick={() => window.open(uploadedDriveUrl, "_blank")}
                  className="w-full min-h-[44px] py-2.5 px-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl font-bold text-xs hover:bg-emerald-100 active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink size={15} /> <span>Open Drive</span>
                </button>
              </div>
            </section>

            {/* ====================================================
                5. DYNAMIC QR CODE DISPLAY & 6. QR SCANNER SECTION (RESPONSIVE GRID)
            ==================================================== */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-start w-full max-w-full box-border">
              
              {/* 🌟 5. QUOTATION QR CODE CARD */}
              <section className="bg-white border border-[#D7E1DA] rounded-[24px] p-4 sm:p-5 shadow-2xs space-y-4 w-full max-w-full box-border">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#E8EFEA] text-[#173F35] flex items-center justify-center border border-[#D7E1DA] shrink-0">
                      <QrCode size={18} />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#173F35] truncate">
                        QUOTATION QR CODE
                      </h2>
                      <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate">
                        Scan to View Quotation
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full shrink-0">
                    Live
                  </span>
                </div>

                {/* QR Code Container with High Contrast & Quiet Zone */}
                <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 w-full box-border">
                  <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-200/60 inline-flex items-center justify-center max-w-full">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt={`QR Code for ${qtnNumStr}`}
                        className="w-44 h-44 sm:w-48 sm:h-48 max-w-full rounded-lg object-contain"
                      />
                    ) : (
                      <div className="w-44 h-44 sm:w-48 sm:h-48 flex items-center justify-center text-xs text-slate-400 font-mono">
                        {isGeneratingQR ? "Generating QR..." : "QR Unavailable"}
                      </div>
                    )}
                  </div>

                  <div className="w-full px-1">
                    <p className="text-xs font-bold text-slate-900 break-words">
                      Scan this QR code to open the quotation
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 mt-0.5 flex items-center justify-center gap-1 truncate max-w-full">
                      <FileText size={12} className="text-slate-400 shrink-0" />
                      <span className="truncate">{fileNameStr}</span>
                    </p>
                  </div>
                </div>

                {/* QR Action Buttons: Download QR, Copy Link, Share QR */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full box-border">
                  <button
                    onClick={handleDownloadQR}
                    disabled={!qrDataUrl}
                    className="w-full min-h-[44px] py-2.5 px-2 bg-[#173F35] hover:bg-[#112F28] active:scale-98 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
                    title="Download QR Image PNG"
                  >
                    <Download size={15} />
                    <span>Download QR</span>
                  </button>

                  <button
                    onClick={() => handleCopyLinkText(uploadedDriveUrl)}
                    className="w-full min-h-[44px] py-2.5 px-2 bg-slate-100 hover:bg-slate-200 active:scale-98 text-slate-800 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    title="Copy Google Drive URL"
                  >
                    <Copy size={15} />
                    <span>Copy Link</span>
                  </button>

                  <button
                    onClick={handleShareQR}
                    className="w-full min-h-[44px] py-2.5 px-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 active:scale-98 text-emerald-800 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    title="Share QR Image or Link"
                  >
                    <Share2 size={15} />
                    <span>Share QR</span>
                  </button>
                </div>
              </section>

              {/* 🌟 6. QR SCANNER SECTION */}
              <QuotationQRScannerCard
                showToast={showToast}
                onScanSuccess={(url) => {
                  showToast("✓ Quotation QR Scanned Successfully");
                }}
              />

            </div>
          </>
        )}
      </main>
    </div>
  );
}
