import { exportEnterprisePDF, generateQuotationPdf } from "./pdfExporter.js";
import { getThemeById } from "../config/quotationThemes.js";

export { generateQuotationPdf };

/**
 * 📦 ExportService — Multi-Format Professional Export Engines
 * Architecture:
 * - PDFGenerator   → High-impact client presentation brochure (html2canvas + jsPDF)
 * - WordGenerator  → Clean Microsoft Word corporate document (docx)
 * - ExcelGenerator → Multi-worksheet ERP accounting workbook with formulas (exceljs)
 * - ImageGenerator → High-res social media snapshot graphic (html2canvas)
 */

// ---------------------------------------------------------------------------
// PDF Generator
// ---------------------------------------------------------------------------
export const PDFGenerator = {
  id: "pdf",
  name: "PDF Document",
  ext: ".pdf",
  mime: "application/pdf",
  subtitle: "Print-ready • Best for clients • Preserves layout exactly • Supports multiple pages",
  generate: async (element, filename, mappedData) => {
    return await exportEnterprisePDF(element, filename, mappedData);
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const esc = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const fmt = (val) => (val !== undefined && val !== null && val !== "" ? String(val) : "—");
const fmtMoney = (val) => {
  const n = Number(val);
  return isNaN(n) ? "—" : `₹ ${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// Convert base64 data URL to Uint8Array for image embedding
const dataUrlToUint8Array = (dataUrl) => {
  const base64 = dataUrl.split(",")[1];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

// Fetch image bytes
const fetchImageBytes = async (src) => {
  try {
    if (!src || src.trim() === "") return null;
    if (src.startsWith("data:")) {
      const mime = src.split(";")[0].split(":")[1] || "image/png";
      return { bytes: dataUrlToUint8Array(src), mime };
    }
    const res = await fetch(src);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    const mime = res.headers.get("content-type") || "image/png";
    return { bytes: new Uint8Array(buf), mime };
  } catch {
    return null;
  }
};

const mimeToImageType = (mime) => {
  if (!mime) return "PNG";
  if (mime.includes("jpeg") || mime.includes("jpg")) return "JPEG";
  if (mime.includes("gif")) return "GIF";
  if (mime.includes("bmp")) return "BMP";
  return "PNG";
};

// ---------------------------------------------------------------------------
// Word Generator — Clean Microsoft Word Corporate Document via `docx`
// ---------------------------------------------------------------------------
export const WordGenerator = {
  id: "docx",
  name: "Microsoft Word (.docx)",
  ext: ".docx",
  mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  subtitle: "Native Word Document • Editable business proposal layout • No card frames or background shadows",

  generate: async (_element, filename, mappedData = {}) => {
    const {
      Document,
      Packer,
      Paragraph,
      Table,
      TableRow,
      TableCell,
      TextRun,
      HeadingLevel,
      AlignmentType,
      WidthType,
      ShadingType,
      BorderStyle,
      ImageRun,
      PageOrientation,
      VerticalAlign,
      convertInchesToTwip,
    } = await import("docx");

    const d = mappedData;
    const companyName = fmt(d.companyName);
    const companyTagline = fmt(d.companyTagline);
    const companyAddress = fmt(d.companyAddress);
    const companyPhone = fmt(d.companyPhone);
    const companyEmail = fmt(d.companyEmail);
    const gstNo = fmt(d.gstNo);
    const website = fmt(d.website);

    const clientName = fmt(d.clientName);
    const clientCompany = fmt(d.clientCompany);
    const clientAddress = fmt(d.clientAddress);
    const clientPhone = fmt(d.clientPhone);
    const clientEmail = fmt(d.clientEmail);

    const projectName = fmt(d.projectName);
    const refNo = fmt(d.referenceNo || d.quotationNo || "QTN-2026");
    const dateStr = fmt(d.date);
    const paintBrand = fmt(d.paintBrand);

    const sections = d.sections || d.rateSections || [];
    const bankDetails = d.bankDetails || {};
    const signature = d.signature || {};
    const textAreas = d.textAreas || {};
    const validity = fmt(d.validity);

    const grandTotal = fmtMoney(d.grandTotal);
    const discount = d.discountPercent || d.discount || 0;
    const subtotal = fmtMoney(d.subtotal || d.baseTotalNum);

    const theme = getThemeById(d.template || d.selectedTheme || localStorage.getItem("activeExportTemplate") || "corporate-blue");
    const cleanHex = (hex, fallback) => (hex && typeof hex === "string" && hex.startsWith("#") ? hex.replace("#", "") : fallback);

    const FONT_FAMILY = "Calibri";
    const COLOR = {
      headerBg: cleanHex(theme.colors.primary, "1E3A8A"),
      headerFg: "FFFFFF",
      subheaderBg: cleanHex(theme.colors.secondary, "2563EB"),
      rowAltBg: cleanHex(theme.colors.tableRowAltBg, "F8FAFC"),
      rowBorderColor: cleanHex(theme.colors.tableBorder, "CBD5E1"),
      outerBorderColor: cleanHex(theme.colors.primary, "1E3A8A"),
      labelGray: cleanHex(theme.colors.textMuted, "64748B"),
      bodyText: cleanHex(theme.colors.textPrimary, "0F172A"),
    };

    const borderStyle = { style: BorderStyle.SINGLE, size: 4, color: COLOR.rowBorderColor };
    const outerBorderStyle = { style: BorderStyle.SINGLE, size: 6, color: COLOR.outerBorderColor };
    const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };

    const h1 = (text) =>
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 240, after: 120 },
        children: [new TextRun({ text, bold: true, size: 32, font: FONT_FAMILY, color: COLOR.bodyText })],
      });

    const h2 = (text) =>
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        keepWithNext: true,
        spacing: { before: 240, after: 100 },
        children: [new TextRun({ text, bold: true, size: 26, font: FONT_FAMILY, color: COLOR.headerBg })],
      });

    const h3 = (text) =>
      new Paragraph({
        heading: HeadingLevel.HEADING_3,
        keepWithNext: true,
        spacing: { before: 180, after: 80 },
        children: [new TextRun({ text, bold: true, size: 23, font: FONT_FAMILY, color: COLOR.headerBg })],
      });

    const body = (text, opts = {}) =>
      new Paragraph({
        children: [
          new TextRun({
            text: fmt(text),
            size: 21,
            font: FONT_FAMILY,
            color: opts.color || COLOR.bodyText,
            bold: opts.bold || false,
            italics: opts.italics || false,
          }),
        ],
        spacing: { before: 40, after: 40 },
      });

    const labelValue = (label, value) =>
      new Paragraph({
        children: [
          new TextRun({ text: `${label}: `, bold: true, size: 21, font: FONT_FAMILY, color: COLOR.labelGray }),
          new TextRun({ text: fmt(value), size: 21, font: FONT_FAMILY, color: COLOR.bodyText }),
        ],
        spacing: { before: 40, after: 40 },
      });

    const spacer = (spacing = 160) => new Paragraph({ text: "", spacing: { before: spacing, after: 0 } });

    const sectionDivider = () =>
      new Paragraph({
        text: "",
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: COLOR.rowBorderColor } },
        spacing: { before: 140, after: 140 },
      });

    const headerCell = (text, widthPct, align = AlignmentType.LEFT) =>
      new TableCell({
        children: [
          new Paragraph({
            children: [new TextRun({ text, bold: true, size: 20, font: FONT_FAMILY, color: COLOR.headerFg })],
            alignment: align,
          }),
        ],
        width: { size: widthPct, type: WidthType.PERCENTAGE },
        shading: { fill: COLOR.headerBg, type: ShadingType.SOLID },
        borders: { top: noBorder, bottom: borderStyle, left: noBorder, right: noBorder },
        margins: { top: 100, bottom: 100, left: 120, right: 120 },
        verticalAlign: VerticalAlign.CENTER,
      });

    const dataCell = (text, widthPct, opts = {}) =>
      new TableCell({
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: fmt(text),
                size: 20,
                font: FONT_FAMILY,
                color: opts.color || COLOR.bodyText,
                bold: opts.bold || false,
                italics: opts.italics || false,
              }),
            ],
            alignment: opts.align || AlignmentType.LEFT,
          }),
        ],
        width: { size: widthPct, type: WidthType.PERCENTAGE },
        shading: opts.shade ? { fill: opts.shade, type: ShadingType.SOLID } : undefined,
        borders: { top: borderStyle, bottom: borderStyle, left: borderStyle, right: borderStyle },
        margins: { top: 80, bottom: 80, left: 100, right: 100 },
        verticalAlign: VerticalAlign.CENTER,
      });

    const logoSrc = d.companyLogo || d.projectDetails?.companyLogo || "";
    const logoData = logoSrc ? await fetchImageBytes(logoSrc) : null;
    const children = [];

    // ── 1. COMPANY HEADER & LOGO ──
    if (logoData) {
      children.push(
        new Paragraph({
          children: [
            new ImageRun({
              data: logoData.bytes,
              type: mimeToImageType(logoData.mime),
              transformation: { width: 140, height: 60 },
            }),
          ],
          spacing: { after: 100 },
        })
      );
    }

    children.push(
      new Paragraph({
        children: [new TextRun({ text: companyName.toUpperCase(), bold: true, size: 36, font: FONT_FAMILY, color: COLOR.headerBg })],
        spacing: { after: 40 },
      })
    );

    if (companyTagline !== "—") {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: companyTagline, size: 21, font: FONT_FAMILY, color: "2563EB", bold: true, italics: true })],
          spacing: { after: 40 },
        })
      );
    }

    if (companyAddress !== "—") children.push(labelValue("Address", companyAddress));
    if (companyPhone !== "—" || companyEmail !== "—") {
      const contactStr = [];
      if (companyPhone !== "—") contactStr.push(`Ph: ${companyPhone}`);
      if (companyEmail !== "—") contactStr.push(`Email: ${companyEmail}`);
      children.push(labelValue("Contact", contactStr.join("  •  ")));
    }
    if (gstNo !== "—") children.push(labelValue("GSTIN", gstNo));
    if (website !== "—") children.push(labelValue("Website", website));

    children.push(sectionDivider());

    // ── 2. DOCUMENT TITLE & METADATA ──
    children.push(h1("OFFICIAL QUOTATION PROPOSAL"));
    children.push(labelValue("Quotation Ref No", refNo));
    children.push(labelValue("Date of Issue", dateStr));
    children.push(labelValue("Project Title", projectName));
    if (paintBrand !== "—") children.push(labelValue("Brand Specification", paintBrand));

    children.push(sectionDivider());

    // ── 3. CLIENT DETAILS ──
    children.push(h2("Client & Site Details"));
    children.push(labelValue("Client Name", clientName));
    if (clientCompany !== "—") children.push(labelValue("Company", clientCompany));
    if (clientAddress !== "—") children.push(labelValue("Site / Delivery Address", clientAddress));
    if (clientPhone !== "—") children.push(labelValue("Contact Phone", clientPhone));
    if (clientEmail !== "—") children.push(labelValue("Email Address", clientEmail));

    children.push(sectionDivider());

    // ── 4. ITEMIZED RATE BREAKDOWN TABLES ──
    if (sections.length > 0) {
      children.push(h2("Itemized Rate Breakdown"));

      for (const sec of sections) {
        children.push(h3(sec.title || "Category Breakdown"));

        const rows = sec.rows || sec.items || [];
        if (rows.length > 0) {
          const tableRows = [
            new TableRow({
              children: [
                headerCell("#", 5, AlignmentType.CENTER),
                headerCell("Description of Work / Specification", 45, AlignmentType.LEFT),
                headerCell("Labour (₹)", 15, AlignmentType.RIGHT),
                headerCell("Material (₹)", 15, AlignmentType.RIGHT),
                headerCell("Total (₹)", 20, AlignmentType.RIGHT),
              ],
              tableHeader: true,
              cantSplit: true,
            }),
          ];

          rows.forEach((row, i) => {
            const shade = i % 2 === 1 ? COLOR.rowAltBg : "FFFFFF";
            tableRows.push(
              new TableRow({
                cantSplit: true,
                children: [
                  dataCell(String(i + 1), 5, { shade, align: AlignmentType.CENTER }),
                  dataCell(row.desc || row.work || row.description || "", 45, { shade }),
                  dataCell(fmt(row.labour), 15, { shade, align: AlignmentType.RIGHT }),
                  dataCell(fmt(row.material), 15, { shade, align: AlignmentType.RIGHT }),
                  dataCell(
                    row.total !== undefined
                      ? `₹ ${Number(row.total).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                      : "—",
                    20,
                    { shade, align: AlignmentType.RIGHT, bold: true }
                  ),
                ],
              })
            );
          });

          const secTotal = rows.reduce((acc, r) => acc + Number(r.total || 0), 0);
          tableRows.push(
            new TableRow({
              cantSplit: true,
              children: [
                new TableCell({
                  children: [new Paragraph({ children: [new TextRun({ text: "Category Total", bold: true, size: 20, font: FONT_FAMILY, color: COLOR.headerFg })] })],
                  columnSpan: 4,
                  shading: { fill: COLOR.subheaderBg, type: ShadingType.SOLID },
                  borders: { top: borderStyle, bottom: borderStyle, left: noBorder, right: noBorder },
                  margins: { top: 80, bottom: 80, left: 100, right: 100 },
                }),
                dataCell(
                  `₹ ${secTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                  20,
                  { shade: COLOR.subheaderBg, bold: true, color: "FFFFFF", align: AlignmentType.RIGHT }
                ),
              ],
            })
          );

          children.push(new Table({ rows: tableRows, width: { size: 100, type: WidthType.PERCENTAGE } }));
          children.push(spacer(140));
        }
      }

      // Grand Total Card Table
      children.push(sectionDivider());
      const totalsTable = new Table({
        rows: [
          new TableRow({
            cantSplit: true,
            children: [
              dataCell("Subtotal", 70, { shade: COLOR.rowAltBg, bold: true }),
              dataCell(subtotal, 30, { shade: COLOR.rowAltBg, align: AlignmentType.RIGHT, bold: true }),
            ],
          }),
          ...(Number(discount) > 0
            ? [
                new TableRow({
                  cantSplit: true,
                  children: [
                    dataCell(`Discount (${discount}%)`, 70, { shade: "FFF8F0" }),
                    dataCell(`- ${fmtMoney((Number(d.baseTotalNum || 0) * Number(discount)) / 100)}`, 30, {
                      shade: "FFF8F0",
                      align: AlignmentType.RIGHT,
                      color: "DC2626",
                      bold: true,
                    }),
                  ],
                }),
              ]
            : []),
          new TableRow({
            cantSplit: true,
            children: [
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: "GRAND TOTAL", bold: true, size: 26, font: FONT_FAMILY, color: COLOR.headerFg })] })],
                width: { size: 70, type: WidthType.PERCENTAGE },
                shading: { fill: COLOR.headerBg, type: ShadingType.SOLID },
                borders: { top: outerBorderStyle, bottom: outerBorderStyle, left: outerBorderStyle, right: noBorder },
                margins: { top: 120, bottom: 120, left: 140, right: 140 },
              }),
              new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text: grandTotal, bold: true, size: 26, font: FONT_FAMILY, color: "34D399" })], alignment: AlignmentType.RIGHT })],
                width: { size: 30, type: WidthType.PERCENTAGE },
                shading: { fill: COLOR.headerBg, type: ShadingType.SOLID },
                borders: { top: outerBorderStyle, bottom: outerBorderStyle, left: noBorder, right: outerBorderStyle },
                margins: { top: 120, bottom: 120, left: 140, right: 140 },
              }),
            ],
          }),
        ],
        width: { size: 100, type: WidthType.PERCENTAGE },
      });
      children.push(totalsTable);
      children.push(spacer(180));
    }

    // ── 5. TERMS & BANK DETAILS ──
    const textSections = [
      { key: "coverLetter", label: "Cover Letter" },
      { key: "scopeOfWork", label: "Scope of Work" },
      { key: "exclusions", label: "Excluded Items & Services" },
      { key: "termsConditions", label: "Terms & Conditions" },
    ];

    for (const ts of textSections) {
      const text = textAreas[ts.key] || d[ts.key] || "";
      if (!text || text.trim() === "") continue;
      children.push(h2(ts.label));
      text.split("\n").forEach((line) => {
        if (line.trim()) children.push(body(line.trim()));
      });
      children.push(spacer(100));
    }

    if (validity && validity !== "—") {
      children.push(h2("Validity Clause"));
      children.push(body(validity));
      children.push(spacer(100));
    }

    // Bank Details Table
    if (bankDetails.bankName || bankDetails.accountNumber) {
      children.push(h2("Payment Details & Bank Transfer Info"));
      const bankFields = [
        ["Bank Name", bankDetails.bankName],
        ["Account Name", bankDetails.accountHolder],
        ["Account Number", bankDetails.accountNumber],
        ["IFSC Code", bankDetails.ifscCode],
        ["Branch", bankDetails.branch],
        ["UPI ID", bankDetails.upiId],
      ];
      const bankRows = bankFields
        .filter(([, v]) => v && v.trim() !== "")
        .map(([label, value], i) =>
          new TableRow({
            cantSplit: true,
            children: [
              dataCell(label, 40, { shade: i % 2 === 1 ? COLOR.rowAltBg : "FFFFFF", bold: true }),
              dataCell(value, 60, { shade: i % 2 === 1 ? COLOR.rowAltBg : "FFFFFF" }),
            ],
          })
        );
      if (bankRows.length > 0) children.push(new Table({ rows: bankRows, width: { size: 100, type: WidthType.PERCENTAGE } }));
      children.push(spacer(160));
    }

    // Signature
    children.push(sectionDivider());
    children.push(h2("Authorized Signature"));

    const sigImgSrc = signature.signatureImage || "";
    const sigImgData = sigImgSrc ? await fetchImageBytes(sigImgSrc) : null;
    if (sigImgData) {
      children.push(
        new Paragraph({
          children: [
            new ImageRun({
              data: sigImgData.bytes,
              type: mimeToImageType(sigImgData.mime),
              transformation: { width: 140, height: 55 },
            }),
          ],
          spacing: { after: 60 },
        })
      );
    }

    if (signature.name) children.push(labelValue("Authorized Signatory", signature.name));
    if (signature.designation) children.push(labelValue("Designation", signature.designation));

    const doc = new Document({
      creator: companyName !== "—" ? companyName : "Zogoal QuoteGen Pro",
      title: `${projectName} — ${refNo}`,
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: convertInchesToTwip(0.7),
                bottom: convertInchesToTwip(0.7),
                left: convertInchesToTwip(0.65),
                right: convertInchesToTwip(0.65),
              },
              orientation: PageOrientation.PORTRAIT,
            },
          },
          children,
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    return { blob, filename: filename.replace(/\.(pdf|xlsx|png)$/i, ".docx") };
  },
};

// ---------------------------------------------------------------------------
// ExportService facade with In-Memory Document Export Cache
// ---------------------------------------------------------------------------
const _exportDocumentCache = new Map();

export const clearExportCache = () => {
  _exportDocumentCache.clear();
};

export const ExportService = {
  PDF: PDFGenerator,
  WORD: WordGenerator,

  exportFormat: async (formatId, element, filename, mappedData) => {
    const qid = mappedData?.id || mappedData?.quotationNo || "draft";
    const updatedAt = mappedData?.updatedAt || "0";
    const tpl = mappedData?.template || "default";
    const cacheKey = `${qid}_${formatId}_${tpl}_${updatedAt}`;

    if (_exportDocumentCache.has(cacheKey)) {
      return _exportDocumentCache.get(cacheKey);
    }

    let result;
    switch (formatId) {
      case "word":
      case "docx":
        result = await WordGenerator.generate(element, filename, mappedData);
        break;
      case "pdf":
      default:
        result = await PDFGenerator.generate(element, filename, mappedData);
        break;
    }

    if (result && result.blob) {
      _exportDocumentCache.set(cacheKey, result);
    }
    return result;
  },
};

