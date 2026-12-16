'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ArrowLeft } from 'lucide-react';

export default function LegalHelpPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    e.currentTarget.reset();
  };

  return (
    <div className="min-h-screen bg-[#0B192C] px-4 py-14 text-slate-100 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-slate-800 pb-8 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
              Legal Knowledge Hub
            </p>
            <h1 className="text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              How to Verify Land &amp; Property Documents in Gujarat
            </h1>
            <p className="mt-4 max-w-3xl text-base text-slate-400 sm:text-lg">
              A complete 6-point legal checklist for verifying 7/12 extracts, NA orders, title clearance, and RERA approvals across Ahmedabad, Gandhinagar, Vadodara, and Surat.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:border-[#D4AF37] hover:text-[#D4AF37] md:self-end"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>

        {/* Split Grid */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left 7 Cols: 6-Point Legal Guide */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-[#D4AF37]/40">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                Step 01 &bull; AnyRoR Records
              </span>
              <h2 className="mt-1 text-xl font-bold text-white">
                Verify 7/12 Extract (Satbara) &amp; 8A Khata on AnyRoR
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                The 7/12 extract is the primary ownership record for rural and agricultural land in Gujarat. Always download a fresh copy from <strong>anyror.gujarat.gov.in</strong> and verify:
              </p>
              <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-slate-400">
                <li>Exact spelling of all current occupants (Kabjedar) and their share proportions.</li>
                <li>
                  Land classification: <strong className="text-slate-200">Juna Sharat (Old Tenure)</strong> is freely transferable, whereas <strong className="text-slate-200">Navi Sharat (New Tenure)</strong> requires Collector permission and premium payment.
                </li>
                <li>
                  Active entries in the <strong className="text-slate-200">Bija Hak (Other Rights)</strong> column indicating bank loans or tenancy rights.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-[#D4AF37]/40">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                Step 02 &bull; Ownership Chain
              </span>
              <h2 className="mt-1 text-xl font-bold text-white">
                30-Year Title Search &amp; Form 6 (Hak Patrak)
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                A single 7/12 extract only shows current status. Obtain a certified <strong>Title Clearance Certificate (TCC)</strong> tracing ownership for at least 30 years through all registered sale deeds (Dastavej) and mutation entries (Form 6) to ensure no legal heirs were excluded.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-[#D4AF37]/40">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                Step 03 &bull; Revenue &amp; Zoning
              </span>
              <h2 className="mt-1 text-xl font-bold text-white">
                NA (Non-Agricultural) Order &amp; TP Scheme Check
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                If you are buying a residential, commercial, or industrial plot, confirm that the Collector has issued a valid <strong>NA Order</strong> for that specific use (Residential vs. Industrial vs. Commercial) and check the net Final Plot (FP) area after Town Planning deductions.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-[#D4AF37]/40">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                Step 04 &bull; Sub-Registrar Check
              </span>
              <h2 className="mt-1 text-xl font-bold text-white">
                Encumbrance Certificate (EC) &amp; Public Notice
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Inspect the Sub-Registrar&apos;s Index-II and Encumbrance records (via Garvi Gujarat) to rule out unregistered agreements to sell (Banakhat), pending civil suits, or tax attachments. Publishing a 15-day public notice in local newspapers is strongly recommended for high-value land deals.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-[#D4AF37]/40">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                Step 05 &bull; Development Approvals
              </span>
              <h2 className="mt-1 text-xl font-bold text-white">
                GujRERA Registration &amp; BU Permission
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                For under-construction apartments, bungalows, or plotted developments over 500 sq. meters, verify the project&apos;s <strong>GujRERA</strong> registration, sanctioned layout plans, and Building Use (BU) certificate for ready properties.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-[#D4AF37]/40">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                Step 06 &bull; On-Ground Verification
              </span>
              <h2 className="mt-1 text-xl font-bold text-white">
                Physical Possession, DILR Measurement &amp; Road Access
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Match the ground measurements with the official DILR (District Inspector of Land Records) Tippan sheet and verify unobstructed legal road access directly to the plot boundary.
              </p>
            </div>
          </div>

          {/* Right 5 Cols: Sticky Legal Check Form */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div
              id="book-legal-check"
              className="rounded-3xl border-2 border-[#D4AF37] bg-slate-900 p-6 shadow-2xl sm:p-8"
            >
              <span className="mb-3 inline-block rounded-full bg-[#D4AF37]/15 px-3 py-1 text-xs font-bold uppercase text-[#D4AF37]">
                Property Legal Desk
              </span>
              <h3 className="text-2xl font-extrabold text-white">Book a Legal Document Check</h3>
              <p className="mt-2 text-sm text-slate-400">
                Share your Survey Number, TP/FP Number, or Property details. Our property legal team will verify your records and share a clear report.
              </p>

              {submitted ? (
                <div className="mt-6 rounded-2xl border border-emerald-500/40 bg-emerald-950/50 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                  <h4 className="mt-3 text-base font-bold text-white">
                    Legal Verification Request Received
                  </h4>
                  <p className="mt-1 text-xs text-slate-300">
                    Our legal desk will contact you within 24 hours to verify your documents.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-4 rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#0B192C]"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-slate-300">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-slate-700 bg-[#0B192C] px-4 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-slate-300">
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98XXX XXXXX"
                      className="w-full rounded-xl border border-slate-700 bg-[#0B192C] px-4 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase text-slate-300">
                        District / City
                      </label>
                      <select className="w-full rounded-xl border border-slate-700 bg-[#0B192C] px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none">
                        <option>Ahmedabad</option>
                        <option>Gandhinagar</option>
                        <option>Vadodara</option>
                        <option>Surat</option>
                        <option>Other Gujarat</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase text-slate-300">
                        Property Type
                      </label>
                      <select className="w-full rounded-xl border border-slate-700 bg-[#0B192C] px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none">
                        <option>Agricultural Land</option>
                        <option>NA Residential Plot</option>
                        <option>Flat / Villa</option>
                        <option>Commercial / Industrial</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-slate-300">
                      Village / Survey No. / TP-FP Details
                    </label>
                    <textarea
                      rows={3}
                      placeholder="e.g., Village Amarpura, Survey No. 257 or TP 44, FP 12..."
                      className="w-full rounded-xl border border-slate-700 bg-[#0B192C] px-4 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full cursor-pointer rounded-xl bg-[#D4AF37] px-6 py-3.5 text-sm font-extrabold uppercase tracking-wider text-[#0B192C] shadow-lg transition hover:bg-[#c5a028]"
                  >
                    Request Legal Verification
                  </button>
                </form>
              )}

              <p className="mt-4 text-center text-xs text-slate-500">
                100% Confidential &bull; Verified via AnyRoR, Garvi &amp; GujRERA Records
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
