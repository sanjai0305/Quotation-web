import React, { useState } from "react";
import { Shield, FileText, ArrowRight, CheckCircle2, ChevronRight, Lock, AlertCircle, RefreshCw } from "lucide-react";
import { BRAND_CONFIG } from "../config/branding";

// ─── Legal Document Versioning & Storage Keys ──────────────────────────────
export const CURRENT_TERMS_VERSION = "1.0";
export const CURRENT_PRIVACY_VERSION = "1.0";
export const CONSENT_STORAGE_KEY = "zogoal_legal_consent";

/**
 * Retrieves the stored legal consent object
 */
export function getStoredConsent() {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Checks whether the user has validly accepted the current version of the legal documents
 */
export function hasAcceptedConsent() {
  try {
    const consent = getStoredConsent();
    if (!consent || typeof consent !== "object") return false;
    return Boolean(
      consent.accepted === true &&
      consent.termsVersion === CURRENT_TERMS_VERSION &&
      consent.privacyVersion === CURRENT_PRIVACY_VERSION
    );
  } catch {
    return false;
  }
}

/**
 * Persistently stores legal consent with versioning and timestamp
 */
export function saveConsent() {
  try {
    const consentData = {
      accepted: true,
      acceptedAt: new Date().toISOString(),
      termsVersion: CURRENT_TERMS_VERSION,
      privacyVersion: CURRENT_PRIVACY_VERSION,
    };
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(consentData));
    localStorage.setItem("legalConsentAccepted", "true");
    window.dispatchEvent(new Event("legalConsentUpdated"));
  } catch (err) {
    console.error("[LegalConsent] Error persisting consent state:", err);
  }
}

// ─── Policy Section Helper ──────────────────────────────────────────────────
function PolicySection({ title, children }) {
  return (
    <div className="pb-3 border-b border-slate-100 last:border-0">
      <p className="font-black text-slate-800 text-[11px] uppercase tracking-wider mb-1.5">{title}</p>
      <div className="text-slate-600 leading-relaxed space-y-1.5">{children}</div>
    </div>
  );
}

// ─── Privacy Policy Content ─────────────────────────────────────────────────
export function PrivacyPolicyContent() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100 gap-2">
        <span className="text-[11px] font-bold text-[#173F35] bg-[#F5F7F2] px-2.5 py-1 rounded-md shrink-0">Version {CURRENT_PRIVACY_VERSION}</span>
        <span className="text-[11px] text-slate-400 font-medium truncate">Effective upon installation</span>
      </div>

      <PolicySection title="1. Privacy Statement & Overview">
        <p>
          {BRAND_CONFIG.companyName} respects your privacy and is committed to protecting your business data.
          {BRAND_CONFIG.productName} is designed as a secure, local-first quotation management application.
        </p>
      </PolicySection>

      <PolicySection title="2. Local-Only Data Storage">
        <p>
          All information entered into {BRAND_CONFIG.fullName} — including company profiles, client contacts,
          itemized rates, quotation drafts, and configurations — is stored <strong>exclusively on your local device</strong> using
          IndexedDB and browser LocalStorage.
        </p>
      </PolicySection>

      <PolicySection title="3. Data We Do Not Collect">
        <p>We do not collect, transmit, or sell any of your business or client data:</p>
        <ul className="list-disc ml-5 space-y-1 text-slate-600">
          <li>No customer or client contacts are transmitted to external servers</li>
          <li>No pricing, financial, or quotation figures are tracked</li>
          <li>No personal identification or device telemetry is collected</li>
        </ul>
      </PolicySection>

      <PolicySection title="4. Backup and Google Drive Sync">
        <p>
          Data backup and Google Drive synchronization are initiated <strong>solely upon your explicit command</strong>.
          Backup files and Google Drive links remain under your direct account credentials and control.
        </p>
      </PolicySection>

      <PolicySection title="5. PDF Generation & Document Privacy">
        <p>
          All PDF quotation documents and print previews are rendered directly on your local device client-side.
          Generated files are not stored on remote servers.
        </p>
      </PolicySection>

      <PolicySection title="6. User Control & Permanent Data Deletion">
        <p>
          You have full control over your data. You may export your complete database or permanently wipe all local records
          at any time via <strong>Settings → Storage Manager</strong>.
        </p>
      </PolicySection>

      <PolicySection title="7. Contact & Official Inquiries">
        <p>
          For privacy inquiries or technical support, contact {BRAND_CONFIG.companyName} at:{" "}
          <a href={`mailto:${BRAND_CONFIG.supportEmail}`} className="text-[#173F35] font-bold underline break-all">
            {BRAND_CONFIG.supportEmail}
          </a>
        </p>
      </PolicySection>
    </div>
  );
}

// ─── Terms & Conditions Content ──────────────────────────────────────────────
export function TermsContent() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100 gap-2">
        <span className="text-[11px] font-bold text-[#173F35] bg-[#F5F7F2] px-2.5 py-1 rounded-md shrink-0">Version {CURRENT_TERMS_VERSION}</span>
        <span className="text-[11px] text-slate-400 font-medium truncate">Effective upon acceptance</span>
      </div>

      <PolicySection title="1. Purpose of the Software">
        <p>
          {BRAND_CONFIG.fullName} is a professional tool designed to assist contractors, businesses, and professionals in generating,
          organizing, and exporting commercial quotations and estimates.
        </p>
      </PolicySection>

      <PolicySection title="2. User Responsibility for Accuracy">
        <p>
          The user is solely responsible for verifying the accuracy of all quotation data, including quantities, dimensions,
          labour and material unit rates, discount calculations, taxes, client details, and company representation.
        </p>
      </PolicySection>

      <PolicySection title="3. Commercial Review Before Distribution">
        <p>
          Generated quotation documents reflect user input. Users must review all draft documents thoroughly before distributing,
          signing, or presenting quotes to clients.
        </p>
      </PolicySection>

      <PolicySection title="4. Data Backup Responsibility">
        <p>
          Users are advised to perform regular backups of quotation databases using the built-in backup tools.
          {BRAND_CONFIG.companyName} is not responsible for data loss arising from hardware failure, operating system cleanups, or browser cache purges.
        </p>
      </PolicySection>

      <PolicySection title="5. Limitation of Liability">
        <p>
          {BRAND_CONFIG.productName} is provided on an "as-is" basis. {BRAND_CONFIG.companyName} is not liable for commercial disputes,
          pricing discrepancies, or business decisions made using generated quotations.
        </p>
      </PolicySection>

      <PolicySection title="6. Updates to Terms">
        <p>
          These Terms &amp; Conditions may be updated periodically to reflect new features or regulatory requirements.
          Continued use following version updates constitutes agreement to the revised terms.
        </p>
      </PolicySection>

      <PolicySection title="7. Contact & Official Website">
        <p>
          Official website:{" "}
          <a href={BRAND_CONFIG.officialWebsiteUrl} target="_blank" rel="noopener noreferrer" className="text-[#173F35] font-bold underline break-all">
            {BRAND_CONFIG.officialWebsite}
          </a>
        </p>
      </PolicySection>
    </div>
  );
}

// ─── Scrollable Legal Modal ──────────────────────────────────────────────────
export function LegalModal({ title, subtitle, icon: Icon, accentColor, children, onClose }) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-xl flex flex-col rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-slate-200 max-h-[90vh] sm:max-h-[85vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-4 sm:px-6 py-3.5 sm:py-4.5 border-b border-slate-100 bg-slate-50/70 shrink-0">
          <div
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${accentColor}15`, color: accentColor }}
          >
            <Icon size={19} strokeWidth={2.2} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xs sm:text-sm font-black text-slate-900 leading-tight truncate">{title}</h2>
            <p className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate">{subtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors text-base sm:text-lg font-bold cursor-pointer shrink-0"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1 px-4 sm:px-6 py-4 sm:py-5 text-xs text-slate-700 leading-relaxed overscroll-contain">
          {children}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 sm:py-3.5 border-t border-slate-100 flex items-center justify-between bg-slate-50/50 gap-2 shrink-0">
          <p className="text-[10px] text-slate-400 font-semibold truncate">{BRAND_CONFIG.fullName}</p>
          <button
            onClick={onClose}
            className="px-4 sm:px-5 py-2 rounded-xl bg-[#173F35] hover:bg-[#112F28] text-white text-xs font-bold transition-colors cursor-pointer shadow-xs shrink-0"
          >
            Close &amp; Return
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Legal Document Review Card ──────────────────────────────────────────────
function LegalReviewCard({ icon: Icon, title, description, actionText, onReview, accentColor }) {
  return (
    <div
      onClick={onReview}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onReview();
        }
      }}
      role="button"
      tabIndex={0}
      className="group flex flex-col sm:flex-row sm:items-center justify-between p-3.5 sm:p-4.5 rounded-2xl bg-white border border-slate-200/90 hover:border-[#173F35]/40 hover:shadow-md transition-all cursor-pointer select-none gap-2.5 sm:gap-3 focus:outline-none focus:ring-2 focus:ring-[#173F35]/20"
    >
      <div className="flex items-start sm:items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 mt-0.5 sm:mt-0 shadow-2xs"
          style={{ backgroundColor: `${accentColor}12`, color: accentColor }}
        >
          <Icon size={20} strokeWidth={2.2} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-xs font-black text-slate-900 group-hover:text-[#173F35] transition-colors leading-tight">
            {title}
          </h3>
          <p className="text-[11px] text-slate-500 font-medium leading-normal mt-0.5 break-words">
            {description}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end sm:justify-start gap-1 shrink-0 sm:ml-2 sm:pl-3 sm:border-l sm:border-slate-100 text-[11px] font-bold text-[#173F35] group-hover:translate-x-0.5 transition-transform pt-1 sm:pt-0 border-t border-slate-100/70 sm:border-t-0">
        <span className="truncate">{actionText}</span>
        <ChevronRight size={14} className="shrink-0" />
      </div>
    </div>
  );
}

// ─── Master Legal Consent Screen ─────────────────────────────────────────────
export default function LegalConsent({ onAccept }) {
  const [agreed, setAgreed] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const handleAccept = () => {
    if (!agreed) return;
    saveConsent();
    if (onAccept) onAccept();
  };

  return (
    <>
      {/* ── Document Modals ───────────────────────────────────────────── */}
      {showTermsModal && (
        <LegalModal
          title="Terms & Conditions"
          subtitle={`${BRAND_CONFIG.fullName} — Terms of Use (v${CURRENT_TERMS_VERSION})`}
          icon={FileText}
          accentColor="#173F35"
          onClose={() => setShowTermsModal(false)}
        >
          <TermsContent />
        </LegalModal>
      )}

      {showPrivacyModal && (
        <LegalModal
          title="Privacy Policy"
          subtitle={`${BRAND_CONFIG.fullName} — Privacy & Security (v${CURRENT_PRIVACY_VERSION})`}
          icon={Shield}
          accentColor="#107C41"
          onClose={() => setShowPrivacyModal(false)}
        >
          <PrivacyPolicyContent />
        </LegalModal>
      )}

      {/* ── Screen Canvas ────────────────────────────────────────────── */}
      <div className="min-h-screen w-full bg-[#F5F7F2] flex items-center justify-center px-3.5 py-6 sm:p-6 md:py-10 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] font-sans text-slate-900 antialiased selection:bg-[#6F9585] selection:text-white overflow-y-auto box-border">
        
        {/* Main Consent Card */}
        <div className="w-full max-w-md lg:max-w-lg bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-[0_12px_40px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col my-auto animate-in fade-in-95 duration-200 box-border">
          
          {/* Top Brand Stripe */}
          <div className="h-1.5 w-full bg-gradient-to-r from-[#173F35] via-[#107C41] to-[#6F9585] shrink-0" />

          <div className="p-4.5 sm:p-7 md:p-8 flex flex-col space-y-4.5 sm:space-y-6">

            {/* Brand Logo & Header */}
            <div className="flex flex-col items-center text-center space-y-2.5 sm:space-y-3">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[#173F35]/5 border border-[#173F35]/15 flex items-center justify-center shadow-xs shrink-0 p-1.5">
                <img
                  src="/logo.png"
                  alt={BRAND_CONFIG.fullName}
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>

              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 leading-tight">
                  Welcome to Zogoal
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-sm px-1 leading-normal">
                  Please review our Terms &amp; Conditions and Privacy Policy before continuing.
                </p>
              </div>
            </div>

            {/* Error State if Triggered */}
            {loadError ? (
              <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertCircle size={16} className="text-amber-600 shrink-0" />
                  <span className="truncate">Unable to verify legal document versions.</span>
                </div>
                <button
                  onClick={() => setLoadError(false)}
                  className="font-bold flex items-center gap-1 text-amber-800 hover:underline shrink-0"
                >
                  <RefreshCw size={12} /> Retry
                </button>
              </div>
            ) : null}

            {/* Document Review Cards */}
            <div className="space-y-2.5 sm:space-y-3">
              <LegalReviewCard
                icon={FileText}
                title="Terms & Conditions"
                description="User guidelines, responsibilities, and quotation terms."
                actionText="Review Terms & Conditions"
                accentColor="#173F35"
                onReview={() => setShowTermsModal(true)}
              />

              <LegalReviewCard
                icon={Shield}
                title="Privacy Policy"
                description="Your business data is stored locally with zero tracking."
                actionText="Review Privacy Policy"
                accentColor="#107C41"
                onReview={() => setShowPrivacyModal(true)}
              />
            </div>

            {/* Acceptance Checkbox Card */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-[#F5F7F2]/80 border border-[#D7E1DA] active:bg-[#E8EFEA]/40 transition-colors">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <div className="relative flex items-center mt-0.5 shrink-0">
                  <input
                    type="checkbox"
                    id="legal-agreement-checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="w-5 h-5 rounded-lg border-2 border-slate-300 text-[#173F35] focus:ring-[#173F35]/20 focus:ring-offset-0 cursor-pointer accent-[#173F35]"
                  />
                </div>
                <span className="text-xs font-semibold text-slate-700 leading-relaxed break-words flex-1">
                  I have read and agree to the{" "}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowTermsModal(true);
                    }}
                    className="font-bold text-[#173F35] hover:underline underline-offset-2 inline"
                  >
                    Terms &amp; Conditions
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowPrivacyModal(true);
                    }}
                    className="font-bold text-[#107C41] hover:underline underline-offset-2 inline"
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-1">
              <button
                id="accept-and-continue-btn"
                onClick={handleAccept}
                disabled={!agreed}
                className={`w-full py-3.5 sm:py-4 px-4 rounded-2xl font-black text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 transition-all duration-200 shadow-sm min-h-[48px] ${
                  agreed
                    ? "bg-[#173F35] hover:bg-[#112F28] active:scale-[0.99] text-white cursor-pointer shadow-[#173F35]/20"
                    : "bg-slate-200 text-slate-400 cursor-not-allowed"
                }`}
              >
                <span>Accept &amp; Continue</span>
                <ArrowRight size={16} />
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] text-slate-400 font-medium text-center px-2">
                <Lock size={12} className="text-slate-400 shrink-0" />
                <span>Protected by local-first device encryption</span>
              </div>
            </div>

          </div>

          {/* Footer Metadata */}
          <div className="px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-100 text-center shrink-0">
            <p className="text-[10px] text-slate-400 font-medium truncate sm:whitespace-normal">
              © {BRAND_CONFIG.companyName} · {BRAND_CONFIG.fullName}
            </p>
          </div>

        </div>

      </div>
    </>
  );
}
