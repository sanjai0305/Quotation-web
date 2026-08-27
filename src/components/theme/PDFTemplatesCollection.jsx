import React from "react";
import QuotationTemplate from "../quotation/QuotationTemplate";

export function CorporateBlueTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="corporate-blue" />;
}

export function MinimalWhiteTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="minimal-white" />;
}

export function ConstructionTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="construction-heavy" />;
}

export function ConstructionHeavyTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="construction-heavy" />;
}

export function LuxuryGoldTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="luxury-gold" />;
}

export function PaintContractorTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="paint-contractor" />;
}

export function ModernGradientTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="modern-gradient" />;
}

export function ExecutiveNavyTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="executive-navy" />;
}

export function ExecutiveProposalTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="executive-navy" />;
}

export function ElegantGreenTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="elegant-green" />;
}

export function InvoiceHybridTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="elegant-green" />;
}

export function ModernSlateTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="modern-slate" />;
}

export function ClassicBusinessTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="modern-slate" />;
}

export function PremiumBurgundyTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="premium-burgundy" />;
}

export function CreativeStudioTemplate({ data }) {
  return <QuotationTemplate data={data} templateKey="premium-burgundy" />;
}

export default {
  CorporateBlueTemplate,
  MinimalWhiteTemplate,
  ConstructionTemplate,
  ConstructionHeavyTemplate,
  LuxuryGoldTemplate,
  PaintContractorTemplate,
  ModernGradientTemplate,
  ExecutiveNavyTemplate,
  ExecutiveProposalTemplate,
  ElegantGreenTemplate,
  InvoiceHybridTemplate,
  ModernSlateTemplate,
  ClassicBusinessTemplate,
  PremiumBurgundyTemplate,
  CreativeStudioTemplate,
};
