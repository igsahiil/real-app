import type { Property } from '@/types';
import { formatPrice, formatRatePerUnit } from '@/lib/utils';

/**
 * Builds a stylish, structured WhatsApp share message with property details and URL
 * (WhatsApp automatically renders the cover image preview card via OpenGraph meta tags).
 */
export function buildPropertyWhatsAppMessage(
  property: Property,
  propertyUrl: string,
  brandName = 'RV Group Ltd'
): string {
  const details = (property.details || {}) as Record<string, unknown>;
  const categoryLabel =
    property.category === 'plot_land'
      ? 'Plots & Land'
      : property.category === 'commercial'
      ? 'Commercial'
      : 'Residential';

  const listingLabel =
    property.listingType === 'sale'
      ? 'For Sale'
      : property.listingType === 'rent'
      ? 'For Rent'
      : 'For Lease';

  const rateStr = formatRatePerUnit(property.details);
  const priceLine =
    `${formatPrice(property.price)}${property.listingType === 'rent' ? '/mo' : ''}` +
    (rateStr ? ` _(${rateStr})_` : '') +
    (property.priceNegotiable ? ' • Negotiable' : '');

  const locationParts = [
    property.location?.locality,
    property.location?.city,
    property.location?.district,
  ].filter(Boolean);

  const areaVal =
    (details.totalArea as number | undefined) ||
    (details.plotArea as number | undefined) ||
    (details.carpetArea as number | undefined) ||
    property.features?.carpetArea ||
    property.features?.superBuiltUpArea ||
    property.features?.plotArea;
  const areaUnit = String(details.areaUnit || property.features?.areaUnit || 'sq.ft');
  const bedrooms = (details.bedrooms as number | undefined) || property.features?.bedrooms;

  const specParts: string[] = [];
  if (areaVal) specParts.push(`📐 ${Number(areaVal).toLocaleString('en-IN')} ${areaUnit}`);
  if (bedrooms && property.category === 'residential') specParts.push(`🛏️ ${bedrooms} BHK`);
  if (details.facing) specParts.push(`🧭 ${String(details.facing)} Facing`);

  const lines = [
    `✨ *${property.title}* ✨`,
    `━━━━━━━━━━━━━━━━━━`,
    `🏷️ *${listingLabel}* • ${categoryLabel} (${property.propertyType})`,
    `💰 *Price:* ${priceLine}`,
    ...(locationParts.length ? [`📍 *Location:* ${locationParts.join(', ')}`] : []),
    ...(specParts.length ? [specParts.join(' • ')] : []),
    ...(property.visibility === 'private'
      ? [`🔒 _Exclusive Private Off-Market Listing_`]
      : [`✅ _Verified Property on ${brandName}_`]),
    ``,
    `🖼️ *View Photos & Full Details:*`,
    propertyUrl,
  ];

  return lines.join('\n');
}

export function getPropertySharePath(property: Property): string {
  if (property.visibility === 'private' && property.shareToken && property.isShareTokenActive) {
    return `/properties/private/${property.shareToken}`;
  }
  return `/properties/${property.slug}`;
}
