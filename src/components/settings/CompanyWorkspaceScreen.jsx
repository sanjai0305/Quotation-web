import React, { useState } from "react";
import { localDB } from "../../utils/localDB";
import { triggerAutoSync } from "../../utils/googleDriveProvider";
import {
  Building2, Landmark, FileCheck, FileText, Cloud, CheckCircle2, Save,
  ArrowLeft, Star, Image as ImageIcon, Upload, ShieldCheck, Lock, Shield,
  ChevronRight, FileSignature, Sliders, Check
} from "lucide-react";

const SUPPORTED_CURRENCIES = [
  { flag: "🇮🇳", name: "Indian Rupee", code: "INR", symbol: "₹" },
  { flag: "🇺🇸", name: "US Dollar", code: "USD", symbol: "$" },
  { flag: "🇪🇺", name: "Euro", code: "EUR", symbol: "€" },
  { flag: "🇬🇧", name: "British Pound", code: "GBP", symbol: "£" },
  { flag: "🇦🇪", name: "UAE Dirham", code: "AED", symbol: "AED" },
  { flag: "🇸🇬", name: "Singapore Dollar", code: "SGD", symbol: "$" },
  { flag: "🇨🇦", name: "Canadian Dollar", code: "CAD", symbol: "$" },
  { flag: "🇦🇺", name: "Australian Dollar", code: "AUD", symbol: "$" },
];

const SECTION_TABS = [
  { id: "all", label: "All Sections" },
  { id: "info", label: "1. 🏢 Company Info" },
  { id: "bank", label: "2. 🏦 Bank Details" },
  { id: "tax", label: "3. 📄 Tax & Billing" },
  { id: "pdf", label: "4. 📑 PDF & Documents" },
  { id: "security", label: "5. 🔐 Encryption & Permissions" },
];

/**
 * 🏢 CompanyWorkspaceScreen Component
 * Company Workspace detail page with EXACTLY 5 main sections.
 */
export default function CompanyWorkspaceScreen({ profileId, onBack, onSaved }) {
  const [savedToast, setSavedToast] = useState(false);
  const [activeTab, setActiveTab] = useState("all"); // "all" | "info" | "bank" | "tax" | "pdf" | "security"

  // Fetch target profile by profileId or fall back to active profile
  const [profile] = useState(() => {
    const list = localDB.getCompanyProfiles();
    if (profileId) {
      const found = list.find((p) => p.id === profileId);
      if (found) return found;
    }
    return localDB.getActiveCompanyProfile();
  });

  const [form, setForm] = useState({
    id: profile?.id || profileId || "cp_default",
    companyLogo: profile?.companyLogo || "",
    companyName: profile?.companyName || "Zogoal Technologies Private Limited",
    companyTagline: profile?.companyTagline || profile?.tagline || "Professional Quotation & Business Solutions",
    email: profile?.companyEmail || profile?.email || "contact@zogoal.example",
    phone: profile?.companyPhone || profile?.phone || "+91 90000 12345",
    altPhone: profile?.companyAltPhone || profile?.altPhone || "+91 90000 67890",
    website: profile?.website || "https://zogoal.example",
    address: profile?.companyAddress || profile?.address || "123 Business Avenue, Industrial Estate",
    city: profile?.city || "Salem",
    state: profile?.state || "Tamil Nadu",
    pincode: profile?.pincode || "636001",
    country: profile?.country || "India",
    gstNo: profile?.gstNo || "33ABCDE1234F1Z5",
    panNo: profile?.panNo || "ABCDE1234F",
    businessType: profile?.businessType || "Private Limited",
    timeZone: profile?.timeZone || "Asia/Kolkata (GMT+5:30)",

    // Tax & Currency
    currency: profile?.currency || "INR (₹)",
    taxPercentage: profile?.taxPercentage || "18",
    hsnCode: profile?.hsnCode || "998311",
    quotationPrefix: profile?.quotationPrefix || "QTN-",
    paymentTerms: profile?.paymentTerms || "50% Advance, 30% Mid-work, 20% Final completion",

    // Banking
    bankName: profile?.bankDetails?.bankName || profile?.bankName || "HDFC Bank",
    accountHolder: profile?.bankDetails?.accountHolder || profile?.accountHolder || "Zogoal Technologies Private Limited",
    accountNumber: profile?.bankDetails?.accountNumber || profile?.accountNumber || "50100234567890",
    ifscCode: profile?.bankDetails?.ifscCode || profile?.ifscCode || "HDFC0001234",
    branch: profile?.branch || profile?.bankDetails?.branch || "Salem Main Branch",
    accountType: profile?.bankDetails?.accountType || profile?.accountType || "Current Account",
    upiId: profile?.bankDetails?.upiId || profile?.upiId || "zogoal@hdfcbank",
    qrCodeImage: profile?.bankDetails?.qrCodeImage || profile?.qrCodeImage || "",

    // PDF & Documents Configuration
    filenameTemplate: profile?.filenameTemplate || "Quotation_<Number>",
    footerText: profile?.footerText || profile?.disclaimer || "Thank you for doing business with us.",
    companyWatermark: profile?.companyWatermark || "CONFIDENTIAL",
    signatureImage: profile?.signature?.signatureImage || profile?.signatureImage || "",
    signatoryName: profile?.signature?.name || profile?.signatoryName || "Rajesh Kumar",
    designation: profile?.signature?.designation || profile?.designation || "Authorized Signatory",

    isDefault: !!profile?.isDefault,
  });

  const handleChange = (field, val) => setForm((prev) => ({ ...prev, [field]: val }));

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setForm((prev) => ({ ...prev, companyLogo: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const handleQRCodeUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setForm((prev) => ({ ...prev, qrCodeImage: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const handleSignatureUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setForm((prev) => ({ ...prev, signatureImage: reader.result }));
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = () => {
    const updated = localDB.saveCompanyProfileById({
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

      // Tax & Currency
      currency: form.currency,
      taxPercentage: form.taxPercentage,
      hsnCode: form.hsnCode,
      quotationPrefix: form.quotationPrefix,

      // Banking
      bankDetails: {
        bankName: form.bankName,
        accountHolder: form.accountHolder,
        accountNumber: form.accountNumber,
        ifscCode: form.ifscCode,
        branch: form.branch,
        accountType: form.accountType,
        upiId: form.upiId,
        qrCodeImage: form.qrCodeImage,
      },

      // PDF & Document Configuration
      filenameTemplate: form.filenameTemplate,
      footerText: form.footerText,
      companyWatermark: form.companyWatermark,
      signatureImage: form.signatureImage,
      signatoryName: form.signatoryName,
      designation: form.designation,
      signature: {
        name: form.signatoryName,
        designation: form.designation,
        signatureImage: form.signatureImage,
      },

      isDefault: form.isDefault,
    });

    triggerAutoSync("save");
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
    if (onSaved) onSaved(updated);
  };

  return (
    <div className="bg-[#F5F7F2] min-h-screen font-sans text-[#173F35] pb-[calc(90px+env(safe-area-inset-bottom,0px))] select-none w-full max-w-full overflow-x-hidden">

      {/* ── 1. COMPACT TOP HEADER ── */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#D7E1DA] shadow-2xs w-full pt-[env(safe-area-inset-top,0px)]">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between h-14 px-3 sm:px-6 gap-2.5 select-none">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              onClick={onBack}
              className="p-1.5 text-[#5D7169] hover:text-[#173F35] hover:bg-[#F5F7F2] rounded-lg transition-colors cursor-pointer shrink-0"
              title="Return"
              aria-label="Back"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="min-w-0 flex-1 flex items-center gap-2">
              <h1 className="text-base sm:text-xl font-bold text-[#173F35] tracking-tight truncate">
                {form.companyName || "Company Profile"}
              </h1>
              {form.isDefault && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA] uppercase font-mono shrink-0">
                  DEFAULT
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={handleSaveProfile}
              className="px-3.5 py-1.5 sm:px-4 sm:py-2 bg-[#173F35] hover:bg-[#112F28] text-white font-bold text-xs rounded-lg shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Save size={14} />
              <span>Save Profile</span>
            </button>

            <div className="w-8 h-8 rounded-full bg-[#173F35] text-white font-bold text-xs flex items-center justify-center border border-[#173F35] shadow-xs shrink-0">
              {form.companyName ? form.companyName.charAt(0).toUpperCase() : "Z"}
            </div>
          </div>
        </div>
      </header>

      {/* Save Success Toast */}
      {savedToast && (
        <div className="fixed top-16 right-4 sm:right-6 z-50 bg-[#173F35] text-white px-4 py-2.5 rounded-lg shadow-md text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 size={16} />
          <span>✓ Company profile saved successfully</span>
        </div>
      )}

      {/* ── MAIN RESPONSIVE CONTAINER ── */}
      <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5">

        {/* ── BACK TO SETTINGS OVERVIEW BUTTON ── */}
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#173F35] bg-white border border-[#D7E1DA] px-3.5 py-2 rounded-xl shadow-2xs hover:bg-[#E8EFEA] transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Back to Company Profiles</span>
          </button>
        </div>

        {/* ── EXACT 5 SECTIONS TAB NAVIGATION STRIP (ONLY TAB STRIP SCROLLS) ── */}
        <div className="w-full bg-white border border-[#D7E1DA] rounded-xl p-1.5 shadow-2xs overflow-x-auto no-scrollbar flex items-center gap-1.5 snap-x">
          {SECTION_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 snap-start transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#173F35] text-white shadow-2xs"
                    : "bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA] hover:bg-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ── 1. 🏢 COMPANY INFO SECTION ── */}
        {(activeTab === "all" || activeTab === "info") && (
          <div className="w-full bg-white border border-[#D7E1DA] rounded-[16px] p-4 sm:p-6 shadow-2xs space-y-5">
            {/* Section Header */}
            <div className="border-b border-[#E8EFEA] pb-3 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base sm:text-xl font-bold text-[#173F35] flex items-center gap-2">
                  <span>🏢</span> 1. Company Information
                </h2>
                <p className="text-xs sm:text-sm text-[#5D7169] mt-0.5">
                  Company Name, Logo, Address, Phone, Email, Website, GST &amp; PAN Numbers
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-[#5D7169] bg-[#F5F7F2] border border-[#D7E1DA] px-2.5 py-1 rounded-md shrink-0">
                ID: {form.id}
              </span>
            </div>

            {/* Company Logo Upload Area */}
            <div className="p-4 sm:p-5 bg-[#F5F7F2] border border-[#D7E1DA] rounded-2xl flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <div className="w-24 h-24 sm:w-28 sm:h-28 bg-white border border-[#D7E1DA] rounded-xl p-2 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                {form.companyLogo ? (
                  <img
                    src={form.companyLogo}
                    alt={form.companyName || "Uploaded Company Logo"}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Building2 size={36} className="text-[#5D7169]" />
                )}
              </div>
              <div className="flex-1 space-y-2">
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#173F35]">Company Logo</h3>
                  <p className="text-[11px] sm:text-xs text-[#5D7169] mt-0.5">
                    Displays on top header of PDF proposal &amp; export
                  </p>
                </div>
                <div>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#D7E1DA] rounded-xl text-xs font-bold text-[#173F35] hover:bg-[#E8EFEA] cursor-pointer transition-colors shadow-2xs">
                    <Upload size={14} />
                    <span>{form.companyLogo ? "Change Logo" : "Upload Logo"}</span>
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/jpg, image/webp"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Company Information Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Row 1: Company Name & Tagline */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Company Name</label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => handleChange("companyName", e.target.value)}
                  placeholder="Zogoal Technologies Private Limited"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Tagline / Slogan</label>
                <input
                  type="text"
                  value={form.companyTagline}
                  onChange={(e) => handleChange("companyTagline", e.target.value)}
                  placeholder="Professional Quotation & Business Solutions"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              {/* Row 2: Contact Email & Phone Number */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Contact Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="contact@zogoal.example"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Phone Number</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  placeholder="+91 90000 12345"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              {/* Row 3: Alternate Phone & Website URL */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Alternate Phone</label>
                <input
                  type="text"
                  value={form.altPhone}
                  onChange={(e) => handleChange("altPhone", e.target.value)}
                  placeholder="+91 90000 67890"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Website URL</label>
                <input
                  type="text"
                  value={form.website}
                  onChange={(e) => handleChange("website", e.target.value)}
                  placeholder="https://zogoal.example"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              {/* Row 4: GST Number (GSTIN) & PAN Number */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">GST Number (GSTIN)</label>
                <input
                  type="text"
                  value={form.gstNo}
                  onChange={(e) => handleChange("gstNo", e.target.value)}
                  placeholder="33ABCDE1234F1Z5"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">PAN Number</label>
                <input
                  type="text"
                  value={form.panNo}
                  onChange={(e) => handleChange("panNo", e.target.value)}
                  placeholder="ABCDE1234F"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              {/* Row 5: Business Type & Time Zone */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Business Type</label>
                <select
                  value={form.businessType}
                  onChange={(e) => handleChange("businessType", e.target.value)}
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                >
                  <option value="Private Limited">Private Limited</option>
                  <option value="Sole Proprietorship">Sole Proprietorship</option>
                  <option value="Partnership Firm">Partnership Firm</option>
                  <option value="Limited Liability Partnership (LLP)">Limited Liability Partnership (LLP)</option>
                  <option value="Public Limited Company">Public Limited Company</option>
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Time Zone</label>
                <input
                  type="text"
                  value={form.timeZone}
                  onChange={(e) => handleChange("timeZone", e.target.value)}
                  placeholder="Asia/Kolkata (GMT+5:30)"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              {/* Row 6: Street Address (Full Width) */}
              <div className="md:col-span-2">
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Street Address</label>
                <textarea
                  rows={2}
                  value={form.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  placeholder="123 Business Avenue, Industrial Estate"
                  className="w-full bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl p-3 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              {/* Row 7: City, State, PIN Code, Country (4 columns on desktop / 2-column on mobile) */}
              <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => handleChange("city", e.target.value)}
                    placeholder="Salem"
                    className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">State</label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => handleChange("state", e.target.value)}
                    placeholder="Tamil Nadu"
                    className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">PIN Code</label>
                  <input
                    type="text"
                    value={form.pincode}
                    onChange={(e) => handleChange("pincode", e.target.value)}
                    placeholder="636001"
                    className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Country</label>
                  <input
                    type="text"
                    value={form.country}
                    onChange={(e) => handleChange("country", e.target.value)}
                    placeholder="India"
                    className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── 2. 🏦 BANK DETAILS SECTION ── */}
        {(activeTab === "all" || activeTab === "bank") && (
          <div className="w-full bg-white border border-[#D7E1DA] rounded-[16px] p-4 sm:p-6 shadow-2xs space-y-5">
            {/* Section Header */}
            <div className="border-b border-[#E8EFEA] pb-3">
              <h2 className="text-base sm:text-xl font-bold text-[#173F35] flex items-center gap-2">
                <span>🏦</span> 2. Bank Details
              </h2>
              <p className="text-xs sm:text-sm text-[#5D7169] mt-0.5">
                Bank Name, Account Holder, Account Number, IFSC, Branch, UPI ID &amp; QR Code
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Row 1: Bank Name & Account Holder Name */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Bank Name</label>
                <input
                  type="text"
                  value={form.bankName}
                  onChange={(e) => handleChange("bankName", e.target.value)}
                  placeholder="HDFC Bank"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Account Holder Name</label>
                <input
                  type="text"
                  value={form.accountHolder}
                  onChange={(e) => handleChange("accountHolder", e.target.value)}
                  placeholder="Zogoal Technologies Private Limited"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              {/* Row 2: Account Number & IFSC Code */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Account Number</label>
                <input
                  type="text"
                  value={form.accountNumber}
                  onChange={(e) => handleChange("accountNumber", e.target.value)}
                  placeholder="50100234567890"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">IFSC Code</label>
                <input
                  type="text"
                  value={form.ifscCode}
                  onChange={(e) => handleChange("ifscCode", e.target.value)}
                  placeholder="HDFC0001234"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              {/* Row 3: Branch Name & UPI ID */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Branch Name</label>
                <input
                  type="text"
                  value={form.branch}
                  onChange={(e) => handleChange("branch", e.target.value)}
                  placeholder="Salem Main Branch"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">UPI ID</label>
                <input
                  type="text"
                  value={form.upiId}
                  onChange={(e) => handleChange("upiId", e.target.value)}
                  placeholder="zogoal@hdfcbank"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              {/* Payment QR Code Upload Area */}
              <div className="md:col-span-2">
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Payment QR Code Image</label>
                <div className="p-4 sm:p-5 bg-[#F5F7F2] border border-[#D7E1DA] rounded-2xl flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 bg-white border border-[#D7E1DA] rounded-xl p-2 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                    {form.qrCodeImage ? (
                      <img
                        src={form.qrCodeImage}
                        alt="Payment QR Code"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Landmark size={36} className="text-[#5D7169]" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-[#173F35]">Payment QR Code Image</h3>
                      <p className="text-[11px] sm:text-xs text-[#5D7169] mt-0.5">
                        Upload UPI payment QR code for invoices
                      </p>
                    </div>
                    <div>
                      <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#D7E1DA] rounded-xl text-xs font-bold text-[#173F35] hover:bg-[#E8EFEA] cursor-pointer transition-colors shadow-2xs">
                        <Upload size={14} />
                        <span>{form.qrCodeImage ? "Change Payment QR Code" : "Upload Payment QR Code"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleQRCodeUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── 3. 📄 TAX & BILLING SECTION ── */}
        {(activeTab === "all" || activeTab === "tax") && (
          <div className="w-full bg-white border border-[#D7E1DA] rounded-[16px] p-4 sm:p-6 shadow-2xs space-y-5">
            <div className="border-b border-[#E8EFEA] pb-3">
              <h2 className="text-base sm:text-xl font-bold text-[#173F35] flex items-center gap-2">
                <span>📄</span> 3. Tax &amp; Billing
              </h2>
              <p className="text-xs sm:text-sm text-[#5D7169] mt-0.5">GSTIN, PAN, Default Currency, Tax Rate, HSN Code &amp; Payment Terms.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">GST Number (GSTIN)</label>
                <input
                  type="text"
                  value={form.gstNo}
                  onChange={(e) => handleChange("gstNo", e.target.value)}
                  placeholder="33ABCDE1234F1Z5"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">PAN Number</label>
                <input
                  type="text"
                  value={form.panNo}
                  onChange={(e) => handleChange("panNo", e.target.value)}
                  placeholder="ABCDE1234F"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Default Currency</label>
                <select
                  value={form.currency}
                  onChange={(e) => handleChange("currency", e.target.value)}
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c.code} value={`${c.code} (${c.symbol})`}>
                      {c.flag} {c.name} ({c.symbol})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Default GST / Tax Rate (%)</label>
                <input
                  type="number"
                  value={form.taxPercentage}
                  onChange={(e) => handleChange("taxPercentage", e.target.value)}
                  placeholder="18"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">HSN / SAC Code</label>
                <input
                  type="text"
                  value={form.hsnCode}
                  onChange={(e) => handleChange("hsnCode", e.target.value)}
                  placeholder="998311"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Quotation Prefix</label>
                <input
                  type="text"
                  value={form.quotationPrefix}
                  onChange={(e) => handleChange("quotationPrefix", e.target.value)}
                  placeholder="QTN-"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">Payment Terms</label>
                <input
                  type="text"
                  value={form.paymentTerms}
                  onChange={(e) => handleChange("paymentTerms", e.target.value)}
                  placeholder="50% Advance, 30% Mid-work, 20% Final completion"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>
            </div>
          </div>
        )}

        {/* ── 4. 📑 PDF & DOCUMENTS SECTION ── */}
        {/* ── 4. 📑 PDF & DOCUMENTS SECTION ── */}
        {(activeTab === "all" || activeTab === "pdf") && (
          <div className="w-full bg-white border border-[#D7E1DA] rounded-[16px] p-4 sm:p-6 shadow-2xs space-y-5">
            <div className="border-b border-[#E8EFEA] pb-3">
              <h2 className="text-base sm:text-xl font-bold text-[#173F35] flex items-center gap-2">
                <FileText size={20} className="text-[#173F35]" />
                <span>4. PDF &amp; Document Settings</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#5D7169] mt-0.5">
                Default filename, footer disclaimer, watermark, and digital signature authorization.
              </p>
            </div>

            <div className="space-y-4">
              {/* 1. Default Filename Template */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">
                  DEFAULT FILENAME TEMPLATE
                </label>
                <input
                  type="text"
                  value={form.filenameTemplate}
                  onChange={(e) => handleChange("filenameTemplate", e.target.value)}
                  placeholder="Quotation_<Number>"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              {/* 2. Footer Note / Disclaimer */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">
                  FOOTER NOTE / DISCLAIMER
                </label>
                <textarea
                  rows={3}
                  value={form.footerText}
                  onChange={(e) => handleChange("footerText", e.target.value)}
                  placeholder="Thank you for doing business with us."
                  className="w-full bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl p-3 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              {/* 3. Company Watermark Text */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">
                  COMPANY WATERMARK TEXT
                </label>
                <input
                  type="text"
                  value={form.companyWatermark}
                  onChange={(e) => handleChange("companyWatermark", e.target.value)}
                  placeholder="CONFIDENTIAL"
                  className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                />
              </div>

              {/* 4. Authorized Digital Signature */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">
                  AUTHORIZED DIGITAL SIGNATURE
                </label>
                <div className="flex items-center gap-4 bg-[#F5F7F2] border border-[#D7E1DA] rounded-2xl p-4">
                  <div className="w-24 h-16 rounded-xl bg-white border border-[#D7E1DA] flex items-center justify-center overflow-hidden shrink-0">
                    {form.signatureImage ? (
                      <img src={form.signatureImage} alt="Signature" className="w-full h-full object-contain p-1" />
                    ) : (
                      <FileSignature size={24} className="text-[#5D7169]" />
                    )}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <input
                      type="file"
                      id="workspaceSignatureInput"
                      accept="image/*"
                      className="hidden"
                      onChange={handleSignatureUpload}
                    />
                    <label
                      htmlFor="workspaceSignatureInput"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#D7E1DA] hover:bg-[#E8EFEA] text-[#173F35] text-xs font-bold rounded-xl cursor-pointer shadow-2xs transition-all"
                    >
                      <Upload size={14} />
                      <span>{form.signatureImage ? "Change Signature Image" : "Upload Signature Image"}</span>
                    </label>
                    <p className="text-[11px] text-[#5D7169]">Recommended: Transparent PNG with signature outline.</p>
                  </div>
                </div>
              </div>

              {/* 5 & 6. Signatory Name & Designation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">
                    AUTHORIZED SIGNATORY NAME
                  </label>
                  <input
                    type="text"
                    value={form.signatoryName}
                    onChange={(e) => handleChange("signatoryName", e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                    className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-bold text-[#173F35] mb-1.5">
                    DESIGNATION
                  </label>
                  <input
                    type="text"
                    value={form.designation}
                    onChange={(e) => handleChange("designation", e.target.value)}
                    placeholder="e.g. Authorized Signatory"
                    className="w-full h-12 bg-white border border-[#D7E1DA] focus:border-[#173F35] rounded-xl px-3.5 text-sm sm:text-base text-[#173F35] font-medium outline-none transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── 5. 🔐 ENCRYPTION & PERMISSIONS SECTION ── */}
        {(activeTab === "all" || activeTab === "security") && (
          <div className="w-full bg-white border border-[#D7E1DA] rounded-[16px] p-4 sm:p-6 shadow-2xs space-y-5">
            <div className="border-b border-[#E8EFEA] pb-3">
              <h2 className="text-base sm:text-xl font-bold text-[#173F35] flex items-center gap-2">
                <ShieldCheck size={20} className="text-[#173F35]" />
                <span>5. Encryption &amp; Permissions</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#5D7169] mt-0.5">
                Local-first data protection, document privacy, and cloud synchronization rules for this workspace.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Card 1: Local Device Data Privacy */}
              <div className="p-4 sm:p-5 bg-[#F5F7F2] border border-[#D7E1DA] rounded-2xl space-y-2.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E8EFEA] border border-[#D7E1DA] text-[#173F35] flex items-center justify-center shrink-0">
                      <Lock size={18} />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-[#173F35]">Local-First Device Privacy</h3>
                      <p className="text-[11px] text-[#5D7169]">Client-Side Storage &amp; Isolation</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#5D7169] leading-relaxed pt-2">
                    All company workspace records — including banking information, tax identifiers, quotation line items, and custom themes — are stored locally on your device with zero remote server tracking.
                  </p>
                </div>

                <div className="pt-2 border-t border-[#D7E1DA]/60 flex items-center gap-1.5 text-[11px] font-semibold text-[#173F35]">
                  <Check size={14} className="text-[#107C41]" />
                  <span>Isolated to your local browser &amp; app storage</span>
                </div>
              </div>

              {/* Card 2: Cloud Sync & Export Security */}
              <div className="p-4 sm:p-5 bg-[#F5F7F2] border border-[#D7E1DA] rounded-2xl space-y-2.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E8EFEA] border border-[#D7E1DA] text-[#173F35] flex items-center justify-center shrink-0">
                      <Cloud size={18} />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-[#173F35]">Cloud Sync &amp; Export Security</h3>
                      <p className="text-[11px] text-[#5D7169]">User-Directed Authentication</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#5D7169] leading-relaxed pt-2">
                    Google Drive backups and PDF exports execute directly on your device under your personal Google account OAuth2 authorization. Quotation PDFs are generated locally prior to sharing.
                  </p>
                </div>

                <div className="pt-2 border-t border-[#D7E1DA]/60 flex items-center gap-1.5 text-[11px] font-semibold text-[#173F35]">
                  <Check size={14} className="text-[#107C41]" />
                  <span>Authenticated via official Google OAuth2</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Save Action Button */}
        <div className="pt-2">
          <button
            onClick={handleSaveProfile}
            className="w-full h-12 sm:h-14 bg-[#173F35] hover:bg-[#112F28] text-white font-bold text-sm sm:text-base rounded-xl shadow-2xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Save size={18} />
            <span>Save Profile</span>
          </button>
        </div>

      </main>
    </div>
  );
}
