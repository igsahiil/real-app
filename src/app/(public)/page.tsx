import Link from 'next/link';
import { HeroMapSection } from '@/components/home/HeroMapSection';
import { HomePropertiesSection } from '@/components/home/HomePropertiesSection';
import { HomeDynamicSections } from '@/components/home/HomeDynamicSections';
import { SmartCalculatorsSection } from '@/components/home/SmartCalculatorsSection';
import {
  MapPin,
  FileText,
  ShieldCheck,
  Building2,
  Lock,
  ClipboardCheck,
} from 'lucide-react';

export default function HomePage() {
  const safetyPoints = [
    {
      icon: FileText,
      title: '1. 7/12 Extract & 8A Verification',
      tag: 'AnyRoR',
      desc: 'Confirm current ownership names, survey/block numbers, land tenure (Old vs. New Tenure), and crop/cultivation records directly from Gujarat revenue records.',
    },
    {
      icon: ShieldCheck,
      title: '2. 30-Year Title Clearance',
      tag: 'Legal',
      desc: 'Verify the complete chain of sale deeds, inheritance entries (Varasai), and mutation entries (Hak Patrak - Form 6) to ensure a clean, marketable title.',
    },
    {
      icon: Building2,
      title: '3. NA / NOC & Zoning Status',
      tag: 'Collector',
      desc: 'For residential or commercial plots, verify valid Non-Agricultural (NA) orders, Town Planning (TP) scheme deductions, and zoning permissions.',
    },
    {
      icon: Lock,
      title: '4. Encumbrance & Loan Check',
      tag: 'Sub-Registrar',
      desc: 'Check the Encumbrance Certificate (EC) and 7/12 "Other Rights" (Bija Hak) column to confirm zero active bank mortgages, court stays, or liens.',
    },
    {
      icon: ClipboardCheck,
      title: '5. GujRERA & Plan Approval',
      tag: 'RERA',
      desc: 'Verify GujRERA registration numbers, Raja Chitti (commencement certificate), and BU (Building Use) permission for flats, villas, and plotted schemes.',
    },
    {
      icon: MapPin,
      title: '6. Physical Boundary & DILR Map',
      tag: 'Survey',
      desc: 'Cross-check physical plot boundaries, approach road access, and measurements against the official DILR Tippan / village map before token payment.',
    },
  ];

  return (
    <div className="bg-[#F8FAFC] dark:bg-slate-950">
      {/* Interactive Hero Map Section with Real-Time Filtering & Live Stats */}
      <HeroMapSection />

      {/* FEATURED PROJECTS & NEWLY ADDED PROPERTIES */}
      <HomePropertiesSection />

      {/* LIVE CATEGORIES, CITIES & VERIFIED PARTNERS */}
      <HomeDynamicSections />

      {/* SMART CALCULATORS BANNER */}
      <div className="py-14">
        <SmartCalculatorsSection />
      </div>

      {/* 6-POINT BUYER SAFETY & LEGAL CHECKLIST (2x3) */}
      <section
        id="buyer-safety-trust"
        className="border-t border-slate-800 bg-[#0B192C] px-4 py-16 text-slate-100 sm:px-6 lg:px-8"
      >
        <div className="container mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <span className="mb-3 inline-block rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
              Legal Assurance
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              6-Point Buyer Safety &amp; Document Checklist
            </h2>
            <p className="mt-3 text-base text-slate-400 sm:text-lg">
              Before finalizing any plot, farm, or home in Gujarat, verify these six critical legal pillars to guarantee a 100% dispute-free investment.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {safetyPoints.map((pt) => {
              const Icon = pt.icon;
              return (
                <div
                  key={pt.title}
                  className="group rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-lg transition-all duration-300 hover:border-[#D4AF37]/60"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37] transition-colors group-hover:bg-[#D4AF37] group-hover:text-[#0B192C]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-white">{pt.title}</h3>
                    <span className="font-mono text-xs text-[#D4AF37]">{pt.tag}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-400">{pt.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-2xl border border-[#D4AF37]/40 bg-slate-900 p-6 sm:p-8 md:flex-row">
            <div>
              <h4 className="text-xl font-bold text-white">
                Need Legal Document Verification Before Buying?
              </h4>
              <p className="mt-1 text-sm text-slate-400">
                Our empanelled Gujarat revenue &amp; property lawyers verify 7/12, Title Search, and NA papers within 48 hours.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/legal-help"
                className="rounded-xl border border-slate-600 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
              >
                Read Full Buyer&apos;s Guide
              </Link>
              <Link
                href="/legal-help#book-legal-check"
                className="rounded-xl bg-[#D4AF37] px-6 py-3 text-sm font-bold text-[#0B192C] shadow-md transition hover:bg-[#c5a028]"
              >
                Book Document Check
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
