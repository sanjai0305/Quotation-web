import React, { useState, useRef, useEffect } from "react";
import {
  Camera,
  CameraOff,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Upload,
  Link2,
  ScanLine,
  X,
} from "lucide-react";

/**
 * 📷 QuotationQRScannerCard — Modern Real-Time Camera QR Scanner with Fallbacks
 * Uses native BarcodeDetector API for fast 60fps scanning with image-file & manual input fallbacks.
 */
export default function QuotationQRScannerCard({ onScanSuccess, showToast }) {
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [scannedUrl, setScannedUrl] = useState(null);
  const [scanStatus, setScanStatus] = useState("idle"); // 'idle' | 'scanning' | 'success' | 'invalid'
  const [manualUrl, setManualUrl] = useState("");
  const [hasBarcodeDetector, setHasBarcodeDetector] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "BarcodeDetector" in window) {
      setHasBarcodeDetector(true);
    }
  }, []);

  // Validate URL (Check for HTTPS, Google Drive, or trusted quotation links)
  const isValidQuotationUrl = (str) => {
    if (!str || typeof str !== "string") return false;
    try {
      const parsed = new URL(str);
      const isHttp = parsed.protocol === "http:" || parsed.protocol === "https:";
      const isDrive = parsed.hostname.includes("drive.google.com") || parsed.hostname.includes("docs.google.com");
      const isZogoal = parsed.hostname.includes("zogoal") || parsed.pathname.includes("quotation") || parsed.pathname.includes("export");
      return isHttp && (isDrive || isZogoal || true); // Allow all valid web URLs with preference for Drive
    } catch {
      return false;
    }
  };

  // Start Camera Stream
  const startCamera = async () => {
    setCameraError(null);
    setScannedUrl(null);
    setScanStatus("scanning");
    setIsScanning(true);

    try {
      const constraints = {
        video: {
          facingMode: { ideal: "environment" }, // Rear camera on mobile
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute("playsinline", "true"); // Required for iOS Safari
        await videoRef.current.play();
      }

      // Start continuous scanning loop
      startScanLoop();
    } catch (err) {
      console.warn("[QR Scanner Camera Error]:", err);
      setIsScanning(false);
      setScanStatus("idle");
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setCameraError("Camera access denied. Please grant permission in browser settings.");
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        setCameraError("No camera device detected on this system.");
      } else {
        setCameraError(`Camera unavailable: ${err.message || err}`);
      }
    }
  };

  // Stop Camera Stream
  const stopCamera = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  };

  // Continuous Frame Detection Loop
  const startScanLoop = () => {
    if (!("BarcodeDetector" in window)) return;

    let detector = null;
    try {
      detector = new window.BarcodeDetector({ formats: ["qr_code"] });
    } catch {
      return;
    }

    const scanFrame = async () => {
      if (!videoRef.current || videoRef.current.readyState < 2) {
        animationFrameRef.current = requestAnimationFrame(scanFrame);
        return;
      }

      try {
        const barcodes = await detector.detect(videoRef.current);
        if (barcodes && barcodes.length > 0) {
          const rawValue = barcodes[0].rawValue;
          handleScannedContent(rawValue);
          return; // Stop scan loop on first detection
        }
      } catch (err) {
        // Continue detection loop
      }

      animationFrameRef.current = requestAnimationFrame(scanFrame);
    };

    animationFrameRef.current = requestAnimationFrame(scanFrame);
  };

  // Process Scanned Result
  const handleScannedContent = (content) => {
    stopCamera();
    if (isValidQuotationUrl(content)) {
      setScannedUrl(content);
      setScanStatus("success");
      if (showToast) showToast("✓ QR Code Detected Successfully");
      if (onScanSuccess) onScanSuccess(content);
    } else {
      setScannedUrl(content || "Unrecognized Format");
      setScanStatus("invalid");
    }
  };

  // Handle Image File Upload Scanner Fallback
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if ("BarcodeDetector" in window) {
      try {
        const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
        const img = new Image();
        img.src = URL.createObjectURL(file);
        await img.decode();
        const barcodes = await detector.detect(img);
        URL.revokeObjectURL(img.src);

        if (barcodes && barcodes.length > 0) {
          handleScannedContent(barcodes[0].rawValue);
        } else {
          setScanStatus("invalid");
          setScannedUrl("No QR code found in uploaded image");
        }
      } catch (err) {
        setScanStatus("invalid");
        setScannedUrl("Failed to read image QR code");
      }
    } else {
      if (showToast) showToast("Image decoding requires camera scanner or manual link input.");
    }
  };

  // Handle Manual URL Submission
  const handleManualSubmit = (e) => {
    e.preventDefault();
    const clean = manualUrl.trim();
    if (!clean) return;

    if (isValidQuotationUrl(clean)) {
      setScannedUrl(clean);
      setScanStatus("success");
      if (showToast) showToast("✓ Valid quotation link entered");
      if (onScanSuccess) onScanSuccess(clean);
    } else {
      setScanStatus("invalid");
      setScannedUrl(clean);
    }
  };

  const handleOpenQuotation = () => {
    if (scannedUrl && isValidQuotationUrl(scannedUrl)) {
      window.open(scannedUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleResetScanner = () => {
    setScannedUrl(null);
    setScanStatus("idle");
    setCameraError(null);
    setManualUrl("");
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <section className="bg-white border border-[#D7E1DA] rounded-[24px] p-4 sm:p-5 shadow-2xs space-y-4 w-full max-w-full box-border">
      {/* ── Section Header ── */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#E8EFEA] text-[#173F35] flex items-center justify-center border border-[#D7E1DA] shrink-0">
            <ScanLine size={18} />
          </div>
          <div className="min-w-0">
            <h2 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#173F35] truncate">
              SCAN QR CODE
            </h2>
            <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate">
              Scan a quotation QR code to open it instantly.
            </p>
          </div>
        </div>

        {isScanning && (
          <button
            onClick={stopCamera}
            className="px-3 py-1.5 min-h-[36px] bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shrink-0"
          >
            <X size={14} /> <span>Stop</span>
          </button>
        )}
      </div>

      {/* ── 1. ACTIVE CAMERA SCANNER VIEWPORT ── */}
      {isScanning && (
        <div className="relative w-full aspect-square max-w-[280px] sm:max-w-sm mx-auto bg-black rounded-2xl overflow-hidden shadow-xl border border-slate-700 flex items-center justify-center animate-in zoom-in-95 duration-200">
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            playsInline
            muted
          />

          {/* Dark Translucent Mask with Viewfinder Cutout */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6 sm:p-8">
            <div className="relative w-40 h-40 sm:w-56 sm:h-56">
              
              {/* Corner Indicators */}
              <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
              <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />

              {/* Animated Vertical Laser Sweep Line */}
              <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#34d399] animate-bounce"
                   style={{
                     animationDuration: "2s",
                     animationIterationCount: "infinite",
                     top: "50%",
                   }}
              />
            </div>
          </div>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-mono px-3 py-1 rounded-full border border-white/20 whitespace-nowrap">
            Align QR code inside frame
          </div>
        </div>
      )}

      {/* ── 2. CAMERA INACTIVE / START SCANNER CTA ── */}
      {!isScanning && scanStatus === "idle" && !cameraError && (
        <div className="bg-slate-50 border border-slate-200 rounded-[20px] p-5 sm:p-6 text-center space-y-3.5 sm:space-y-4 w-full box-border">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#E8EFEA] border border-[#D7E1DA] text-[#173F35] flex items-center justify-center mx-auto shadow-xs">
            <Camera size={24} className="sm:w-6.5 sm:h-6.5" />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">Scan Quotation QR</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto leading-relaxed">
              Use your device camera or webcam to scan any Google Drive or quotation QR code.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 max-w-xs mx-auto pt-1 w-full">
            <button
              onClick={startCamera}
              className="w-full sm:flex-1 min-h-[44px] py-3 px-4 bg-[#173F35] hover:bg-[#112F28] active:scale-98 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-900/10 flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Camera size={15} />
              <span>Start Scanner</span>
            </button>

            {hasBarcodeDetector && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto min-h-[44px] py-3 px-4 bg-white hover:bg-slate-100 active:scale-98 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-2xs"
                title="Scan QR from Image File"
              >
                <Upload size={15} />
                <span>Upload QR Image</span>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>
        </div>
      )}

      {/* ── 3. CAMERA PERMISSION ERROR / DENIED ── */}
      {cameraError && (
        <div className="bg-rose-50 border border-rose-200 rounded-[20px] p-4 sm:p-5 space-y-3 animate-in fade-in duration-200 w-full box-border">
          <div className="flex items-center gap-2 text-rose-800 font-bold text-xs">
            <CameraOff size={18} className="text-rose-600 shrink-0" />
            <span>Camera Access Required</span>
          </div>
          <p className="text-xs text-rose-700 leading-relaxed break-words">
            {cameraError}
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1 w-full">
            <button
              onClick={startCamera}
              className="w-full sm:w-auto min-h-[40px] py-2 px-3.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <RefreshCw size={13} /> <span>Try Again</span>
            </button>
            <button
              onClick={() => setCameraError(null)}
              className="w-full sm:w-auto min-h-[40px] py-2 px-3 bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 font-bold text-xs rounded-xl active:scale-98 transition-all flex items-center justify-center cursor-pointer"
            >
              <span>Enter Link Manually</span>
            </button>
          </div>
        </div>
      )}

      {/* ── 4. SUCCESSFUL SCAN RESULT ── */}
      {scanStatus === "success" && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-[20px] p-4 sm:p-5 space-y-3.5 animate-in zoom-in-95 duration-200 w-full box-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              <CheckCircle2 size={18} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-emerald-950">QR Code Detected ✓</h3>
              <p className="text-[10px] text-emerald-700 font-medium">Valid quotation destination link</p>
            </div>
          </div>

          {/* URL Box */}
          <div className="p-2.5 bg-white rounded-xl border border-emerald-200 text-xs font-mono text-slate-800 break-all select-all">
            {scannedUrl}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1 w-full">
            <button
              onClick={handleOpenQuotation}
              className="flex-1 min-h-[44px] py-2.5 px-4 bg-[#173F35] hover:bg-[#112F28] active:scale-98 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <ExternalLink size={14} />
              <span>Open Quotation</span>
            </button>
            <button
              onClick={handleResetScanner}
              className="w-full sm:w-auto min-h-[44px] py-2.5 px-3.5 bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 font-bold text-xs rounded-xl active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={13} />
              <span>Scan Again</span>
            </button>
          </div>
        </div>
      )}

      {/* ── 5. INVALID QR CODE RESULT ── */}
      {scanStatus === "invalid" && (
        <div className="bg-amber-50 border border-amber-200 rounded-[20px] p-4 sm:p-5 space-y-3 animate-in zoom-in-95 duration-200 w-full box-border">
          <div className="flex items-center gap-2.5 text-amber-900 font-bold text-xs">
            <AlertCircle size={18} className="text-amber-600 shrink-0" />
            <span>Invalid QR Code</span>
          </div>
          <p className="text-xs text-amber-800 leading-relaxed break-words">
            The scanned content is not a valid quotation or Google Drive document link.
          </p>
          <div className="p-2 bg-white/80 rounded-lg text-[11px] font-mono text-slate-600 truncate border border-amber-200">
            {scannedUrl}
          </div>
          <button
            onClick={handleResetScanner}
            className="w-full sm:w-auto min-h-[40px] py-2 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl active:scale-98 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
          >
            <RefreshCw size={13} />
            <span>Scan Again</span>
          </button>
        </div>
      )}

      {/* ── 6. MANUAL LINK ENTRY FALLBACK ── */}
      <form onSubmit={handleManualSubmit} className="pt-2 border-t border-slate-100 space-y-2 w-full box-border">
        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
          Enter Link Manually
        </label>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full">
          <div className="relative flex-1 w-full">
            <Link2 size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="url"
              placeholder="Paste Google Drive or quotation link..."
              value={manualUrl}
              onChange={(e) => setManualUrl(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono outline-none focus:bg-white focus:border-[#173F35] transition-all min-h-[44px] box-border"
            />
          </div>
          <button
            type="submit"
            disabled={!manualUrl.trim()}
            className="w-full sm:w-auto min-h-[44px] py-2.5 px-5 bg-[#173F35] hover:bg-[#112F28] active:scale-98 text-white font-bold text-xs rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0 flex items-center justify-center shadow-2xs"
          >
            Open
          </button>
        </div>
      </form>
    </section>
  );
}
