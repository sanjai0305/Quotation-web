import React, { memo } from "react";
import {
  LayoutGrid,
  FilePlus,
  Eye,
  Download,
  Settings,
} from "lucide-react";
import { localDB } from "../../utils/localDB";

const TABS = [
  { key: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { key: "create", label: "Create", icon: FilePlus },
  { key: "preview", label: "Preview", icon: Eye },
  { key: "export", label: "Export", icon: Download },
  { key: "settings", label: "Settings", icon: Settings },
];

function SidebarNavigation({ activeTab, onTabChange, active, navigate, onSelect }) {
  const currentActive = activeTab || active || "dashboard";

  const handleNavigation = (tabKey) => {
    if (typeof onTabChange === "function") {
      onTabChange(tabKey);
    } else if (typeof navigate === "function") {
      navigate(tabKey);
    } else if (typeof onSelect === "function") {
      onSelect(tabKey);
    }
  };

  const activeCompany = localDB.getActiveCompanyProfile ? localDB.getActiveCompanyProfile() : null;
  const companyName = activeCompany?.companyName || "Zogoal Enterprise";

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-[#D7E1DA] h-screen shrink-0 flex-col justify-between p-4 z-40 select-none print:hidden">
      {/* Top Brand & Navigation */}
      <div className="flex flex-col gap-6">
        {/* Brand Header */}
        <div
          onClick={() => handleNavigation("dashboard")}
          className="flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-[#F5F7F2] transition-colors cursor-pointer group"
          role="button"
          tabIndex={0}
        >
          <div className="w-10 h-10 rounded-xl bg-white border border-[#D7E1DA] p-1 flex items-center justify-center shrink-0 shadow-2xs">
            <img src="/logo.png" alt="Zogoal Logo" className="w-full h-full object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold text-[#173F35] tracking-tight truncate leading-tight">
              QuoteGen Pro
            </div>
            <div className="text-[11px] font-medium text-[#5D7169] truncate">
              {companyName}
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col gap-1.5" aria-label="Desktop Main Navigation">
          {TABS.map(({ key, label, icon: Icon }) => {
            const isActive = currentActive === key || (key === "settings" && ["settings", "company-profiles", "company-workspace", "cloud", "edit-profile"].includes(currentActive));
            return (
              <button
                key={key}
                onClick={() => handleNavigation(key)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs transition-colors w-full cursor-pointer select-none text-left ${
                  isActive
                    ? "bg-[#E8EFEA] text-[#173F35] font-bold border border-[#D7E1DA] shadow-2xs"
                    : "text-[#5D7169] hover:text-[#173F35] hover:bg-[#F5F7F2] font-medium border border-transparent"
                }`}
                aria-label={label}
                aria-current={isActive ? "page" : undefined}
              >
                <div
                  className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                    isActive
                      ? "text-[#173F35]"
                      : "text-[#5D7169] group-hover:text-[#173F35]"
                  }`}
                >
                  <Icon
                    size={18}
                    strokeWidth={isActive ? 2.2 : 1.7}
                  />
                </div>
                <span className="truncate tracking-tight text-xs">{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Brand Indicator */}
      <div className="pt-4 border-t border-[#E8EFEA] px-2">
        <div className="text-[10px] text-[#5D7169] font-medium tracking-tight">
          Zogoal QuoteGen Pro
        </div>
        <div className="text-[9px] text-[#5D7169]/70 font-mono mt-0.5">
          v1.0.0 Enterprise
        </div>
      </div>
    </aside>
  );
}

export default memo(SidebarNavigation);
