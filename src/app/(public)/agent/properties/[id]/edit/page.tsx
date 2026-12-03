'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { LocationPickerMap } from '@/components/map/LocationPickerMap';
import { reverseGeocode, type PlaceSearchResult, type PolygonAreaResult } from '@/lib/geo';
import {
  PROPERTY_SUBTYPES_BY_CATEGORY,
  AREA_UNITS,
  LAND_SARAT_OPTIONS,
  PROPERTY_TITLE_OPTIONS,
  PROPERTY_CONDITION_OPTIONS,
  ROAD_DETAILS_OPTIONS,
  FACING_OPTIONS,
  SOIL_TYPE_OPTIONS,
  RESIDENTIAL_COMMERCIAL_AMENITIES,
  LAND_AMENITIES,
} from '@/constants/property-options';
import {
  Building,
  MapPin,
  ListChecks,
  Image as ImageIcon,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Globe,
  Lock,
  UploadCloud,
  Video,
  FileText,
  Trash2,
  Star,
  Plus,
  Loader2,
  AlertCircle,
} from 'lucide-react';

export default function EditPropertyPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const propertyId = params.id;

  const [step, setStep] = useState(1);
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [propertyStatus, setPropertyStatus] = useState<string>('pending');
  const [boundaryCoords, setBoundaryCoords] = useState<[number, number][]>([]);
  const [areaNotice, setAreaNotice] = useState<string | null>(null);
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState<'photos' | 'video' | 'pdf' | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const reverseGeoTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const skipNextReverseGeoRef = useRef(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    listingType: 'sale' as 'sale' | 'rent' | 'lease',
    category: 'residential' as 'residential' | 'commercial' | 'plot_land',
    visibility: 'public' as 'public' | 'private',
    propertyType: 'Apartment',
    price: 0,
    priceNegotiable: false,
    maintenance: 0,
    securityDeposit: 0,
    location: {
      state: 'Gujarat',
      district: '',
      taluka: '',
      village: '',
      city: '',
      locality: '',
      society: '',
      pincode: '',
      address: '',
      coordinates: [72.5293, 23.0298] as [number, number],
      boundary: undefined as { type: 'Polygon'; coordinates: [number, number][][] } | undefined,
    },
    details: {
      bedrooms: 3,
      bathrooms: 2,
      carpetArea: 1500,
      totalArea: 1500,
      areaUnit: 'Square Feet',
      plotArea: undefined as number | undefined,
      furnishing: 'semi',
      propertyCondition: 'New / Fresh Construction',
      landSarat: 'NA (Non-Agricultural)',
      propertyTitleStatus: 'Title Clear / Available',
      surveyNo: '',
      tpFpDetails: '',
      roadDetails: 'TP 18m Road',
      facing: 'East',
      soilType: '',
    },
    amenities: [] as string[],
    images: [] as { url: string; isCover: boolean }[],
    videoUrl: '',
    floorPlanUrl: '',
    documents: [] as { name: string; url: string }[],
  });

  useEffect(() => {
    let active = true;
    async function loadProperty() {
      setFetching(true);
      try {
        const res = await api.get(`/api/v1/agent/properties/${propertyId}`);
        const p = res.data.data;
        if (!active || !p) return;

        setPropertyStatus(p.status);
        const coords: [number, number] = p.location?.geo?.coordinates || [72.5293, 23.0298];
        const ring = p.location?.boundary?.coordinates?.[0];
        if (Array.isArray(ring) && ring.length >= 3) {
          const latLngRing = ring.slice(0, -1).map(([lng, lat]: [number, number]) => [lat, lng] as [number, number]);
          setBoundaryCoords(latLngRing);
        }

        setFormData({
          title: p.title || '',
          description: p.description || '',
          listingType: p.listingType || 'sale',
          category: p.category || 'residential',
          visibility: p.visibility || 'public',
          propertyType: p.propertyType || 'Apartment',
          price: p.price || 0,
          priceNegotiable: Boolean(p.priceNegotiable),
          maintenance: p.maintenance || 0,
          securityDeposit: p.securityDeposit || 0,
          location: {
            state: p.location?.state || 'Gujarat',
            district: p.location?.district || '',
            taluka: p.location?.taluka || '',
            village: p.location?.village || p.location?.locality || '',
            city: p.location?.city || '',
            locality: p.location?.locality || '',
            society: p.location?.society || '',
            pincode: p.location?.pincode || '',
            address: p.location?.address || '',
            coordinates: coords,
            boundary: p.location?.boundary,
          },
          details: {
            bedrooms: Number(p.details?.bedrooms ?? p.features?.bedrooms ?? 3),
            bathrooms: Number(p.details?.bathrooms ?? p.features?.bathrooms ?? 2),
            carpetArea: Number(p.details?.carpetArea ?? p.features?.carpetArea ?? 1500),
            totalArea: Number(p.details?.totalArea ?? p.details?.carpetArea ?? p.features?.carpetArea ?? 1500),
            areaUnit: String(p.details?.areaUnit ?? p.features?.areaUnit ?? 'Square Feet'),
            plotArea: p.details?.plotArea ?? p.features?.plotArea,
            furnishing: String(p.details?.furnishing ?? p.features?.furnishing ?? 'semi'),
            propertyCondition: String(p.details?.propertyCondition ?? 'New / Fresh Construction'),
            landSarat: String(p.details?.landSarat ?? 'NA (Non-Agricultural)'),
            propertyTitleStatus: String(p.details?.propertyTitleStatus ?? 'Title Clear / Available'),
            surveyNo: String(p.details?.surveyNo ?? ''),
            tpFpDetails: String(p.details?.tpFpDetails ?? ''),
            roadDetails: String(p.details?.roadDetails ?? 'TP 18m Road'),
            facing: String(p.details?.facing ?? 'East'),
            soilType: String(p.details?.soilType ?? ''),
          },
          amenities: p.amenities || [],
          images: p.images?.length ? p.images : [{ url: '', isCover: true }],
          videoUrl: p.videoUrl || '',
          floorPlanUrl: p.floorPlanUrl || '',
          documents: p.documents || [],
        });
      } catch (err: unknown) {
        const msg = err && typeof err === 'object' && 'message' in err ? String((err as { message: string }).message) : 'Failed to load property';
        if (active) setError(msg);
      } finally {
        if (active) setFetching(false);
      }
    }
    loadProperty();
    return () => {
      active = false;
    };
  }, [propertyId]);

  const availableAmenities =
    formData.category === 'plot_land' ? LAND_AMENITIES : RESIDENTIAL_COMMERCIAL_AMENITIES;

  const handleAmenityToggle = (amenity: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleBoundaryChange = (coords: [number, number][]) => {
    setBoundaryCoords(coords);
    if (coords.length >= 3) {
      const ring = coords.map(([lat, lng]) => [lng, lat] as [number, number]);
      ring.push([coords[0][1], coords[0][0]]);
      setFormData((prev) => ({
        ...prev,
        location: {
          ...prev.location,
          boundary: { type: 'Polygon', coordinates: [ring] },
        },
      }));
    } else {
      setFormData((prev) => {
        const nextLoc = { ...prev.location };
        delete nextLoc.boundary;
        return { ...prev, location: nextLoc };
      });
    }
  };

  const handleApplyArea = (area: PolygonAreaResult) => {
    setFormData((prev) => ({
      ...prev,
      details: { ...prev.details, plotArea: area.sqYards, carpetArea: area.sqFt },
    }));
    setAreaNotice(`Applied ${area.sqYards.toLocaleString()} Sq Yards (${area.sqFt.toLocaleString()} sq ft)`);
    setTimeout(() => setAreaNotice(null), 4000);
  };

  const syncLocationDetailsFromCoords = (lat: number, lng: number) => {
    if (skipNextReverseGeoRef.current) {
      skipNextReverseGeoRef.current = false;
      return;
    }
    if (reverseGeoTimeoutRef.current) clearTimeout(reverseGeoTimeoutRef.current);

    reverseGeoTimeoutRef.current = setTimeout(async () => {
      setIsReverseGeocoding(true);
      try {
        const geo = await reverseGeocode(lat, lng);
        if (geo.city || geo.locality || geo.pincode || geo.address) {
          setFormData((prev) => ({
            ...prev,
            location: {
              ...prev.location,
              city: geo.city || prev.location.city,
              locality: geo.locality || prev.location.locality,
              society: geo.society !== undefined ? geo.society : prev.location.society,
              pincode: geo.pincode || prev.location.pincode,
              address: geo.address || prev.location.address,
            },
          }));
        }
      } finally {
        setIsReverseGeocoding(false);
      }
    }, 450);
  };

  const handlePlaceSelect = (place: PlaceSearchResult) => {
    skipNextReverseGeoRef.current = true;
    setFormData((prev) => ({
      ...prev,
      location: {
        ...prev.location,
        coordinates: [place.lng, place.lat],
        city: place.city || prev.location.city,
        locality: place.locality || prev.location.locality,
        society: place.displayName.split(',')[0]?.trim() || '',
        pincode: place.pincode || prev.location.pincode,
        address: place.displayName.split(',').slice(0, 3).join(',').trim() || prev.location.address,
      },
    }));
  };

  const handleMediaUpload = async (fileList: FileList | null, target: 'photos' | 'video' | 'pdf') => {
    if (!fileList || fileList.length === 0) return;
    setUploadingMedia(target);
    setUploadError(null);
    try {
      const payload = new FormData();
      Array.from(fileList).forEach((file) => payload.append('files', file));
      const res = await api.post('/api/v1/uploads', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploaded: Array<{ url: string; originalName: string; kind: 'image' | 'video' | 'pdf' }> =
        res.data?.data?.files || [];

      if (target === 'photos') {
        const newImgs = uploaded.filter((f) => f.kind === 'image');
        setFormData((prev) => {
          const hasCover = prev.images.some((i) => i.isCover);
          return {
            ...prev,
            images: [
              ...prev.images.filter((i) => i.url),
              ...newImgs.map((img, i) => ({ url: img.url, isCover: !hasCover && i === 0 })),
            ],
          };
        });
      } else if (target === 'video') {
        const vid = uploaded.find((f) => f.kind === 'video');
        if (vid) setFormData((prev) => ({ ...prev, videoUrl: vid.url }));
      } else if (target === 'pdf') {
        const pdfs = uploaded.filter((f) => f.kind === 'pdf');
        setFormData((prev) => ({
          ...prev,
          floorPlanUrl: prev.floorPlanUrl || pdfs[0]?.url || '',
          documents: [...prev.documents, ...pdfs.map((p) => ({ name: p.originalName, url: p.url }))],
        }));
      }
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String((err as { message: string }).message) : 'File upload failed';
      setUploadError(msg);
    } finally {
      setUploadingMedia(null);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      await api.put(`/api/v1/agent/properties/${propertyId}`, formData);
      router.push('/agent/properties');
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String((err as { message: string }).message) : 'Update failed';
      setError(msg);
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="container mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center px-4">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          <span>Loading property details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <Link
          href="/agent/properties"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Listings
        </Link>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          Status: {propertyStatus}
        </span>
      </div>

      <div className="mt-4 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Edit Property Listing
        </h1>
        {propertyStatus === 'approved' && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            Editing price, location, details, or photos on an approved listing will re-submit it for moderation review.
          </p>
        )}

        <div className="mt-6 flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto pb-2 -mx-2 px-2">
          {[
            { id: 1, label: 'Basic Info', icon: Building },
            { id: 2, label: 'Location', icon: MapPin },
            { id: 3, label: 'Details', icon: ListChecks },
            { id: 4, label: 'Media', icon: ImageIcon },
            { id: 5, label: 'Review', icon: CheckCircle },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`flex min-h-[40px] flex-shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  step === s.id
                    ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-950'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl bg-rose-50 p-4 text-xs font-medium text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
          {error}
        </div>
      )}

      <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Step 1: Basic Information</h2>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Listing Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Listing Visibility Scope</label>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, visibility: 'public' })}
                  className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                    formData.visibility === 'public'
                      ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/40'
                      : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <Globe className="mt-0.5 h-4 w-4 text-indigo-600" />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">Public Listing</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">Visible on live map &amp; public search.</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, visibility: 'private' })}
                  className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                    formData.visibility === 'private'
                      ? 'border-purple-600 bg-purple-50/50 ring-1 ring-purple-600 dark:border-purple-500 dark:bg-purple-950/40'
                      : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <Lock className="mt-0.5 h-4 w-4 text-purple-600" />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">Private (Off-Market)</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">Accessible only via secure token link.</div>
                  </div>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Listing Type *</label>
                <select
                  value={formData.listingType}
                  onChange={(e) => setFormData({ ...formData, listingType: e.target.value as 'sale' | 'rent' | 'lease' })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="sale">Buy / Sale</option>
                  <option value="rent">Rent</option>
                  <option value="lease">Lease</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => {
                    const nextCategory = e.target.value as 'residential' | 'commercial' | 'plot_land';
                    const validSubtypes = PROPERTY_SUBTYPES_BY_CATEGORY[nextCategory];
                    setFormData({
                      ...formData,
                      category: nextCategory,
                      propertyType: validSubtypes.includes(formData.propertyType)
                        ? formData.propertyType
                        : validSubtypes[0],
                    });
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                  <option value="plot_land">Plot / Land</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Property Subtype *</label>
                <select
                  value={formData.propertyType}
                  onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {PROPERTY_SUBTYPES_BY_CATEGORY[formData.category].map((sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                  {!PROPERTY_SUBTYPES_BY_CATEGORY[formData.category].includes(formData.propertyType) && formData.propertyType && (
                    <option value={formData.propertyType}>{formData.propertyType}</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Condition (Old / New)</label>
                <select
                  value={formData.details.propertyCondition}
                  onChange={(e) =>
                    setFormData({ ...formData, details: { ...formData.details, propertyCondition: e.target.value } })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {PROPERTY_CONDITION_OPTIONS.map((cond) => (
                    <option key={cond} value={cond}>{cond}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Price (₹ INR)</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Monthly Maintenance (₹)</label>
                <input
                  type="number"
                  value={formData.maintenance}
                  onChange={(e) => setFormData({ ...formData, maintenance: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Description</label>
              <textarea
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Step 2: Property Location</h2>
            <LocationPickerMap
              lat={formData.location.coordinates[1]}
              lng={formData.location.coordinates[0]}
              boundary={boundaryCoords}
              onBoundaryChange={handleBoundaryChange}
              onPlaceSelect={handlePlaceSelect}
              onApplyArea={handleApplyArea}
              initialMode={formData.category === 'plot_land' ? 'boundary' : 'pin'}
              onChange={({ lat, lng }) => {
                const fixedLat = Number(lat.toFixed(6));
                const fixedLng = Number(lng.toFixed(6));
                setFormData((prev) => ({
                  ...prev,
                  location: { ...prev.location, coordinates: [fixedLng, fixedLat] },
                }));
                syncLocationDetailsFromCoords(fixedLat, fixedLng);
              }}
              className="h-80 w-full"
            />

            {areaNotice && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                <span>{areaNotice}</span>
              </div>
            )}

            {isReverseGeocoding && (
              <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                Updating city, locality, pincode &amp; address from selected coordinates...
              </p>
            )}

            {/* Government & Cadastral Records */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 space-y-4 dark:border-slate-700/60 dark:bg-[#0E1626]/50">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Government &amp; Cadastral Records
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Survey No.</label>
                  <input
                    type="text"
                    value={formData.details.surveyNo}
                    onChange={(e) => setFormData({ ...formData, details: { ...formData.details, surveyNo: e.target.value } })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">TP No. | TP Name | FP No. | FP Area</label>
                  <input
                    type="text"
                    value={formData.details.tpFpDetails}
                    onChange={(e) => setFormData({ ...formData, details: { ...formData.details, tpFpDetails: e.target.value } })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Road Details</label>
                  <select
                    value={formData.details.roadDetails}
                    onChange={(e) => setFormData({ ...formData, details: { ...formData.details, roadDetails: e.target.value } })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {ROAD_DETAILS_OPTIONS.map((road) => (
                      <option key={road} value={road}>{road}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Land / Property Facing</label>
                  <select
                    value={formData.details.facing}
                    onChange={(e) => setFormData({ ...formData, details: { ...formData.details, facing: e.target.value } })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {FACING_OPTIONS.map((dir) => (
                      <option key={dir} value={dir}>{dir}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">State *</label>
                <input
                  type="text"
                  value={formData.location.state}
                  onChange={(e) => setFormData({ ...formData, location: { ...formData.location, state: e.target.value } })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">District *</label>
                <input
                  type="text"
                  value={formData.location.district}
                  onChange={(e) => setFormData({ ...formData, location: { ...formData.location, district: e.target.value } })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Taluka *</label>
                <input
                  type="text"
                  value={formData.location.taluka}
                  onChange={(e) => setFormData({ ...formData, location: { ...formData.location, taluka: e.target.value } })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">City *</label>
                <input
                  type="text"
                  value={formData.location.city}
                  onChange={(e) => setFormData({ ...formData, location: { ...formData.location, city: e.target.value } })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Village / Locality *</label>
                <input
                  type="text"
                  value={formData.location.locality}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      location: { ...formData.location, locality: e.target.value, village: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Pin Code *</label>
                <input
                  type="text"
                  value={formData.location.pincode}
                  onChange={(e) => setFormData({ ...formData, location: { ...formData.location, pincode: e.target.value } })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Society / Project</label>
              <input
                type="text"
                value={formData.location.society}
                onChange={(e) => setFormData({ ...formData, location: { ...formData.location, society: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Full Address</label>
              <input
                type="text"
                value={formData.location.address}
                onChange={(e) => setFormData({ ...formData, location: { ...formData.location, address: e.target.value } })}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Step 3: Specs, Land Tenure &amp; Amenities</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Total Area *</label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="number"
                    value={formData.details.totalArea || ''}
                    onChange={(e) => setFormData({ ...formData, details: { ...formData.details, totalArea: Number(e.target.value) } })}
                    className="w-1/2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <select
                    value={formData.details.areaUnit}
                    onChange={(e) => setFormData({ ...formData, details: { ...formData.details, areaUnit: e.target.value } })}
                    className="w-1/2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {AREA_UNITS.map((unit) => (
                      <option key={unit} value={unit}>{unit}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Land Sarat (Old / New Tenure)</label>
                <select
                  value={formData.details.landSarat}
                  onChange={(e) => setFormData({ ...formData, details: { ...formData.details, landSarat: e.target.value } })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {LAND_SARAT_OPTIONS.map((sarat) => (
                    <option key={sarat} value={sarat}>{sarat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Property Title Status</label>
                <select
                  value={formData.details.propertyTitleStatus}
                  onChange={(e) => setFormData({ ...formData, details: { ...formData.details, propertyTitleStatus: e.target.value } })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {PROPERTY_TITLE_OPTIONS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            {formData.category === 'plot_land' ? (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Soil Type</label>
                <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {SOIL_TYPE_OPTIONS.map((soil) => (
                    <button
                      key={soil}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          details: { ...formData.details, soilType: formData.details.soilType === soil ? '' : soil },
                        })
                      }
                      className={`rounded-xl border p-2.5 text-left text-xs font-semibold transition ${
                        formData.details.soilType === soil
                          ? 'border-amber-600 bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400'
                      }`}
                    >
                      {soil}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Bedrooms (BHK)</label>
                <input
                  type="number"
                  value={formData.details.bedrooms}
                  onChange={(e) => setFormData({ ...formData, details: { ...formData.details, bedrooms: Number(e.target.value) } })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Bathrooms</label>
                <input
                  type="number"
                  value={formData.details.bathrooms}
                  onChange={(e) => setFormData({ ...formData, details: { ...formData.details, bathrooms: Number(e.target.value) } })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">Carpet Area (sq ft)</label>
                <input
                  type="number"
                  value={formData.details.carpetArea}
                  onChange={(e) => setFormData({ ...formData, details: { ...formData.details, carpetArea: Number(e.target.value) } })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {availableAmenities.map((amenity) => {
                const isChecked = formData.amenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => handleAmenityToggle(amenity)}
                    className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs font-medium transition ${
                      isChecked
                        ? 'border-amber-600 bg-amber-50/80 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400'
                    }`}
                  >
                    <span>{isChecked ? '✓' : '+'} {amenity}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Step 4: Photos, Videos &amp; PDFs</h2>
            {uploadError && (
              <div className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
                {uploadError}
              </div>
            )}

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/30">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Property Photos</h3>
                <div className="flex items-center gap-2">
                  <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white">
                    <UploadCloud className="h-3.5 w-3.5" />
                    <span>{uploadingMedia === 'photos' ? 'Uploading...' : 'Upload Photos'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        handleMediaUpload(e.target.files, 'photos');
                        e.target.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, images: [...prev.images, { url: '', isCover: false }] }))}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add URL
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {formData.images.map((img, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-900">
                    <input
                      type="text"
                      value={img.url}
                      onChange={(e) => {
                        const updated = [...formData.images];
                        updated[idx].url = e.target.value;
                        setFormData({ ...formData, images: updated });
                      }}
                      className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          images: formData.images.map((item, i) => ({ ...item, isCover: i === idx })),
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                        img.isCover ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Star className="h-3 w-3" /> {img.isCover ? 'Cover' : 'Set Cover'}
                    </button>
                    {formData.images.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setFormData({
                            ...formData,
                            images: formData.images.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1.5 text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/30">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <Video className="h-4 w-4 text-purple-600" /> Walkthrough Video
                </h3>
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-semibold text-white">
                  <UploadCloud className="h-3.5 w-3.5" />
                  <span>{uploadingMedia === 'video' ? 'Uploading...' : 'Upload Video'}</span>
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => {
                      handleMediaUpload(e.target.files, 'video');
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={formData.videoUrl}
                onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                placeholder="Video URL..."
                className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/30">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <FileText className="h-4 w-4 text-emerald-600" /> PDF Brochures &amp; Floor Plans
                </h3>
                <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white">
                  <UploadCloud className="h-3.5 w-3.5" />
                  <span>{uploadingMedia === 'pdf' ? 'Uploading...' : 'Upload PDFs'}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      handleMediaUpload(e.target.files, 'pdf');
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              {formData.documents.length > 0 && (
                <div className="mt-3 space-y-2">
                  {formData.documents.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-900">
                      <span className="truncate font-medium">{doc.name}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            documents: prev.documents.filter((_, i) => i !== idx),
                          }))
                        }
                        className="text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Step 5: Review &amp; Save</h2>
            <div className="rounded-2xl bg-slate-50 p-4 text-xs space-y-2 dark:bg-slate-800/60">
              <p><strong>Title:</strong> {formData.title}</p>
              <p><strong>Visibility:</strong> {formData.visibility}</p>
              <p><strong>Price:</strong> ₹{formData.price.toLocaleString('en-IN')}</p>
              <p><strong>Location:</strong> {formData.location.locality}, {formData.location.city}</p>
              <p><strong>Media:</strong> {formData.images.filter((i) => i.url).length} Photos {formData.videoUrl ? '• 1 Video' : ''} {formData.documents.length > 0 ? `• ${formData.documents.length} PDF(s)` : ''}</p>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={loading}
              onClick={handleSubmit}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {loading ? 'Saving Changes...' : 'Save Property Changes'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
