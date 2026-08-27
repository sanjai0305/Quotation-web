import React from "react";

export default function MobileLayout({ children, sidebar, bottomNav }) {
  return (
    <div className="w-full min-h-[100dvh] bg-[#F5F7F2] font-sans relative">
      {sidebar}
      <div className={`flex-1 min-w-0 flex flex-col min-h-screen ${sidebar ? "lg:pl-64" : ""}`}>
        <main className="flex-1 w-full relative pb-[calc(72px+env(safe-area-inset-bottom,0px))] lg:pb-0">
          {children}
        </main>
        {bottomNav}
      </div>
    </div>
  );
}
