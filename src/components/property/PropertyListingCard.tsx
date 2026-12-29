'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Property } from '@/types';
import { formatPrice, formatRatePerUnit } from '@/lib/utils';
import { InquiryForm } from '@/components/inquiry/InquiryForm';
import { WhatsAppShareButton } from '@/components/property/WhatsAppShareButton';
import { Building, MapPin, Heart, Check, X } from 'lucide-react';

interface PropertyListingCardProps {
  property: Property;
}

export function PropertyListingCard({ property }: PropertyListingCardProps) {
  const [showContactModal, setShowContactModal] = useState(false);
  const featuredImageUrl =
    property.images?.find((img) => img.isCover)?.url || property.images?.[0]?.url;
  const rateStr = formatRatePerUnit(property.details);
  const totalArea =
    (property.details?.totalArea as number | undefined) ||
    property.features?.carpetArea ||
    property.features?.superBuiltUpArea ||
    property.features?.plotArea;
  const areaUnit =
    (property.details?.areaUnit as string | undefined) ||
    property.features?.areaUnit ||
    'sq ft';
  const bedrooms =
    (property.details?.bedrooms as number | undefined) ||
    property.features?.bedrooms;
  const possession =
    (property.details?.possessionStatus as string | undefined) ||
    property.features?.possessionStatus ||
    'Ready';

  const shortAreaUnit =
    areaUnit === 'Square Feet'
      ? 'sq.ft'
      : areaUnit === 'Square Yard'
      ? 'sq.yd'
      : areaUnit === 'Square Meter'
      ? 'sq.m'
      : areaUnit;

  const isGuestOrUser =
    property.postedByType === 'guest' || property.postedByType === 'user';
  const posterTitle =
    property.postedByType === 'guest'
      ? 'Direct Owner'
      : isGuestOrUser
      ? 'RV Group Desk'
      : 'Verified Agent';
  const posterSub =
    property.postedByType === 'guest' || property.postedByType === 'user'
      ? 'Admin Managed'
      : 'Partner Network';

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      {/* Image Header */}
      <Link
        href={`/properties/${property.slug}`}
        className="relative block h-52 w-full overflow-hidden bg-slate-100 dark:bg-slate-800"
      >
        {featuredImageUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={featuredImageUrl}
            alt={property.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            <Building className="h-8 w-8" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />

        {/* Top Left Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-lg bg-[#0B192C]/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
            {property.listingType === 'sale' ? 'BUY' : property.listingType.toUpperCase()}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#1A7A3A] px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">
            <Check className="h-2.5 w-2.5" />
            Verified
          </span>
          {property.isFeatured && (
            <span className="rounded-lg bg-[#D4AF37] px-2 py-1 text-[10px] font-extrabold uppercase text-[#0B192C]">
              NEW
            </span>
          )}
        </div>

        {/* Top Right Heart */}
        <span
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm transition group-hover:text-rose-500"
          aria-hidden="true"
        >
          <Heart className="h-4 w-4" />
        </span>

        {/* Bottom Price & Property Type */}
        <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1 text-xl font-extrabold text-white">
              <span>{formatPrice(property.price)}</span>
              {property.listingType === 'rent' && (
                <span className="text-xs font-medium text-slate-200">/mo</span>
              )}
            </div>
            {rateStr && (
              <p className="text-[11px] font-medium text-slate-200">{rateStr}</p>
            )}
          </div>
          <span className="rounded-md bg-slate-950/80 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
            {property.propertyType}
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <Link href={`/properties/${property.slug}`}>
            <h3 className="line-clamp-1 text-base font-bold text-slate-900 transition group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
              {property.title}
            </h3>
          </Link>

          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
            <span className="truncate">
              {property.location?.locality}, {property.location?.city}
            </span>
          </p>

          {/* 3-Column Spec Box */}
          <div className="mt-4 grid grid-cols-3 divide-x divide-slate-200 rounded-xl border border-slate-100 bg-slate-50/80 py-2 text-center dark:divide-slate-700 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="px-1.5">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Config
              </span>
              <span className="mt-0.5 block truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                {bedrooms ? `${bedrooms} BHK` : property.propertyType}
              </span>
            </div>
            <div className="px-1.5">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Area
              </span>
              <span className="mt-0.5 block truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                {totalArea ? `${totalArea.toLocaleString()} ${shortAreaUnit}` : '—'}
              </span>
            </div>
            <div className="px-1.5">
              <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Status
              </span>
              <span className="mt-0.5 block truncate text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {possession.split(' ')[0]}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
              {posterTitle}
            </p>
            <p className="truncate text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
              {posterSub}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <WhatsAppShareButton property={property} variant="icon" brandName="RV Group Ltd" />
            <Link
              href={`/properties/${property.slug}`}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Details
            </Link>
            <button
              type="button"
              onClick={() => setShowContactModal(true)}
              className="rounded-xl bg-[#1A7A3A] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800"
            >
              Contact
            </button>
          </div>
        </div>
      </div>

      {/* Direct Lead Inquiry Modal (Portaled to body to avoid card hover transform/overflow) */}
      {showContactModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[2500] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
            onClick={() => setShowContactModal(false)}
          >
            <div
              className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowContactModal(false)}
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                aria-label="Close inquiry modal"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-4 pr-8">
                <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#1A7A3A] dark:bg-emerald-950/60 dark:text-emerald-300">
                  {isGuestOrUser ? 'Official Admin Desk' : 'Verified Partner'}
                </span>
                <h3 className="mt-1.5 line-clamp-1 text-lg font-extrabold text-slate-900 dark:text-white">
                  {property.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {property.location?.locality}, {property.location?.city} &bull;{' '}
                  <span className="font-bold text-[#1A7A3A] dark:text-emerald-400">
                    {formatPrice(property.price)}
                  </span>
                </p>
              </div>

              <InquiryForm
                propertyId={property._id}
                propertyTitle={property.title}
                recipientLabel={isGuestOrUser ? 'Admin' : 'Agent'}
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
