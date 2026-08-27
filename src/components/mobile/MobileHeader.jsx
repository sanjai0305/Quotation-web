import React, { memo } from "react";
import { ArrowLeft } from "lucide-react";

function MobileHeader({ title, subtitle, onBack, right, logo = false }) {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#D7E1DA] shadow-2xs print:hidden pt-[env(safe-area-inset-top,0px)]">
      <div className="flex items-center justify-between h-14 px-4 w-full max-w-full overflow-hidden select-none">
        {/* Left Action / Brand Logo */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {onBack ? (
            <button
              onClick={onBack}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-[#173F35] hover:bg-[#E8EFEA] active:bg-[#D7E1DA] transition-colors cursor-pointer shrink-0"
              aria-label="Back"
            >
              <ArrowLeft size={20} strokeWidth={2.2} />
            </button>
          ) : logo ? (
            <div className="w-8 h-8 rounded-xl bg-white border border-[#D7E1DA] p-1 flex items-center justify-center shrink-0 shadow-xs">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
          ) : null}

          <div className="min-w-0 flex-1">
            <h1 className="text-sm font-bold text-[#173F35] tracking-tight truncate leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[11px] font-semibold text-[#5D7169] truncate -mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Right Action Container */}
        <div className="flex items-center justify-end gap-2 shrink-0">
          {right || null}
        </div>
      </div>
    </header>
  );
}

export default memo(MobileHeader);
