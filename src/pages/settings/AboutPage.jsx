import React, { useState, useEffect } from "react";
import {
  Building2, FileText, Layout, Calculator, FileDown, Eye, Printer, Share2,
  BookOpen, HardDrive, Cloud, Image as ImageIcon, ShieldCheck, Globe,
  ExternalLink, Mail, Lock, CheckCircle2, ChevronRight, Check
} from "lucide-react";
import { localDB } from "../../utils/localDB";
import { googleDriveProvider } from "../../utils/googleDriveProvider";
import BRAND_CONFIG from "../../config/branding";
import {
  LegalModal,
  TermsContent,
  PrivacyPolicyContent,
  CURRENT_TERMS_VERSION,
  CURRENT_PRIVACY_VERSION,
} from "../LegalConsent";

/**
 * ℹ️ AboutZogoalSection Component
 * Production-grade SaaS About section for Zogoal QuoteGen Pro.
 */
export function AboutZogoalSection({ goToHelp }) {
  const [activeProfile, setActiveProfile] = useState(null);
  const [isDriveConnected, setIsDriveConnected] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  useEffect(() => {
    try {
      const active = localDB.getActiveCompanyProfile();
      setActiveProfile(active);
    } catch {
      /* fallback */
    }

    googleDriveProvider.isConnected().then((connected) => {
      setIsDriveConnected(connected);
    }).catch(() => {
      setIsDriveConnected(false);
    });
  }, []);

  const appInfoList = [
    { label: "Application Version", value: BRAND_CONFIG.version || "1.0.0" },
    { label: "Build Number", value: BRAND_CONFIG.buildNumber || "2026.08.20" },
    { label: "Release Date", value: BRAND_CONFIG.releaseDate || "August 20, 2026" },
    { label: "License", value: BRAND_CONFIG.license || "Professional" },
    { label: "Current Workspace", value: activeProfile?.companyName || "Default Workspace" },
    { label: "Developer", value: BRAND_CONFIG.companyName || "Zogoal" },
    {
      label: "Website",
      value: BRAND_CONFIG.officialWebsite || "zogoal.com",
      isLink: true,
      url: BRAND_CONFIG.officialWebsiteUrl || "https://zogoal.com"
    },
  ];

  const productFeatures = [
    {
      icon: Building2,
      title: "Multi-Company Profiles",
      desc: "Manage multiple business profiles and company details."
    },
    {
      icon: FileText,
      title: "Professional Quotation Creation",
      desc: "Create detailed quotations with items, rates, and terms."
    },
    {
      icon: Layout,
      title: "Multiple Quotation Templates",
      desc: "Switch between Corporate, Minimal, Construction, Luxury, and Paint themes."
    },
    {
      icon: Calculator,
      title: "Automatic Tax Calculation",
      desc: "Automatic GST, tax percentage, and grand total calculations."
    },
    {
      icon: FileDown,
      title: "Professional PDF Export",
      desc: "Generate high-resolution A4 vector PDF documents."
    },
    {
      icon: Eye,
      title: "PDF Preview",
      desc: "Real-time A4 printable document preview."
    },
    {
      icon: Printer,
      title: "Print Quotations",
      desc: "Direct hardware printing and browser print support."
    },
    {
      icon: Share2,
      title: "PDF File Sharing",
      desc: "Share binary PDF documents via WhatsApp, Gmail, Drive, and apps."
    },
    {
      icon: BookOpen,
      title: "Quotation Library",
      desc: "Manage saved quotation history and drafts."
    },
    {
      icon: HardDrive,
      title: "Local Data Storage",
      desc: "Secure offline-first local data persistence."
    },
    {
      icon: Cloud,
      title: "Google Drive Backup",
      desc: "Optional Google Drive backup and synchronization."
    },
    {
      icon: ImageIcon,
      title: "Company Branding & Logo",
      desc: "Upload custom company logo, watermark, and signature."
    },
  ];

  const productCapabilities = [
    {
      title: "Quotation Management",
      desc: "Create and manage professional business quotations."
    },
    {
      title: "Company Management",
      desc: "Manage multiple company profiles and business information."
    },
    {
      title: "PDF Documents",
      desc: "Generate professional quotation PDFs for download, printing, and sharing."
    },
    {
      title: "Data Management",
      desc: "Maintain quotation and company data using secure local storage."
    },
    {
      title: "Cloud Backup",
      desc: "Optional Google Drive backup and synchronization."
    },
  ];

  return (
    <div className="space-y-5 text-[#173F35] font-sans w-full max-w-full overflow-x-hidden">
      
      {/* ── 1. PRODUCT HEADER ── */}
      <div className="bg-white border border-[#D7E1DA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border-b border-[#E8EFEA] pb-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#173F35] p-2.5 flex items-center justify-center shrink-0 border border-[#173F35] shadow-xs">
            <img
              src={activeProfile?.companyLogo || "/logo.png"}
              alt="Zogoal Logo"
              className="w-full h-full object-contain"
              onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = "none";
              }}
            />
            <span className="text-white font-bold text-xl hidden group-has-[img[style*='display: none']]:inline">Z</span>
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-2xl font-bold text-[#173F35] tracking-tight">
                About Zogoal QuoteGen Pro
              </h1>
              <span className="px-2 py-0.5 rounded bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA] text-xs font-mono font-bold">
                v{BRAND_CONFIG.version || "1.0.0"}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-[#6F9585] mt-0.5">
              Professional Quotation Management Software
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#5D7169] leading-relaxed">
          Zogoal QuoteGen Pro is a professional quotation management application for creating, managing, previewing, exporting, printing, and sharing business quotations.
        </p>
      </div>

      {/* ── 2. APPLICATION INFORMATION ── */}
      <div className="bg-white border border-[#D7E1DA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#5D7169] border-b border-[#E8EFEA] pb-2 font-mono">
          APPLICATION INFORMATION
        </h2>

        <div className="divide-y divide-[#E8EFEA]">
          {appInfoList.map((info, idx) => (
            <div key={idx} className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs sm:text-sm">
              <span className="font-semibold text-[#5D7169]">{info.label}</span>
              {info.isLink ? (
                <a
                  href={info.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#173F35] hover:underline flex items-center gap-1 shrink-0"
                >
                  <Globe size={13} />
                  <span>{info.value}</span>
                  <ExternalLink size={11} className="text-[#6F9585]" />
                </a>
              ) : (
                <span className="font-bold text-[#173F35]">{info.value}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── 3. SYSTEM STATUS ── */}
      <div className="bg-white border border-[#D7E1DA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#5D7169] border-b border-[#E8EFEA] pb-2 font-mono">
          SYSTEM STATUS
        </h2>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F7F2] text-[#173F35] border border-[#D7E1DA] text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            Offline Ready
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F7F2] text-[#173F35] border border-[#D7E1DA] text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
            Secure Local Storage
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F7F2] text-[#173F35] border border-[#D7E1DA] text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
            PDF Export Ready
          </span>

          {isDriveConnected ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA] text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              Google Drive Connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F7F2] text-[#5D7169] border border-[#D7E1DA] text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
              Google Drive Not Connected
            </span>
          )}
        </div>
      </div>

      {/* ── 4. PRODUCT FEATURES ── */}
      <div className="bg-white border border-[#D7E1DA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#5D7169] border-b border-[#E8EFEA] pb-2 font-mono">
          PRODUCT FEATURES
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {productFeatures.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[#F5F7F2] border border-[#D7E1DA] hover:border-[#173F35] transition-colors flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-white border border-[#D7E1DA] text-[#173F35] flex items-center justify-center shrink-0 mt-0.5">
                  <Icon size={16} />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#173F35]">{feat.title}</h3>
                  <p className="text-[11px] text-[#5D7169] mt-0.5 leading-snug">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── 5. PRODUCT CAPABILITIES ── */}
      <div className="bg-white border border-[#D7E1DA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#5D7169] border-b border-[#E8EFEA] pb-2 font-mono">
          PRODUCT CAPABILITIES
        </h2>

        <div className="space-y-3">
          {productCapabilities.map((cap, idx) => (
            <div key={idx} className="p-3 bg-[#F5F7F2] border border-[#D7E1DA] rounded-xl">
              <h3 className="text-xs font-bold text-[#173F35]">{cap.title}</h3>
              <p className="text-[11px] text-[#5D7169] mt-0.5">{cap.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── 6. ABOUT ZOGOAL ── */}
      <div className="bg-white border border-[#D7E1DA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-3">
        <div className="flex items-center gap-3 border-b border-[#E8EFEA] pb-3">
          <div className="w-9 h-9 rounded-lg bg-[#173F35] text-white flex items-center justify-center font-bold text-sm shrink-0">
            Z
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#173F35]">ABOUT ZOGOAL</h2>
            <p className="text-[11px] text-[#5D7169]">Digital products &amp; custom software solutions</p>
          </div>
        </div>

        <p className="text-xs text-[#5D7169] leading-relaxed">
          Zogoal is a software company providing custom software solutions, digital products, freelancing services, and project development.
        </p>

        <div className="pt-1">
          <a
            href={BRAND_CONFIG.officialWebsiteUrl || "https://zogoal.com"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#F5F7F2] hover:bg-[#E8EFEA] border border-[#D7E1DA] text-[#173F35] rounded-lg text-xs font-bold transition-colors"
          >
            <Globe size={13} />
            <span>zogoal.com</span>
            <ExternalLink size={11} className="text-[#6F9585]" />
          </a>
        </div>
      </div>

      {/* ── Document Modals (Reused from single source of truth) ── */}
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
          icon={ShieldCheck}
          accentColor="#107C41"
          onClose={() => setShowPrivacyModal(false)}
        >
          <PrivacyPolicyContent />
        </LegalModal>
      )}

      {/* ── 7. LEGAL & SUPPORT ── */}
      <div className="bg-white border border-[#D7E1DA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#5D7169] border-b border-[#E8EFEA] pb-2 font-mono">
          LEGAL &amp; SUPPORT
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => setShowPrivacyModal(true)}
            className="p-3 bg-[#F5F7F2] hover:bg-[#E8EFEA] border border-[#D7E1DA] rounded-xl text-center text-xs font-bold text-[#173F35] transition-colors flex flex-col items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck size={16} className="text-[#173F35]" />
            <span>Privacy Policy</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTermsModal(true)}
            className="p-3 bg-[#F5F7F2] hover:bg-[#E8EFEA] border border-[#D7E1DA] rounded-xl text-center text-xs font-bold text-[#173F35] transition-colors flex flex-col items-center justify-center gap-1.5 cursor-pointer"
          >
            <FileText size={16} className="text-[#173F35]" />
            <span>Terms &amp; Conditions</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (goToHelp) goToHelp();
              else window.location.href = `mailto:${BRAND_CONFIG.supportEmail || "support@zogoal.com"}`;
            }}
            className="p-3 bg-[#F5F7F2] hover:bg-[#E8EFEA] border border-[#D7E1DA] rounded-xl text-center text-xs font-bold text-[#173F35] transition-colors flex flex-col items-center justify-center gap-1.5 cursor-pointer"
          >
            <Mail size={16} className="text-[#173F35]" />
            <span>Contact Support</span>
          </button>

          <a
            href={BRAND_CONFIG.officialWebsiteUrl || "https://zogoal.com"}
            target="_blank"
            rel="noopener noreferrer"
            className="p-3 bg-[#F5F7F2] hover:bg-[#E8EFEA] border border-[#D7E1DA] rounded-xl text-center text-xs font-bold text-[#173F35] transition-colors flex flex-col items-center justify-center gap-1.5"
          >
            <Globe size={16} className="text-[#173F35]" />
            <span>Zogoal Website</span>
          </a>
        </div>
      </div>

    </div>
  );
}

export default function AboutPage({ onBack, goToHelp }) {
  return (
    <div className="bg-[#F5F7F2] min-h-screen font-sans p-4 sm:p-8 max-w-4xl mx-auto space-y-6">
      <AboutZogoalSection goToHelp={goToHelp} />
    </div>
  );
}
