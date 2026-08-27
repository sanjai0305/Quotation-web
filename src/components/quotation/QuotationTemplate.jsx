import React from "react";
import { ShieldCheck, Building2, User, Calendar, MapPin, Award, CheckCircle2, Phone, Mail, Globe, Hash } from "lucide-react";
import { normalizeQuotationData } from "../../utils/quotationMapper";
import { getThemeById } from "../../config/quotationThemes";
import { hasVal, hasPositiveNum, resolveValidTerms } from "../theme/templateUtils";

/**
 * 🏛️ QuotationTemplate — Master Theme-Driven Quotation Renderer
 * 
 * Dynamically applies one of 10 professional theme presets:
 * 1. Corporate Blue (`corporate-blue`)
 * 2. Minimal White (`minimal-white`)
 * 3. Construction Heavy (`construction-heavy`)
 * 4. Luxury Black & Gold (`luxury-gold`)
 * 5. Paint Contractor (`paint-contractor`)
 * 6. Modern Gradient (`modern-gradient`)
 * 7. Executive Navy (`executive-navy`)
 * 8. Elegant Green (`elegant-green`)
 * 9. Modern Slate (`modern-slate`)
 * 10. Premium Burgundy (`premium-burgundy`)
 */
export default function QuotationTemplate({ data, templateKey }) {
  if (!data) return null;

  // Normalize data using unified data model
  const quote = normalizeQuotationData(data) || data;

  // Resolve active theme configuration from registry
  const activeTemplateId = (
    templateKey ||
    quote.template ||
    quote.selectedTheme ||
    localStorage.getItem("activeExportTemplate") ||
    "corporate-blue"
  ).toLowerCase();

  const theme = getThemeById(activeTemplateId);
  const { colors, layout } = theme;

  // Filter valid non-empty categories
  const rawSections = quote.sections || quote.rateSections || [];
  const validSections = rawSections
    .map((sec) => {
      const items = (sec.items || sec.rows || []).filter(
        (item) =>
          hasVal(item.desc || item.work || item.description || item.name) ||
          hasPositiveNum(item.totalRate || item.total || item.rate)
      );
      return { ...sec, items };
    })
    .filter((sec) => sec.items.length > 0);

  // Metadata Presence Flags
  const hasLogo = hasVal(quote.companyLogo);
  const hasCompanyName = hasVal(quote.companyName);
  const hasTagline = hasVal(quote.companyTagline);
  const hasAddress = hasVal(quote.companyAddress);
  const hasPhone = hasVal(quote.companyPhone);
  const hasEmail = hasVal(quote.companyEmail);
  const hasGst = hasVal(quote.gstNo);
  const hasWebsite = hasVal(quote.website);
  const hasCompanyHeader = hasLogo || hasCompanyName || hasAddress || hasPhone || hasEmail || hasGst || hasTagline;

  const hasDate = hasVal(quote.date);
  const hasRefNo = hasVal(quote.quotationNo || quote.referenceNo);
  const hasExpiry = hasVal(quote.expiryDate);
  const hasRevision = hasVal(quote.revision);
  const hasDocHeader = hasDate || hasRefNo || hasExpiry || hasRevision;

  const hasClientName = hasVal(quote.clientName);
  const hasClientCompany = hasVal(quote.clientCompany);
  const hasClientAddress = hasVal(quote.clientAddress);
  const hasClientPhone = hasVal(quote.clientPhone);
  const hasClientEmail = hasVal(quote.clientEmail);
  const hasClientSection = hasClientName || hasClientCompany || hasClientAddress || hasClientPhone || hasClientEmail;

  const hasProjectName = hasVal(quote.projectName);
  const hasBrand = hasVal(quote.paintBrand);
  const hasSubject = hasVal(quote.subject);
  const hasSiteLoc = hasVal(quote.siteLocation);
  const hasWarranty = hasVal(quote.warranty);
  const hasProjectSection = hasProjectName || hasBrand || hasSubject || hasSiteLoc || hasWarranty;

  const hasSubtotal = hasPositiveNum(quote.subtotal);
  const hasDiscount = hasPositiveNum(quote.discount) || hasPositiveNum(quote.discountAmount) || (typeof quote.discount === "string" && quote.discount !== "0.00" && quote.discount !== "0");
  const hasTax = hasPositiveNum(quote.tax) || hasPositiveNum(quote.taxAmount);
  const hasTransport = hasPositiveNum(quote.transport);
  const hasAddCharges = hasPositiveNum(quote.additionalCharges);
  const hasGrandTotal = hasPositiveNum(quote.grandTotal) || hasSubtotal;

  const hasScope = hasVal(quote.scopeOfWork);
  const hasExclusions = hasVal(quote.exclusions);
  const validTerms = resolveValidTerms(quote);
  const hasTerms = validTerms.length > 0;

  const bank = quote.bankDetails || {};
  const hasBankDetails = hasVal(bank.bankName) || hasVal(bank.accNo) || hasVal(bank.accountNumber) || hasVal(bank.ifsc) || hasVal(bank.accHolder) || hasVal(bank.upi);

  const sig = quote.signature || {};
  const hasSignature = hasVal(sig.name) || hasVal(sig.designation) || hasVal(sig.signatureImage) || hasVal(quote.companyName);

  // Check if header is a dark/colored banner
  const isDarkHeader = [
    "construction-heavy",
    "luxury-gold",
    "paint-contractor",
    "modern-gradient",
    "executive-navy",
    "modern-slate",
    "premium-burgundy",
  ].includes(theme.id);

  return (
    <div
      className={`min-h-[297mm] w-full max-w-[794px] mx-auto relative leading-relaxed text-xs box-border p-6 sm:p-8 transition-colors duration-150 ${layout.borderRadius}`}
      style={{
        backgroundColor: colors.pageBg,
        color: colors.textPrimary,
        fontFamily: layout.fontFamily,
      }}
    >
      
      {/* ─────────────────────────────────────────────────────────────
          🏢 1. HEADER SECTION (Theme-Specific Layout & High Contrast)
      ───────────────────────────────────────────────────────────── */}
      <div
        className={`pdf-section-block mb-6 overflow-hidden transition-all ${
          isDarkHeader
            ? `p-5 sm:p-6 ${layout.borderRadius} shadow-xs text-white`
            : `pb-5 border-b-2`
        }`}
        style={{
          background: isDarkHeader ? colors.headerBg : "transparent",
          borderColor: isDarkHeader ? "transparent" : colors.headerBorder,
          color: isDarkHeader ? colors.headerText : colors.textPrimary,
        }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          
          {/* Company Identity Block */}
          <div className="flex items-center gap-4 flex-1 min-w-0">
            {hasLogo && (
              <div className="shrink-0 flex items-center justify-center p-1 bg-white rounded-lg shadow-2xs border border-slate-200">
                <img
                  src={quote.companyLogo}
                  alt="Company Logo"
                  style={{ maxHeight: "60px", maxWidth: "160px" }}
                  className="object-contain"
                />
              </div>
            )}

            {hasCompanyHeader && (
              <div className="flex-1 min-w-0 space-y-1 text-left">
                {hasCompanyName && (
                  <h1
                    className="text-xl sm:text-2xl font-black tracking-tight uppercase leading-tight"
                    style={{
                      color: isDarkHeader ? colors.headerText : colors.primary,
                      fontFamily: layout.headingFontFamily,
                    }}
                  >
                    {quote.companyName}
                  </h1>
                )}

                {hasTagline && (
                  <p
                    className="text-xs font-bold tracking-wide"
                    style={{ color: isDarkHeader ? colors.headerSubtitle : colors.secondary }}
                  >
                    {quote.companyTagline}
                  </p>
                )}

                {hasAddress && (
                  <p
                    className="text-[11px] font-medium leading-relaxed"
                    style={{ color: isDarkHeader ? "rgba(255,255,255,0.85)" : colors.textSecondary }}
                  >
                    {quote.companyAddress}
                  </p>
                )}

                {(hasPhone || hasEmail || hasGst || hasWebsite) && (
                  <div
                    className="text-[11px] font-medium flex flex-wrap items-center gap-x-3 gap-y-0.5 pt-0.5"
                    style={{ color: isDarkHeader ? "rgba(255,255,255,0.9)" : colors.textSecondary }}
                  >
                    {hasPhone && <span className="font-semibold">Ph: {quote.companyPhone}</span>}
                    {hasEmail && <span>Email: {quote.companyEmail}</span>}
                    {hasWebsite && <span>Web: {quote.website}</span>}
                    {hasGst && (
                      <span
                        className="font-mono font-bold px-1.5 py-0.2 rounded"
                        style={{
                          background: isDarkHeader ? "rgba(255,255,255,0.15)" : colors.badgeBg,
                          color: isDarkHeader ? "#FFFFFF" : colors.badgeText,
                        }}
                      >
                        GSTIN: {quote.gstNo}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quotation Document Title & Reference Block */}
          <div
            className={`shrink-0 flex flex-col items-start sm:items-end justify-center space-y-1 ${
              isDarkHeader
                ? "bg-black/20 sm:bg-transparent p-3 sm:p-0 rounded-lg w-full sm:w-auto"
                : "text-left sm:text-right"
            }`}
          >
            <div className="flex items-center sm:justify-end gap-2">
              <span
                className="text-xl sm:text-2xl font-black uppercase tracking-widest leading-none"
                style={{
                  color: isDarkHeader ? colors.headerText : colors.primary,
                  fontFamily: layout.headingFontFamily,
                }}
              >
                QUOTATION
              </span>
            </div>

            {hasDocHeader && (
              <div
                className="text-[11px] space-y-0.5 pt-1"
                style={{ color: isDarkHeader ? "rgba(255,255,255,0.9)" : colors.textSecondary }}
              >
                {hasRefNo && (
                  <p className="flex items-center sm:justify-end gap-1.5">
                    <span className="font-bold opacity-80">Ref No:</span>
                    <span
                      className="font-mono font-extrabold px-1.5 py-0.5 rounded text-xs"
                      style={{
                        background: isDarkHeader ? "rgba(255,255,255,0.2)" : colors.badgeBg,
                        color: isDarkHeader ? "#FFFFFF" : colors.badgeText,
                      }}
                    >
                      {quote.quotationNo || quote.referenceNo}
                    </span>
                  </p>
                )}
                {hasDate && (
                  <p className="flex items-center sm:justify-end gap-1.5">
                    <span className="font-bold opacity-80">Date:</span>
                    <span className="font-semibold">{quote.date}</span>
                  </p>
                )}
                {hasExpiry && (
                  <p className="flex items-center sm:justify-end gap-1.5">
                    <span className="font-bold opacity-80">Valid Until:</span>
                    <span className="font-semibold">{quote.expiryDate}</span>
                  </p>
                )}
                {hasRevision && (
                  <p className="flex items-center sm:justify-end gap-1.5">
                    <span className="font-bold opacity-80">Revision:</span>
                    <span className="font-semibold">{quote.revision}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          👥 2. PREPARED FOR & PROJECT SUMMARY CARDS
      ───────────────────────────────────────────────────────────── */}
      {(hasClientSection || hasProjectSection) && (
        <div className="pdf-section-block pdf-client-block pdf-keep-together grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 items-stretch">
          
          {/* Client Information Card */}
          <div
            className={`p-4 flex flex-col justify-start border ${layout.borderRadius} shadow-2xs`}
            style={{
              backgroundColor: colors.cardBg,
              borderColor: colors.cardBorder,
            }}
          >
            <div className="flex items-center justify-between border-b pb-1.5 mb-2.5" style={{ borderColor: colors.divider }}>
              <span
                className="text-[10px] font-black uppercase tracking-widest"
                style={{ color: colors.primary }}
              >
                PREPARED FOR
              </span>
              <User size={13} style={{ color: colors.accent }} />
            </div>

            <div className="space-y-1 text-left flex-1">
              {hasClientName && (
                <p className="font-black text-sm leading-tight" style={{ color: colors.textPrimary }}>
                  {quote.clientName}
                </p>
              )}
              {hasClientCompany && (
                <p className="font-bold text-xs leading-snug" style={{ color: colors.secondary }}>
                  {quote.clientCompany}
                </p>
              )}
              {hasClientAddress && (
                <p className="text-[11px] font-medium whitespace-pre-line leading-relaxed mt-1" style={{ color: colors.textSecondary }}>
                  {quote.clientAddress}
                </p>
              )}
              {(hasClientPhone || hasClientEmail) && (
                <div
                  className="text-[11px] font-medium space-y-0.5 mt-2 pt-2 border-t"
                  style={{ borderColor: colors.divider, color: colors.textSecondary }}
                >
                  {hasClientPhone && <p className="leading-tight">Ph: <strong style={{ color: colors.textPrimary }}>{quote.clientPhone}</strong></p>}
                  {hasClientEmail && <p className="leading-tight">Email: <strong style={{ color: colors.textPrimary }}>{quote.clientEmail}</strong></p>}
                </div>
              )}
            </div>
          </div>

          {/* Project Summary Card */}
          <div
            className={`p-4 flex flex-col justify-start border ${layout.borderRadius} shadow-2xs`}
            style={{
              backgroundColor: colors.cardBg,
              borderColor: colors.cardBorder,
            }}
          >
            <div className="flex items-center justify-between border-b pb-1.5 mb-2.5" style={{ borderColor: colors.divider }}>
              <span
                className="text-[10px] font-black uppercase tracking-widest"
                style={{ color: colors.primary }}
              >
                PROJECT SUMMARY
              </span>
              <Building2 size={13} style={{ color: colors.accent }} />
            </div>

            <div className="space-y-1 text-left flex-1">
              {hasProjectName && (
                <p className="font-black text-sm leading-tight" style={{ color: colors.textPrimary }}>
                  {quote.projectName}
                </p>
              )}
              {hasSubject && (
                <p className="text-[11px] font-semibold leading-snug" style={{ color: colors.textSecondary }}>
                  Subject: <span className="font-medium" style={{ color: colors.textPrimary }}>{quote.subject}</span>
                </p>
              )}
              {hasSiteLoc && (
                <p className="text-[11px] font-medium leading-snug" style={{ color: colors.textSecondary }}>
                  Site Location: <span className="font-semibold" style={{ color: colors.textPrimary }}>{quote.siteLocation}</span>
                </p>
              )}
              {hasBrand && (
                <p className="text-[11px] font-bold leading-snug" style={{ color: colors.primary }}>
                  Brand Spec: <span className="font-mono">{quote.paintBrand}</span>
                </p>
              )}
              
              {hasWarranty && (
                <div className="pt-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-extrabold border ${layout.badgeRadius}`}
                    style={{
                      backgroundColor: colors.badgeBg,
                      color: colors.badgeText,
                      borderColor: colors.badgeBorder,
                    }}
                  >
                    <ShieldCheck size={12} className="shrink-0" />
                    <span>Warranty: {quote.warranty}</span>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          📊 3. DYNAMIC CATEGORY RATE TABLES
      ───────────────────────────────────────────────────────────── */}
      {validSections.length > 0 && (
        <div className="mb-6 space-y-6">
          {validSections.map((sec, secIdx) => {
            const secItems = sec.items || sec.rows || [];
            const secComponents = (sec.components && sec.components.length > 0)
              ? sec.components
              : [{ id: "labour", name: "Labour" }, { id: "material", name: "Material" }];

            const compSubtotals = {};
            secComponents.forEach((c) => {
              compSubtotals[c.id] = secItems.reduce((acc, item) => {
                const val = item.componentRates?.[c.id] !== undefined
                  ? Number(item.componentRates[c.id]) || 0
                  : (c.id === "labour" ? Number(item.labour || 0) : c.id === "material" ? Number(item.material || 0) : Number(item[c.id] || 0));
                return acc + val;
              }, 0);
            });

            const secRatePerSqft = secItems.reduce((acc, r) => acc + (Number(r.totalRate ?? r.rate) || 0), 0);
            const workingAreaNum = Number(sec.workingArea || 0);
            const secEstimatedAmount = workingAreaNum > 0 ? (workingAreaNum * secRatePerSqft) : secRatePerSqft;

            return (
              <div
                key={sec.id || secIdx}
                className={`pdf-section-block pdf-category-block border overflow-hidden shadow-2xs ${layout.borderRadius}`}
                style={{
                  borderColor: colors.tableBorder,
                  backgroundColor: colors.pageBg,
                }}
              >
                {/* Category Header Bar */}
                <div
                  className="pdf-category-header pdf-keep-together px-4 py-2.5 flex items-center justify-between font-bold text-xs uppercase tracking-wider"
                  style={{
                    background: colors.categoryHeaderBg,
                    color: colors.categoryHeaderText,
                  }}
                >
                  <span className="font-extrabold">{sec.title || `Category #${secIdx + 1}`}</span>
                  {workingAreaNum > 0 && (
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold`}
                      style={{
                        background: colors.categoryHeaderBadgeBg,
                        color: colors.categoryHeaderBadgeText,
                      }}
                    >
                      Area: {workingAreaNum} Sqft
                    </span>
                  )}
                </div>

                {/* Items Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs table-fixed">
                    <thead>
                      <tr
                        className="pdf-table-header"
                        style={{
                          backgroundColor: colors.tableHeaderBg,
                          color: colors.tableHeaderText,
                        }}
                      >
                        <th className="py-2.5 px-3 border-r border-white/20 w-[6%] text-center align-middle font-bold text-[10px] uppercase">#</th>
                        <th className="py-2.5 px-3 border-r border-white/20 text-left align-middle font-bold text-[10px] uppercase">Description of Work / Item Specification</th>
                        <th className="py-2.5 px-2 border-r border-white/20 w-[8%] text-center align-middle font-bold text-[10px] uppercase">Qty</th>
                        {secComponents.map((c) => (
                          <th key={c.id} className="py-2.5 px-3 border-r border-white/20 text-right align-middle font-bold text-[10px] uppercase">
                            {c.name} (₹)
                          </th>
                        ))}
                        <th className="py-2.5 px-3 text-right w-[16%] align-middle font-bold text-[10px] uppercase">Total (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-xs" style={{ borderColor: colors.tableBorder }}>
                      {secItems.map((item, idx) => {
                        const rowTot = secComponents.reduce((acc, c) => {
                          const val = item.componentRates?.[c.id] !== undefined
                            ? Number(item.componentRates[c.id]) || 0
                            : (c.id === "labour" ? Number(item.labour || 0) : c.id === "material" ? Number(item.material || 0) : Number(item[c.id] || 0));
                          return acc + val;
                        }, 0);
                        const qty = Number(item.qty || item.quantity || 1);

                        return (
                          <tr
                            key={item.id || idx}
                            className="pdf-table-row"
                            style={{
                              backgroundColor: idx % 2 === 1 ? colors.tableRowAltBg : colors.pageBg,
                            }}
                          >
                            <td className="py-2.5 px-3 border-r text-center font-mono text-[11px] align-middle" style={{ borderColor: colors.tableBorder, color: colors.textMuted }}>
                              {idx + 1}
                            </td>
                            <td className="py-2.5 px-3 border-r font-medium whitespace-pre-wrap leading-relaxed align-middle text-left" style={{ borderColor: colors.tableBorder, color: colors.textPrimary }}>
                              {item.desc || item.work || item.description || "—"}
                            </td>
                            <td className="py-2.5 px-2 border-r text-center font-mono text-[11px] align-middle" style={{ borderColor: colors.tableBorder, color: colors.textSecondary }}>
                              {qty}
                            </td>
                            {secComponents.map((c) => {
                              const val = item.componentRates?.[c.id] !== undefined
                                ? Number(item.componentRates[c.id]) || 0
                                : (c.id === "labour" ? Number(item.labour || 0) : c.id === "material" ? Number(item.material || 0) : Number(item[c.id] || 0));
                              return (
                                <td key={c.id} className="py-2.5 px-3 border-r text-right font-mono font-medium align-middle" style={{ borderColor: colors.tableBorder, color: colors.textSecondary }}>
                                  ₹{val.toFixed(2)}
                                </td>
                              );
                            })}
                            <td className="py-2.5 px-3 text-right font-mono font-bold align-middle" style={{ color: colors.primary }}>
                              ₹{(rowTot * qty).toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Encapsulated Category Rate Summary & Working Area Calculation Block */}
                <div className="pdf-category-summary-block pdf-keep-together">
                  {/* Category Summary Footer Row */}
                  <div
                    className="px-4 py-2 flex items-center justify-between font-bold text-xs flex-wrap gap-2 border-t"
                    style={{
                      backgroundColor: colors.cardBg,
                      borderColor: colors.tableBorder,
                      color: colors.textPrimary,
                    }}
                  >
                    <span className="uppercase text-[10px] tracking-wider opacity-80">Category Rate Summary</span>
                    <div className="flex items-center gap-4 text-xs flex-wrap">
                      {secComponents.map((c) => (
                        <span key={c.id} className="font-medium" style={{ color: colors.textSecondary }}>
                          {c.name}: <strong className="font-mono" style={{ color: colors.textPrimary }}>{`₹${(compSubtotals[c.id] || 0).toFixed(2)}`}</strong>
                        </span>
                      ))}
                      <span className="font-black text-xs font-mono px-2 py-0.5 rounded" style={{ backgroundColor: colors.badgeBg, color: colors.badgeText }}>
                        Rate/Sqft: ₹{secRatePerSqft.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Working Area Calculation Panel */}
                  {workingAreaNum > 0 && (
                    <div
                      className="px-4 py-2 border-t flex items-center justify-between text-xs font-semibold"
                      style={{
                        backgroundColor: colors.pageBg,
                        borderColor: colors.divider,
                        color: colors.textSecondary,
                      }}
                    >
                      <span>Calculation: {workingAreaNum} Sqft × ₹{secRatePerSqft.toFixed(2)}/Sqft</span>
                      <span className="font-black text-xs font-mono" style={{ color: colors.primary }}>
                        Category Total: ₹{secEstimatedAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          💰 4. FINANCIAL PRICING SUMMARY PANEL
      ───────────────────────────────────────────────────────────── */}
      {hasGrandTotal && (
        <div className="pdf-section-block pdf-summary-block pdf-keep-together flex justify-end mb-6 break-inside-avoid">
          <div
            className={`w-full sm:w-84 border overflow-hidden shadow-2xs ${layout.borderRadius}`}
            style={{
              borderColor: colors.totalBoxBorder,
              backgroundColor: colors.totalBoxBg,
            }}
          >
            <div
              className="p-3.5 space-y-2 border-b text-xs font-medium"
              style={{
                borderColor: colors.divider,
                color: colors.textSecondary,
              }}
            >
              {hasSubtotal && (
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Subtotal</span>
                  <span className="font-mono font-bold" style={{ color: colors.textPrimary }}>
                    ₹ {Number(quote.subtotal || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              {hasDiscount && (
                <div className="flex justify-between items-center text-emerald-700 font-bold">
                  <span>Discount</span>
                  <span className="font-mono">− ₹ {quote.discountAmount || quote.discount}</span>
                </div>
              )}
              {hasTax && (
                <div className="flex justify-between items-center">
                  <span className="font-semibold">GST / Statutory Tax</span>
                  <span className="font-mono font-bold" style={{ color: colors.textPrimary }}>
                    ₹ {Number(quote.tax || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              {hasTransport && (
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Transportation</span>
                  <span className="font-mono font-bold" style={{ color: colors.textPrimary }}>
                    ₹ {Number(quote.transport || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              {hasAddCharges && (
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Additional Charges</span>
                  <span className="font-mono font-bold" style={{ color: colors.textPrimary }}>
                    ₹ {Number(quote.additionalCharges || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
            </div>

            {/* Highlighted Grand Total Box */}
            <div
              className="p-3.5 flex justify-between items-center font-bold"
              style={{
                background: colors.grandTotalBg,
                color: colors.grandTotalText,
              }}
            >
              <span className="uppercase tracking-wider text-xs font-black" style={{ color: colors.grandTotalLabelText }}>
                GRAND TOTAL
              </span>
              <span className="font-mono text-base font-black text-right" style={{ color: colors.grandTotalText }}>
                ₹ {Number(quote.grandTotal || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          📝 5. SCOPE OF WORK, TERMS, EXCLUSIONS & BANK DETAILS
      ───────────────────────────────────────────────────────────── */}
      {(hasScope || hasTerms || hasExclusions || hasBankDetails) && (
        <div className="space-y-4 mb-6">
          
          {/* Scope of Work */}
          {hasScope && (
            <div
              className={`pdf-section-block border p-4 shadow-2xs ${layout.borderRadius}`}
              style={{
                backgroundColor: colors.cardBg,
                borderColor: colors.cardBorder,
              }}
            >
              <h4
                className="font-extrabold uppercase tracking-wider text-[11px] mb-2 pb-1 border-b"
                style={{
                  color: colors.primary,
                  borderColor: colors.divider,
                }}
              >
                Scope of Work
              </h4>
              <p className="whitespace-pre-wrap leading-relaxed font-medium text-xs" style={{ color: colors.textSecondary }}>
                {quote.scopeOfWork}
              </p>
            </div>
          )}

          {/* Exclusions */}
          {hasExclusions && (
            <div
              className={`pdf-section-block border p-4 shadow-2xs ${layout.borderRadius}`}
              style={{
                backgroundColor: colors.cardBg,
                borderColor: colors.cardBorder,
              }}
            >
              <h4
                className="font-extrabold uppercase tracking-wider text-[11px] mb-2 pb-1 border-b"
                style={{
                  color: colors.primary,
                  borderColor: colors.divider,
                }}
              >
                Exclusions &amp; Client Scope
              </h4>
              <p className="whitespace-pre-wrap leading-relaxed font-medium text-xs" style={{ color: colors.textSecondary }}>
                {quote.exclusions}
              </p>
            </div>
          )}

          {/* Terms & Conditions */}
          {hasTerms && (
            <div
              className={`pdf-section-block pdf-terms-block border p-4 shadow-2xs ${layout.borderRadius}`}
              style={{
                backgroundColor: colors.cardBg,
                borderColor: colors.cardBorder,
              }}
            >
              <h4
                className="font-extrabold uppercase tracking-wider text-[11px] mb-2 pb-1 border-b"
                style={{
                  color: colors.primary,
                  borderColor: colors.divider,
                }}
              >
                Terms &amp; Conditions
              </h4>
              <ol className="list-decimal list-inside space-y-1.5 font-medium text-xs leading-relaxed" style={{ color: colors.textSecondary }}>
                {validTerms.map((term, tIdx) => {
                  const cleanTerm = typeof term === "string" ? term.replace(/^\d+[\.\)]\s*/, "") : term;
                  return (
                    <li key={tIdx} className="leading-relaxed">{cleanTerm || term}</li>
                  );
                })}
              </ol>
            </div>
          )}

          {/* Payment Details & Bank Transfer Info */}
          {hasBankDetails && (
            <div
              className={`pdf-section-block pdf-bank-block pdf-keep-together border p-4 shadow-2xs break-inside-avoid ${layout.borderRadius}`}
              style={{
                backgroundColor: colors.cardBg,
                borderColor: colors.cardBorder,
              }}
            >
              <h4
                className="font-extrabold uppercase tracking-wider text-[11px] mb-2.5 pb-1 border-b"
                style={{
                  color: colors.primary,
                  borderColor: colors.divider,
                }}
              >
                Payment Details &amp; Bank Transfer Info
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[11px] font-semibold" style={{ color: colors.textSecondary }}>
                {hasVal(bank.bankName) && (
                  <p className="flex justify-between items-center"><span className="opacity-70">Bank Name:</span> <strong style={{ color: colors.textPrimary }}>{bank.bankName}</strong></p>
                )}
                {hasVal(bank.accHolder || bank.accountHolder) && (
                  <p className="flex justify-between items-center"><span className="opacity-70">Account Name:</span> <strong style={{ color: colors.textPrimary }}>{bank.accHolder || bank.accountHolder}</strong></p>
                )}
                {hasVal(bank.accNo || bank.accountNumber) && (
                  <p className="flex justify-between items-center"><span className="opacity-70">Account Number:</span> <strong className="font-mono font-extrabold" style={{ color: colors.primary }}>{bank.accNo || bank.accountNumber}</strong></p>
                )}
                {hasVal(bank.ifsc || bank.ifscCode) && (
                  <p className="flex justify-between items-center"><span className="opacity-70">IFSC Code:</span> <strong className="font-mono" style={{ color: colors.textPrimary }}>{bank.ifsc || bank.ifscCode}</strong></p>
                )}
                {hasVal(bank.branch) && (
                  <p className="flex justify-between items-center"><span className="opacity-70">Branch:</span> <span className="font-medium" style={{ color: colors.textPrimary }}>{bank.branch}</span></p>
                )}
                {hasVal(bank.upi || bank.upiId) && (
                  <p className="flex justify-between items-center"><span className="opacity-70">UPI ID:</span> <strong className="font-mono" style={{ color: colors.secondary }}>{bank.upi || bank.upiId}</strong></p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ✍️ 6. AUTHORIZED SIGNATORY BLOCK
      ───────────────────────────────────────────────────────────── */}
      {hasSignature && (
        <div
          className="pdf-section-block pdf-signature-block pdf-keep-together flex flex-col sm:flex-row justify-between items-start sm:items-end pt-6 border-t mt-6 gap-4 break-inside-avoid"
          style={{ borderColor: colors.divider }}
        >
          <div className="text-left text-[10px] space-y-0.5" style={{ color: colors.textMuted }}>
            <p className="font-bold" style={{ color: colors.textSecondary }}>Thank you for your business!</p>
            <p>This is a computer-generated quotation document.</p>
          </div>

          <div className="text-left sm:text-right space-y-1 w-full sm:w-auto">
            {hasVal(sig.signatureImage) && (
              <div className="flex sm:justify-end mb-1">
                <img
                  src={sig.signatureImage}
                  alt="Signature"
                  style={{ maxHeight: "45px", maxWidth: "130px" }}
                  className="object-contain"
                />
              </div>
            )}
            <div className="w-48 border-t pt-1 sm:ml-auto" style={{ borderColor: colors.footerBorder }}>
              <p className="font-extrabold text-xs uppercase" style={{ color: colors.primary }}>
                {sig.name || quote.companyName}
              </p>
              {hasVal(sig.designation) && (
                <p className="text-[10px] font-bold" style={{ color: colors.textSecondary }}>
                  {sig.designation}
                </p>
              )}
              <p className="text-[10px]" style={{ color: colors.textMuted }}>Authorized Signatory</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
