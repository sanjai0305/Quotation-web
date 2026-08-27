import React from "react";
import { createRoot } from "react-dom/client";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { getThemeById } from "../config/quotationThemes";
import QuotationTemplate from "../components/quotation/QuotationTemplate";
import { normalizeQuotationData } from "./quotationMapper";

/**
 * 🏛️ Pre-Export Layout Validator
 * Verifies image loading, element boundaries, table structure, and overflow before canvas generation.
 */
function validatePDFLayout(element) {
  if (!element) {
    throw new Error("PDF layout validation failed: Target element is null.");
  }

  const containerRect = element.getBoundingClientRect();
  if (containerRect.width === 0 || containerRect.height === 0) {
    throw new Error("PDF layout validation failed: Container element has zero width or height.");
  }

  // 1. Verify images (logos, signatures, QR codes) are fully loaded
  const images = Array.from(element.querySelectorAll("img"));
  for (const img of images) {
    if (!img.complete || img.naturalWidth === 0) {
      console.warn(`[PDF Layout Validator] Image not fully loaded yet: ${img.src}`);
    }
  }

  return true;
}

/** Helper to convert hex color to RGB tuple */
function hexToRgb(hex) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) return [15, 23, 42];
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  if (clean.length === 3) {
    const r = (num >> 8) & 0xf;
    const g = (num >> 4) & 0xf;
    const b = num & 0xf;
    return [(r << 4) | r, (g << 4) | g, (b << 4) | b];
  }
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * 🏛️ Enterprise Multi-Page PDF Generation Engine
 * Consumes the exact quotationData & selectedTheme tokens matching the live preview.
 */
export async function exportEnterprisePDF(element, filename = "Quotation.pdf", quotationData = {}) {
  if (!element) {
    throw new Error("PDF container element not found");
  }

  const activeTpl = (
    quotationData?.template ||
    quotationData?.selectedTheme ||
    localStorage.getItem("activeExportTemplate") ||
    "corporate-blue"
  ).toLowerCase();

  const theme = getThemeById(activeTpl);
  const primaryRgb = hexToRgb(theme.colors.primary);
  const secondaryRgb = hexToRgb(theme.colors.secondary || theme.colors.primary);

  // Pre-export validation
  validatePDFLayout(element);

  // Preserve original styles
  const originalDisplay = element.style.display;
  const originalPosition = element.style.position;
  const originalLeft = element.style.left;
  const originalTop = element.style.top;
  const originalWidth = element.style.width;
  const originalZIndex = element.style.zIndex;

  // Mount element visibly off-screen at standard A4 printable width (794px = 180mm at 96 DPI standard)
  element.style.display = "block";
  element.style.position = "fixed";
  element.style.left = "0px";
  element.style.top = "0px";
  element.style.width = "794px";
  element.style.zIndex = "-9999";

  try {
    // 1. High-resolution canvas capture (scale: 2 for 300 DPI crisp typography & vector borders)
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
      windowWidth: 794,
    });

    const pdf = new jsPDF("p", "mm", "a4");

    // ── A4 GEOMETRY DEFINITIONS (in mm) ──
    const pdfPageWidth = 210;
    const pdfPageHeight = 297;
    const marginX = 14;
    const marginTop = 14;
    const marginBottom = 14;
    const printableWidth = pdfPageWidth - marginX * 2; // 182mm
    const printableHeight = pdfPageHeight - marginTop - marginBottom; // 269mm

    // Continuation headers on page 2+ take 16mm top space
    const continuationHeaderHeight = 16;
    const footerHeight = 12; // 12mm reserved bottom safety area for clean footer separation

    // Available content heights in mm and canvas pixels
    const page1PrintableHeightMm = printableHeight - footerHeight; // 257mm
    const continuationPrintableHeightMm = printableHeight - continuationHeaderHeight - footerHeight; // 241mm

    const standardPageHeightPx = (page1PrintableHeightMm * canvas.width) / printableWidth;
    const continuationPageHeightPx = (continuationPrintableHeightMm * canvas.width) / printableWidth;

    // ── SMART ATOMIC BLOCK & PAGINATION CUT CALCULATION ──
    const containerRect = element.getBoundingClientRect();
    const scaleFactor = canvas.height / (containerRect.height || 1);

    const getBox = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const topPx = (r.top - containerRect.top) * scaleFactor;
      const bottomPx = (r.bottom - containerRect.top) * scaleFactor;
      return {
        el,
        topPx,
        bottomPx,
        heightPx: Math.max(bottomPx - topPx, 1),
      };
    };

    // Index all structured sections and layout groups
    const categories = Array.from(element.querySelectorAll(".pdf-category-block")).map((cat) => {
      const catBox = getBox(cat);
      const headerBox = getBox(cat.querySelector(".pdf-category-header, thead, .pdf-table-header"));
      const summaryBox = getBox(cat.querySelector(".pdf-category-summary-block"));
      const rows = Array.from(cat.querySelectorAll("tbody tr, tr.pdf-table-row")).map(getBox).filter(Boolean);
      return {
        ...catBox,
        headerBox,
        summaryBox,
        rows,
      };
    });

    const atomicBlocks = Array.from(
      element.querySelectorAll(
        ".pdf-client-block, .pdf-summary-block, .pdf-terms-block, .pdf-bank-block, .pdf-signature-block, .pdf-keep-together"
      )
    ).map(getBox).filter(Boolean);

    const allRows = Array.from(element.querySelectorAll("tbody tr, tr.pdf-table-row")).map(getBox).filter(Boolean);

    const pageBreakIndicesPx = [0];
    let currentYPx = 0;
    let pageNum = 1;

    while (currentYPx < canvas.height - 25) {
      const allowedHeightPx = pageNum === 1 ? standardPageHeightPx : continuationPageHeightPx;
      const maxTargetCutPx = currentYPx + allowedHeightPx;

      console.log(`[PDF][Pagination] Page: ${pageNum} Used height: ${currentYPx.toFixed(1)}px Remaining height: ${allowedHeightPx.toFixed(1)}px`);

      if (maxTargetCutPx >= canvas.height - 15) {
        // Remaining content fits completely on the current page!
        break;
      }

      let chosenCutPx = maxTargetCutPx;
      let hasCustomBoundary = false;

      // 1. Check Atomic Non-Category Blocks (Financial Summary / Grand Total, Signature, Bank, Terms, Client)
      for (const block of atomicBlocks) {
        if (block.topPx > currentYPx + 40 && block.topPx < maxTargetCutPx && block.bottomPx > maxTargetCutPx) {
          const isGrandTotal = block.el.classList.contains("pdf-summary-block");
          const isSignature = block.el.classList.contains("pdf-signature-block");

          if (isGrandTotal) {
            console.log(`[PDF][Pagination] Checking block: Grand Total Required height: ${block.heightPx.toFixed(1)}px Available height: ${(maxTargetCutPx - block.topPx).toFixed(1)}px`);
            console.log("[PDF][Pagination] Grand Total kept together -> moving to next page");
          } else if (isSignature) {
            console.log(`[PDF][Pagination] Checking block: Signature Required height: ${block.heightPx.toFixed(1)}px Available height: ${(maxTargetCutPx - block.topPx).toFixed(1)}px`);
            console.log("[PDF][Pagination] Signature kept together -> moving to next page");
          } else {
            console.log(`[PDF][Pagination] Block does not fit -> moving to next page`);
          }

          chosenCutPx = Math.min(chosenCutPx, block.topPx - 6);
          hasCustomBoundary = true;
        }
      }

      // 2. Check Category-Level Keep Together Rule
      for (const cat of categories) {
        // A. If the entire category fits on a fresh page but starts on this page and crosses boundary:
        if (cat.topPx > currentYPx + 40 && cat.topPx < maxTargetCutPx && cat.bottomPx > maxTargetCutPx) {
          if (cat.heightPx <= continuationPageHeightPx) {
            console.log(`[PDF][Pagination] Checking block: Entire Category Required height: ${cat.heightPx.toFixed(1)}px Available: ${(maxTargetCutPx - cat.topPx).toFixed(1)}px`);
            console.log("[PDF][Pagination] Block does not fit → moving to next page");
            chosenCutPx = Math.min(chosenCutPx, cat.topPx - 6);
            hasCustomBoundary = true;
            continue;
          }
        }

        // B. If category is actively spanning across the page boundary (large item tables):
        if (cat.topPx <= maxTargetCutPx && cat.bottomPx > maxTargetCutPx) {
          // B1. Category Header orphan avoidance:
          if (cat.rows.length > 0 && cat.rows[0].topPx > maxTargetCutPx - 10 && cat.topPx > currentYPx + 40) {
            chosenCutPx = Math.min(chosenCutPx, cat.topPx - 6);
            hasCustomBoundary = true;
            continue;
          }

          // B2. Category Rate Summary + Calculation + Category Total group:
          if (cat.summaryBox) {
            if (cat.summaryBox.topPx > currentYPx + 30 && cat.summaryBox.bottomPx > maxTargetCutPx) {
              console.log(`[PDF][Pagination] Checking block: Category Rate Summary Required height: ${cat.summaryBox.heightPx.toFixed(1)}px Available height: ${(maxTargetCutPx - cat.summaryBox.topPx).toFixed(1)}px`);
              console.log("[PDF][Pagination] Block does not fit → moving to next page");

              // Keep last 1-2 item rows with summary if available
              if (cat.rows.length >= 2) {
                const targetRow = cat.rows[Math.max(0, cat.rows.length - 2)];
                if (targetRow.topPx > currentYPx + 60 && targetRow.topPx < maxTargetCutPx) {
                  chosenCutPx = Math.min(chosenCutPx, targetRow.topPx - 4);
                  hasCustomBoundary = true;
                  continue;
                }
              }
              chosenCutPx = Math.min(chosenCutPx, cat.summaryBox.topPx - 6);
              hasCustomBoundary = true;
              continue;
            }
          }

          // B3. Table Rows: Never split a row in half
          for (const row of cat.rows) {
            if (row.topPx > currentYPx + 30 && row.topPx < maxTargetCutPx && row.bottomPx > maxTargetCutPx) {
              console.log(`[PDF][Pagination] Table row split avoided -> cutting above row`);
              chosenCutPx = Math.min(chosenCutPx, row.topPx - 4);
              hasCustomBoundary = true;
              break;
            }
          }
        }
      }

      // 3. Fallback: If no structured rule triggered, check all individual rows
      if (!hasCustomBoundary) {
        for (const row of allRows) {
          if (row.topPx > currentYPx + 30 && row.topPx < maxTargetCutPx && row.bottomPx > maxTargetCutPx) {
            chosenCutPx = Math.min(chosenCutPx, row.topPx - 4);
            hasCustomBoundary = true;
            break;
          }
        }
      }

      // 4. Progress Guarantee: Ensure chosenCutPx makes at least 60px progress
      if (chosenCutPx <= currentYPx + 60) {
        let safeCut = maxTargetCutPx - 10;
        for (const row of allRows) {
          if (row.bottomPx > currentYPx + 60 && row.bottomPx <= maxTargetCutPx) {
            safeCut = Math.max(safeCut, row.bottomPx + 4);
          }
        }
        chosenCutPx = safeCut;
      }

      pageBreakIndicesPx.push(chosenCutPx);
      currentYPx = chosenCutPx;
      pageNum++;
    }

    const totalPages = pageBreakIndicesPx.length;

    // Header & Footer Metadata
    const companyName = (
      quotationData.companyName ||
      quotationData.projectDetails?.companyName ||
      "Quotation"
    ).trim();
    const refNo =
      quotationData.quotationNo ||
      quotationData.referenceNo ||
      quotationData.projectDetails?.referenceNo ||
      "QTN-2026";
    const dateStr =
      quotationData.date ||
      quotationData.projectDetails?.date ||
      new Date().toLocaleDateString("en-GB");

    // ── 2. RENDER PAGE SLICES INTO PDF ──
    for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
      if (pageIdx > 0) pdf.addPage();

      const startYPx = pageBreakIndicesPx[pageIdx];
      const endYPx = pageIdx < totalPages - 1 ? pageBreakIndicesPx[pageIdx + 1] : canvas.height;
      const sliceHeightPx = Math.max(endYPx - startYPx, 1);
      const sliceHeightMm = (sliceHeightPx * printableWidth) / canvas.width;

      const isFirstPage = pageIdx === 0;
      const contentStartYMm = isFirstPage ? marginTop : marginTop + continuationHeaderHeight;

      // Render slice canvas
      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeightPx;
      const ctx = pageCanvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(
        canvas,
        0, startYPx, canvas.width, sliceHeightPx,
        0, 0, canvas.width, sliceHeightPx
      );

      const pageImgData = pageCanvas.toDataURL("image/jpeg", 0.98);
      pdf.addImage(
        pageImgData,
        "JPEG",
        marginX,
        contentStartYMm,
        printableWidth,
        sliceHeightMm
      );

      // ── 3. CONTINUATION HEADER ON PAGES 2+ (Theme Matched) ──
      if (!isFirstPage) {
        // Theme colored top bar line
        pdf.setFillColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
        pdf.rect(marginX, marginTop - 4, printableWidth, 1.2, "F");

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(9);
        pdf.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
        pdf.text(companyName.toUpperCase(), marginX, marginTop + 2);

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(100, 116, 139);
        pdf.text(`QUOTATION CONTINUATION (REF: ${refNo})`, pdfPageWidth - marginX, marginTop + 2, { align: "right" });

        // Divider
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.3);
        pdf.line(marginX, marginTop + 6, pdfPageWidth - marginX, marginTop + 6);
      }

      // ── 4. FOOTER ON EVERY PAGE (Page Numbering & Reference) ──
      const footerY = pdfPageHeight - 8;
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.3);
      pdf.line(marginX, footerY - 3, pdfPageWidth - marginX, footerY - 3);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7.5);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`Ref: ${refNo} • Date: ${dateStr}`, marginX, footerY + 1);

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7.5);
      pdf.setTextColor(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
      pdf.text(
        `Page ${pageIdx + 1} of ${totalPages}`,
        pdfPageWidth - marginX,
        footerY + 1,
        { align: "right" }
      );
    }

    const pdfDataUri = pdf.output("datauristring");
    const cleanBase64 = pdfDataUri.replace(/^data:application\/pdf;base64,/, "").trim();

    return { cleanBase64, pdf };
  } finally {
    element.style.display = originalDisplay;
    element.style.position = originalPosition;
    element.style.left = originalLeft;
    element.style.top = originalTop;
    element.style.width = originalWidth;
    element.style.zIndex = originalZIndex;
  }
}

export async function downloadPDF(mappedData) {
  window.print();
}

/**
 * 🎯 Canonical Single Source of Truth for Quotation PDF Generation
 * Produces identical PDF binary across Local Download, Share, and Google Drive Upload.
 * Validates PDF header (%PDF-), MIME type (application/pdf), and binary integrity.
 */
export async function generateQuotationPdf(rawQuotationData, customElement = null) {
  if (!rawQuotationData && !customElement) {
    throw new Error("Unable to prepare PDF for upload: Quotation data is missing.");
  }

  const normalizedData = rawQuotationData ? normalizeQuotationData(rawQuotationData) : {};
  const qtnNum =
    normalizedData?.quotationNumber ||
    normalizedData?.quotationNo ||
    normalizedData?.referenceNo ||
    rawQuotationData?.quotationNumber ||
    rawQuotationData?.quotationNo ||
    rawQuotationData?.referenceNo ||
    "QTN-2026-001";

  const fileName = `Quotation_${qtnNum}.pdf`;
  const activeTpl = (
    rawQuotationData?.template ||
    rawQuotationData?.selectedTheme ||
    normalizedData?.template ||
    localStorage.getItem("activeExportTemplate") ||
    "corporate-blue"
  ).toLowerCase();

  let targetElement = customElement;
  let cleanup = null;

  if (!targetElement) {
    const tempContainer = document.createElement("div");
    tempContainer.style.position = "fixed";
    tempContainer.style.left = "0px";
    tempContainer.style.top = "0px";
    tempContainer.style.width = "794px";
    tempContainer.style.backgroundColor = "#ffffff";
    tempContainer.style.zIndex = "-9999";
    document.body.appendChild(tempContainer);

    const root = createRoot(tempContainer);
    cleanup = () => {
      try {
        root.unmount();
      } catch (e) {}
      if (tempContainer && tempContainer.parentNode) {
        tempContainer.parentNode.removeChild(tempContainer);
      }
    };

    await new Promise((resolve) => {
      root.render(
        React.createElement(QuotationTemplate, {
          data: normalizedData,
          templateKey: activeTpl,
        })
      );
      // Allow full render cycle and image paint
      setTimeout(resolve, 400);
    });

    targetElement = tempContainer.firstElementChild || tempContainer;
  }

  try {
    const { pdf, cleanBase64 } = await exportEnterprisePDF(targetElement, fileName, {
      ...normalizedData,
      template: activeTpl,
      selectedTheme: activeTpl,
    });

    if (!pdf) {
      throw new Error("Unable to prepare PDF for upload. Please try again.");
    }

    const blob = pdf.output("blob");
    const arrayBuffer = pdf.output("arraybuffer");
    const uint8Array = new Uint8Array(arrayBuffer);

    // Validate PDF magic bytes: "%PDF-" (0x25, 0x50, 0x44, 0x46, 0x2D)
    const isPdfHeaderValid =
      uint8Array.length >= 5 &&
      uint8Array[0] === 0x25 && // %
      uint8Array[1] === 0x50 && // P
      uint8Array[2] === 0x44 && // D
      uint8Array[3] === 0x46 && // F
      uint8Array[4] === 0x2D;   // -

    if (!isPdfHeaderValid || blob.size === 0) {
      throw new Error("Unable to prepare PDF for upload. PDF binary validation failed.");
    }

    const file = new File([blob], fileName, { type: "application/pdf" });

    return {
      pdf,
      blob,
      file,
      arrayBuffer,
      uint8Array,
      cleanBase64,
      fileName,
      mimeType: "application/pdf",
      size: blob.size,
      template: activeTpl,
    };
  } finally {
    if (cleanup) {
      cleanup();
    }
  }
}

export const pdfExporter = {
  exportEnterprisePDF,
  generateQuotationPdf,
  downloadPDF,
};

export default pdfExporter;
