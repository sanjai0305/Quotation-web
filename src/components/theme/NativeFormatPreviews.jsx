import React from "react";
import { FileCode } from "lucide-react";
import { extractQuotationModel } from "../../utils/quotationMapper";
import QuotationTemplate from "../quotation/QuotationTemplate";

/**
 * 📝 WORD NATIVE EDITABLE DOCUMENT TEMPLATE
 * Replaces PDF layout with a real Microsoft Word document layout preview.
 */
export function WordNativeTemplate({ data }) {
  if (!data) return null;

  const m = extractQuotationModel(data);
  const refNo = m.referenceNo;

  return (
    <div className="w-full bg-white text-slate-900 font-sans rounded-xl border border-slate-300 shadow-xl overflow-hidden animate-in fade-in duration-200">
      {/* ── 1. WORD TITLE BAR & RIBBON ── */}
      <div className="bg-[#2B579A] text-white px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode size={18} className="text-white shrink-0" />
          <span className="text-xs font-bold tracking-wide truncate">
            {refNo}.docx — Microsoft Word Document
          </span>
        </div>
        <div className="text-[10px] font-mono bg-blue-900/80 px-2.5 py-0.5 rounded text-blue-100">
          EDITABLE DOCUMENT
        </div>
      </div>

      {/* Word Ribbon Tools Menu */}
      <div className="bg-[#F3F2F1] border-b border-slate-200 px-4 py-1.5 flex items-center gap-4 text-xs font-medium text-slate-700 select-none overflow-x-auto no-scrollbar">
        <span className="text-[#2B579A] font-bold border-b-2 border-[#2B579A] pb-1">Home</span>
        <span className="hover:text-slate-900">Insert</span>
        <span className="hover:text-slate-900">Layout</span>
        <span className="hover:text-slate-900">References</span>
        <span className="hover:text-slate-900">Mailings</span>
        <span className="hover:text-slate-900">Review</span>
        <span className="hover:text-slate-900">View</span>
      </div>

      {/* Word Canvas Paper Page with Single Shared QuotationTemplate */}
      <div className="p-4 sm:p-6 bg-[#F3F2F1] flex justify-center">
        <div className="bg-white shadow-xl rounded-xl border border-slate-300 overflow-hidden w-full max-w-[794px]">
          <QuotationTemplate data={data} />
        </div>
      </div>
    </div>
  );
}
