import Link from 'next/link';
import { CookieSettingsButton } from '@/components/legal/CookieSettingsButton';
import { Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-[#0B192C] text-slate-300">
      <div className="container mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Col */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#D4AF37]/50 bg-white shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo-light.png" alt="RV Group Ltd" className="h-full w-full object-cover" />
              </div>
              <div>
                <span className="text-base font-black tracking-tight text-white">
                  RV GROUP <span className="text-xs font-bold text-[#D4AF37]">LTD</span>
                </span>
                <p className="text-[10px] font-semibold text-slate-400">
                  Your Partner in Property &amp; Justice
                </p>
              </div>
            </Link>
            <p className="text-xs leading-relaxed text-slate-400">
              Verified residential, commercial, and land properties across Gujarat and India.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#D4AF37]">
              <MapPin className="h-3.5 w-3.5" />
              Ahmedabad &bull; Gandhinagar &bull; Vadodara &bull; Surat
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Properties in Gujarat
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link href="/properties?listingType=sale" className="transition hover:text-emerald-400">
                  Properties for Sale
                </Link>
              </li>
              <li>
                <Link href="/properties?listingType=rent" className="transition hover:text-emerald-400">
                  Rental Properties
                </Link>
              </li>
              <li>
                <Link href="/properties?category=commercial" className="transition hover:text-emerald-400">
                  Commercial Hubs
                </Link>
              </li>
              <li>
                <Link href="/properties?category=plot_land" className="transition hover:text-emerald-400">
                  NA Plots, Farms &amp; Land
                </Link>
              </li>
            </ul>
          </div>

          {/* Services & Tools */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <Link href="/agent/properties/new" className="transition hover:text-emerald-400">
                  Post Property FREE
                </Link>
              </li>
              <li>
                <Link href="/legal-help" className="font-semibold text-[#D4AF37] transition hover:text-amber-300">
                  Consultation
                </Link>
              </li>
              <li>
                <Link href="/calculators" className="transition hover:text-emerald-400">
                  EMI &amp; Vigha Area Calculator
                </Link>
              </li>
              <li>
                <Link href="/register-agent" className="transition hover:text-emerald-400">
                  Agent / Broker Registration
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Support &amp; Inquiries
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#D4AF37]" />
                <a
                  href="mailto:rvgroupltd01@gmail.com"
                  className="transition hover:text-emerald-400"
                >
                  rvgroupltd01@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#D4AF37]" />
                <a
                  href="tel:+917211111553"
                  className="transition hover:text-emerald-400"
                >
                  +91 7211111553
                </a>
              </li>
              <li className="border-t border-slate-800 pt-2 text-xs text-slate-400">
                Mon - Sat: 9:00 AM - 7:00 PM IST
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-800/80 pt-5 text-xs">
          <span className="font-bold uppercase tracking-wider text-[#D4AF37]">Explore Gujarat:</span>
          {[
            ['Ahmedabad', 'ahmedabad'],
            ['Gandhinagar', 'gandhinagar'],
            ['Mehsana', 'mehsana'],
            ['Kadi', 'kadi'],
            ['Surat', 'surat'],
            ['Vadodara', 'vadodara'],
            ['Rajkot', 'rajkot'],
          ].map(([label, slug]) => (
            <Link
              key={slug}
              href={`/properties/in/${slug}`}
              className="text-slate-400 transition hover:text-emerald-400"
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-800/80 pt-4 text-xs">
          <span className="font-bold uppercase tracking-wider text-[#D4AF37]">Legal:</span>
          <Link href="/terms" className="text-slate-400 transition hover:text-emerald-400">
            Terms &amp; Conditions
          </Link>
          <Link href="/privacy" className="text-slate-400 transition hover:text-emerald-400">
            Privacy Policy
          </Link>
          <Link href="/cookies" className="text-slate-400 transition hover:text-emerald-400">
            Cookie Policy
          </Link>
          <Link href="/rights" className="text-slate-400 transition hover:text-emerald-400">
            Rights &amp; Copyright
          </Link>
          <CookieSettingsButton className="text-slate-400 underline transition hover:text-emerald-400" />
        </div>

        <div className="mt-6 flex flex-col items-center justify-between border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} RV Group Ltd. All rights reserved.</p>
          <p className="mt-2 flex items-center gap-1 sm:mt-0">
            PLOTS &bull; FARMS &bull; HOMES &bull; COMMERCIAL &bull; GujRERA &amp; AnyRoR Compliant
          </p>
        </div>
      </div>
    </footer>
  );
}
