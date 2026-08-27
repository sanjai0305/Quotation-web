import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { LocalNotifications } from "@capacitor/local-notifications";
import { normalizeQuotationData } from "./quotationMapper";

/**
 * 📱 QuotationShareService — Direct Quotation Sharing, Download, WhatsApp, Email & Native Engine
 * Generates dynamic quotation messages, native downloads with Android notifications, and direct file sharing.
 */

/** Build dynamic formatted quotation text message */
export function buildQuotationShareMessage(quotationData, customLink = "") {
  const data = normalizeQuotationData(quotationData) || quotationData || {};
  const qtnNo = data.referenceNo || data.quotationNo || "Quotation";
  const clientName = data.clientName && data.clientName !== "-" ? data.clientName : "Customer";
  const projectName = data.projectName && data.projectName !== "-" ? data.projectName : "";
  const total = Number(data.grandTotal || data.grandTotalNum || data.totalAmount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const lines = [
    `Hello,`,
    ``,
    `Please find the quotation attached.`,
    ``,
    `Quotation No: ${qtnNo}`,
    `Customer: ${clientName}`,
  ];

  if (projectName) {
    lines.push(`Project: ${projectName}`);
  }

  lines.push(`Total: ₹${total}`);

  if (customLink) {
    lines.push(``);
    lines.push(`View Online: ${customLink}`);
  }

  lines.push(``);
  lines.push(`Thank you.`);

  return lines.join("\n");
}

/** Convert a Blob to Base64 data string (without prefix) */
async function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = reader.result;
      if (typeof res === "string") {
        const commaIdx = res.indexOf(",");
        resolve(commaIdx !== -1 ? res.substring(commaIdx + 1) : res);
      } else {
        resolve("");
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * 📥 Native & Web Download Engine
 * Downloads the quotation PDF. On Android/Capacitor native, saves to Documents and triggers a native system notification.
 */
export async function downloadQuotationPDF({
  pdf = null,
  pdfBlob = null,
  filename = "Quotation.pdf",
}) {
  let activeBlob = pdfBlob;
  if (!activeBlob && pdf && typeof pdf.output === "function") {
    try {
      activeBlob = pdf.output("blob");
    } catch (e) {
      console.warn("[DownloadService] Could not extract blob from pdf object:", e);
    }
  }

  const isNative = Capacitor.isNativePlatform();

  // 1. Capacitor Native Android / iOS Download
  if (isNative && (activeBlob || pdf)) {
    try {
      const b64 = activeBlob
        ? await blobToBase64(activeBlob)
        : pdf.output("datauristring").split(",")[1];

      const saved = await Filesystem.writeFile({
        path: filename,
        data: b64,
        directory: Directory.Documents,
        recursive: true,
      });

      // Trigger Android System Download Notification
      try {
        const perm = await LocalNotifications.checkPermissions();
        if (perm.display !== "granted") {
          await LocalNotifications.requestPermissions();
        }
        await LocalNotifications.schedule({
          notifications: [
            {
              id: Math.floor(Date.now() % 1000000),
              title: "Download complete",
              body: `${filename} has been saved to your device.`,
              schedule: { at: new Date(Date.now() + 100) },
              smallIcon: "ic_launcher_foreground",
              iconColor: "#173F35",
            },
          ],
        });
      } catch (notifErr) {
        console.warn("[DownloadService] Notification notice:", notifErr);
      }

      return { success: true, method: "capacitor-download", uri: saved.uri };
    } catch (nativeErr) {
      console.error("[DownloadService] Native download error, trying fallback:", nativeErr);
    }
  }

  // 2. Web Browser Standard Download Fallback
  try {
    if (pdf && typeof pdf.save === "function") {
      pdf.save(filename);
      return { success: true, method: "pdf-save" };
    }

    if (activeBlob) {
      const blobUrl = URL.createObjectURL(activeBlob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      }, 1000);
      return { success: true, method: "blob-download" };
    }

    throw new Error("No valid PDF data available to download");
  } catch (err) {
    console.error("[DownloadService] Download failed:", err);
    throw err;
  }
}

/**
 * 📤 Share the actual generated PDF File directly using Native Share, Capacitor, or Desktop Fallback
 */
export async function shareQuotationWithPDF({
  quotationData,
  pdfBlob = null,
  pdfFile = null,
  pdf = null,
  filename = "Quotation.pdf",
  driveUrl = "",
}) {
  const data = normalizeQuotationData(quotationData) || quotationData || {};
  const qtnNo = data.referenceNo || data.quotationNo || "Quotation";
  const shareMessage = buildQuotationShareMessage(data, driveUrl);

  // 1. Prepare PDF Blob & File
  let activeBlob = pdfBlob;
  if (!activeBlob && pdf && typeof pdf.output === "function") {
    try {
      activeBlob = pdf.output("blob");
    } catch (e) {
      console.warn("Could not get blob from pdf object:", e);
    }
  }

  let activeFile = pdfFile;
  if (!activeFile && activeBlob) {
    try {
      activeFile = new File([activeBlob], filename, {
        type: "application/pdf",
      });
    } catch (e) {
      console.warn("Could not construct File object:", e);
    }
  }

  const isNative = Capacitor.isNativePlatform();

  // 2. Capacitor Native Share (Android APK / iOS App)
  if (isNative && (activeBlob || pdf)) {
    try {
      const b64 = activeBlob
        ? await blobToBase64(activeBlob)
        : pdf.output("datauristring").split(",")[1];

      const saved = await Filesystem.writeFile({
        path: filename,
        data: b64,
        directory: Directory.Cache,
        recursive: true,
      });

      await Share.share({
        title: `Quotation ${qtnNo}`,
        text: shareMessage,
        files: [saved.uri],
        dialogTitle: `Share ${filename}`,
      });

      return { success: true, method: "capacitor-file" };
    } catch (capErr) {
      if (
        capErr?.name === "AbortError" ||
        String(capErr?.message || "").toLowerCase().includes("cancel") ||
        String(capErr || "").toLowerCase().includes("cancel")
      ) {
        return { success: false, aborted: true };
      }
      console.error("[ShareService] Capacitor native file share error:", capErr);
      throw new Error(`Unable to share PDF: ${capErr?.message || capErr}`);
    }
  }

  // 3. Web Share API with Real PDF File (Mobile Browsers & Supported Desktop Environments)
  if (activeFile && typeof navigator !== "undefined" && navigator.share && navigator.canShare) {
    try {
      if (navigator.canShare({ files: [activeFile] })) {
        await navigator.share({
          files: [activeFile],
          title: `Quotation ${qtnNo}`,
          text: shareMessage,
        });
        return { success: true, method: "web-share-file" };
      }
    } catch (shareErr) {
      if (
        shareErr?.name === "AbortError" ||
        String(shareErr?.message || "").toLowerCase().includes("cancel")
      ) {
        return { success: false, aborted: true };
      }
      console.warn("[ShareService] Web Share file failed, using fallback:", shareErr);
    }
  }

  // 4. Desktop / Unsupported Browser Fallback:
  // Download the generated PDF once and open WhatsApp Web with quotation details
  try {
    if (pdf && typeof pdf.save === "function") {
      pdf.save(filename);
    } else if (activeBlob) {
      const blobUrl = URL.createObjectURL(activeBlob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      }, 1000);
    }

    const rawPhone = data.clientPhone || data.phone || "";
    const cleanPhone = String(rawPhone).replace(/[^0-9]/g, "");
    const targetPhone = cleanPhone
      ? cleanPhone.length === 10
        ? `91${cleanPhone}`
        : cleanPhone
      : "";
    const phoneParam = targetPhone ? `phone=${targetPhone}&` : "";
    const waUrl = `https://api.whatsapp.com/send?${phoneParam}text=${encodeURIComponent(shareMessage)}`;
    window.open(waUrl, "_blank");

    return {
      success: true,
      method: "download-and-whatsapp",
      message: "PDF downloaded. Please attach it to your WhatsApp chat.",
    };
  } catch (fallbackErr) {
    console.error("[ShareService] Fallback error:", fallbackErr);
    return { success: false, error: fallbackErr };
  }
}

/**
 * Execute Direct WhatsApp Sharing (backward compatibility wrapper)
 */
export async function shareQuotationViaWhatsApp(params) {
  return shareQuotationWithPDF(params);
}

/**
 * Execute Direct Email Sharing using standard mailto protocol
 */
export function shareQuotationViaEmail({
  quotationData,
  driveUrl = "",
}) {
  const data = normalizeQuotationData(quotationData) || quotationData || {};
  const qtnNo = data.referenceNo || data.quotationNo || "Quotation";
  const clientName = data.clientName && data.clientName !== "-" ? data.clientName : "Customer";
  const projectName = data.projectName && data.projectName !== "-" ? data.projectName : "";
  const total = Number(data.grandTotal || data.grandTotalNum || data.totalAmount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const subject = `Quotation - ${qtnNo}`;
  const lines = [
    `Hello,`,
    ``,
    `Please find the quotation details below.`,
    ``,
    `Quotation No: ${qtnNo}`,
    `Customer: ${clientName}`,
  ];

  if (projectName) {
    lines.push(`Project: ${projectName}`);
  }

  lines.push(`Total: ₹${total}`);

  if (driveUrl) {
    lines.push(``);
    lines.push(`View Online: ${driveUrl}`);
  }

  lines.push(``);
  lines.push(`Thank you.`);

  const body = lines.join("\n");
  const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.open(mailtoUrl, "_self");

  return { success: true, method: "mailto" };
}

/**
 * Execute General Native System Share (backward compatibility wrapper)
 */
export async function shareQuotationNative(params) {
  return shareQuotationWithPDF(params);
}

export default {
  buildQuotationShareMessage,
  downloadQuotationPDF,
  shareQuotationWithPDF,
  shareQuotationViaWhatsApp,
  shareQuotationViaEmail,
  shareQuotationNative,
};
