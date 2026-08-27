import React, { memo } from "react";
import {
  LayoutGrid,
  FilePlus,
  Eye,
  Download,
  Settings,
} from "lucide-react";

const TABS = [
  { key: "dashboard",  label: "Dashboard",  icon: LayoutGrid },
  { key: "create",     label: "Create",     icon: FilePlus },
  { key: "preview",    label: "Preview",    icon: Eye },
  { key: "export",     label: "Export",     icon: Download },
  { key: "settings",   label: "Settings",   icon: Settings },
];

function BottomNavigation({ activeTab, onTabChange, active, navigate, onSelect }) {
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

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-auto print:hidden lg:hidden">
      <nav className="w-full bg-white border-t border-[#D7E1DA] pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))] px-2 shadow-2xs">
        <div className="grid grid-cols-5 max-w-lg mx-auto h-[54px] w-full">
          {TABS.map(({ key, label, icon: Icon }) => {
            const isActive = currentActive === key || (key === "settings" && ["settings", "company-profiles", "company-workspace", "cloud", "edit-profile"].includes(currentActive));
            return (
              <button
                key={key}
                onClick={() => handleNavigation(key)}
                className="flex flex-col items-center justify-center h-full w-full cursor-pointer select-none group relative transition-colors py-1"
                aria-label={label}
              >
                <div
                  className={`w-10 h-7 rounded-md flex items-center justify-center transition-colors ${
                    isActive
                      ? "bg-[#E8EFEA] text-[#173F35] border border-[#D7E1DA]"
                      : "bg-transparent text-[#5D7169] hover:text-[#173F35]"
                  }`}
                >
                  <Icon
                    size={18}
                    strokeWidth={isActive ? 2.2 : 1.7}
                  />
                </div>

                <span
                  className={`text-[10px] sm:text-[11px] tracking-tight leading-none mt-1 transition-colors ${
                    isActive ? "font-bold text-[#173F35]" : "font-medium text-[#5D7169]"
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default memo(BottomNavigation);
