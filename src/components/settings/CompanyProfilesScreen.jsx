import React, { useState } from "react";
import {
  Building2, Star, Trash2, Copy, Download, Upload, Plus, X, Edit2, Check,
  ChevronRight, ArrowLeft, MoreVertical, Sparkles, ShieldCheck, AlertTriangle
} from "lucide-react";
import { localDB } from "../../utils/localDB";
import CreateCompanyModal from "./CreateCompanyModal";
import CompanyWorkspaceScreen from "./CompanyWorkspaceScreen";

/**
 * 🏢 CompanyProfilesScreen Component
 * Dedicated Management Screen for Multi-Company Profiles in Zogoal QuoteGen Pro.
 */
export default function CompanyProfilesScreen({
  isOpen = true,
  onClose,
  onSelectProfile,
  onProfilesUpdated,
  goToCompanyWorkspace
}) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState(null);
  const [toastMessage, setToastMessage] = useState("");

  // Delete Confirmation Modal State
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, profileId: null, profileName: "" });

  if (selectedWorkspaceId && !goToCompanyWorkspace) {
    return (
      <CompanyWorkspaceScreen
        profileId={selectedWorkspaceId}
        onBack={() => setSelectedWorkspaceId(null)}
        onSaved={() => {
          if (onProfilesUpdated) onProfilesUpdated();
        }}
      />
    );
  }

  const profiles = localDB.getCompanyProfiles();

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 2500);
  };

  const handleSelectCompany = (p) => {
    localDB.setActiveCompanyProfileId(p.id);
    if (goToCompanyWorkspace) {
      goToCompanyWorkspace(p.id);
    } else {
      setSelectedWorkspaceId(p.id);
    }
  };

  const handleSetDefault = (e, id) => {
    e.stopPropagation();
    localDB.setDefaultCompanyProfile(id);
    setActiveMenuId(null);
    showToast("Default company updated.");
    if (onProfilesUpdated) onProfilesUpdated();
  };

  const handleDuplicate = (e, id) => {
    e.stopPropagation();
    localDB.duplicateCompanyProfile(id);
    setActiveMenuId(null);
    showToast("Company profile duplicated.");
    if (onProfilesUpdated) onProfilesUpdated();
  };

  const promptDeleteCompany = (e, p) => {
    e.stopPropagation();
    setActiveMenuId(null);
    if (p.isDefault) {
      alert("Cannot delete the default company profile. Please set another company profile as default first.");
      return;
    }
    setDeleteModal({
      isOpen: true,
      profileId: p.id,
      profileName: p.companyName || "Unnamed Company"
    });
  };

  const confirmDeleteCompany = () => {
    if (deleteModal.profileId) {
      localDB.deleteCompanyProfile(deleteModal.profileId);
      showToast("Company profile deleted.");
      setDeleteModal({ isOpen: false, profileId: null, profileName: "" });
      if (onProfilesUpdated) onProfilesUpdated();
    }
  };

  const handleExportSingle = (e, p) => {
    e.stopPropagation();
    setActiveMenuId(null);
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(p, null, 2));
    const anchor = document.createElement("a");
    anchor.setAttribute("href", dataStr);
    anchor.setAttribute("download", `company_profile_${(p.companyName || "profile").toLowerCase().replace(/\s+/g, "_")}.json`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const handleRename = (e, id) => {
    e.stopPropagation();
    if (!editingName.trim()) return;
    const target = profiles.find((p) => p.id === id);
    if (target) {
      localDB.saveCompanyProfileById({ ...target, companyName: editingName.trim() });
      setEditingId(null);
      setEditingName("");
      setActiveMenuId(null);
      if (onProfilesUpdated) onProfilesUpdated();
    }
  };

  return (
    <div className="bg-[#F5F7F2] min-h-screen font-sans text-[#173F35] pb-32 select-none w-full overflow-x-hidden">
      
      {/* 📱 HEADER BAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#D7E1DA] shadow-2xs w-full pt-[env(safe-area-inset-top,0px)]">
        <div className="max-w-4xl mx-auto flex items-center justify-between h-14 px-3 sm:px-6 gap-3 select-none">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              onClick={onClose}
              className="p-2 text-[#5D7169] hover:text-[#173F35] hover:bg-[#F5F7F2] rounded-lg transition-colors cursor-pointer shrink-0"
              aria-label="Back"
              title="Return to Settings"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="text-base sm:text-xl font-bold text-[#173F35] tracking-tight truncate">Company Profiles</h1>
              <p className="text-xs text-[#5D7169] hidden sm:block truncate">Manage all your brands, franchises and organizations</p>
            </div>
          </div>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-3 py-1.5 sm:px-4 sm:py-2 bg-[#173F35] hover:bg-[#112F28] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs cursor-pointer transition-all"
          >
            <Plus size={15} />
            <span className="hidden sm:inline">+ Create Company</span>
            <span className="sm:hidden">+</span>
          </button>
        </div>
      </header>

      {/* 🍞 TOAST BANNER */}
      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-[100] bg-[#173F35] text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow-md flex items-center gap-2 animate-in fade-in zoom-in-95 duration-150">
          <Check size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 🏢 MAIN PROFILES LIST CONTAINER */}
      <main className="max-w-4xl mx-auto px-4 py-4 sm:py-6 space-y-4 w-full">
        
        {/* Helper Banner */}
        <div className="bg-white border border-[#D7E1DA] rounded-xl p-4 sm:p-5 text-[#173F35] shadow-2xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-[#E8EFEA] border border-[#D7E1DA] text-[#173F35] flex items-center justify-center shrink-0">
              <Building2 size={22} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#173F35]">Multi-Organization Workspaces</h3>
              <p className="text-xs text-[#5D7169] mt-0.5">Tap any company card to open its dedicated workspace settings.</p>
            </div>
          </div>
        </div>

        {/* List of Saved Companies */}
        <div className="space-y-3">
          {profiles.map((p) => {
            const isDefault = !!p.isDefault;
            const isMenuOpen = activeMenuId === p.id;
            const name = p.companyName || "Unnamed Company";

            return (
              <div
                key={p.id}
                onClick={() => handleSelectCompany(p)}
                className={`relative rounded-xl p-4 sm:p-5 border shadow-2xs hover:shadow-xs transition-all cursor-pointer group ${
                  isDefault
                    ? "bg-white border-[#173F35] ring-1 ring-[#173F35]/20"
                    : "bg-white border-[#D7E1DA] hover:border-[#173F35]"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  
                  {/* Left: Logo & Company Name */}
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-12 h-12 rounded-xl bg-[#F5F7F2] border border-[#D7E1DA] flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                      {p.companyLogo ? (
                        <img src={p.companyLogo} alt={name} className="w-full h-full object-contain p-1" />
                      ) : (
                        <Building2 size={22} className="text-[#5D7169]" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      {editingId === p.id ? (
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="px-3 py-1 bg-white border border-[#173F35] rounded-lg text-xs font-bold text-[#173F35] outline-none w-full"
                            autoFocus
                          />
                          <button
                            onClick={(e) => handleRename(e, p.id)}
                            className="p-1.5 text-[#173F35] hover:bg-[#E8EFEA] rounded-lg cursor-pointer"
                          >
                            <Check size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                          <h3 className="font-bold text-[#173F35] text-sm sm:text-base tracking-tight truncate">
                            {name}
                          </h3>
                          {isDefault && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA] text-[10px] font-bold uppercase shrink-0 font-mono">
                              <Star size={10} className="fill-[#173F35] text-[#173F35]" /> DEFAULT
                            </span>
                          )}
                        </div>
                      )}

                      <p className="text-xs text-[#5D7169] truncate mt-0.5">
                        {p.companyEmail || p.email || p.companyPhone || p.phone || "No contact info saved"}
                      </p>
                    </div>
                  </div>

                  {/* Right Actions & Options Menu */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuId(isMenuOpen ? null : p.id);
                      }}
                      className="p-2 text-[#5D7169] hover:text-[#173F35] hover:bg-[#F5F7F2] rounded-lg transition-colors cursor-pointer"
                      title="More Options"
                    >
                      <MoreVertical size={18} />
                    </button>

                    <div className="w-8 h-8 rounded-lg bg-[#F5F7F2] text-[#5D7169] group-hover:text-[#173F35] group-hover:bg-[#E8EFEA] flex items-center justify-center transition-colors">
                      <ChevronRight size={18} />
                    </div>
                  </div>
                </div>

                {/* Dropdown Options Popover Menu */}
                {isMenuOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-4 top-14 z-30 bg-white rounded-xl shadow-lg border border-[#D7E1DA] p-1.5 min-w-[170px] space-y-1 animate-in zoom-in-95 duration-150"
                  >
                    <button
                      onClick={() => handleSelectCompany(p)}
                      className="w-full px-3 py-2 text-left text-xs font-bold text-[#173F35] hover:bg-[#F5F7F2] rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Building2 size={14} /> Open / Edit
                    </button>
                    {!isDefault && (
                      <button
                        onClick={(e) => handleSetDefault(e, p.id)}
                        className="w-full px-3 py-2 text-left text-xs font-bold text-[#173F35] hover:bg-[#E8EFEA] rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Star size={14} className="fill-[#173F35]" /> Set as Default
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingId(p.id);
                        setEditingName(name);
                        setActiveMenuId(null);
                      }}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-[#173F35] hover:bg-[#F5F7F2] rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Edit2 size={14} /> Rename Company
                    </button>
                    <button
                      onClick={(e) => handleDuplicate(e, p.id)}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-[#173F35] hover:bg-[#F5F7F2] rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Copy size={14} /> Duplicate Company
                    </button>
                    <button
                      onClick={(e) => handleExportSingle(e, p)}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-[#173F35] hover:bg-[#F5F7F2] rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Download size={14} /> Export JSON
                    </button>
                    {!isDefault && (
                      <button
                        onClick={(e) => promptDeleteCompany(e, p)}
                        className="w-full px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2 transition-colors cursor-pointer border-t border-[#E8EFEA] mt-1"
                      >
                        <Trash2 size={14} /> Delete Company
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Large Bottom Create Button */}
        <div className="pt-2">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="w-full py-3.5 bg-white hover:bg-[#E8EFEA] border-2 border-dashed border-[#D7E1DA] hover:border-[#173F35] text-[#173F35] font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs"
          >
            <Plus size={16} /> + CREATE NEW COMPANY
          </button>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4 border border-[#D7E1DA] animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-red-600">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </div>
              <h3 className="font-bold text-base text-[#173F35]">Delete Company?</h3>
            </div>
            <p className="text-xs text-[#5D7169]">
              This will remove the company profile <strong className="text-[#173F35]">"{deleteModal.profileName}"</strong> and its associated settings. This action cannot be undone.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setDeleteModal({ isOpen: false, profileId: null, profileName: "" })}
                className="flex-1 py-2.5 rounded-xl border border-[#D7E1DA] text-[#173F35] font-bold text-xs hover:bg-[#F5F7F2] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteCompany}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-2xs transition-colors cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Company Modal */}
      <CreateCompanyModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={(created) => {
          setIsCreateModalOpen(false);
          if (onProfilesUpdated) onProfilesUpdated();
          if (created && created.id) {
            handleSelectCompany(created);
          }
        }}
      />
    </div>
  );
}
