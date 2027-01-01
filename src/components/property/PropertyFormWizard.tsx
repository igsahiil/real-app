'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { LegalConsentCheckbox } from '@/components/legal/LegalConsentCheckbox';
import { formatPrice, formatRatePerUnit } from '@/lib/utils';
import { LocationPickerMap } from '@/components/map/LocationPickerMap';
import { LocationHierarchyFields } from '@/components/property/LocationHierarchyFields';
import { SearchableCombobox } from '@/components/ui/SearchableCombobox';
import {
  searchPlaces,
  type PlaceSearchResult,
  type PolygonAreaResult,
} from '@/lib/geo';
import {
  PROPERTY_SUBTYPES_BY_CATEGORY,
  AREA_UNITS,
  LAND_SARAT_OPTIONS,
  PROPERTY_TITLE_OPTIONS,
  SOIL_TYPE_OPTIONS,
  RESIDENTIAL_COMMERCIAL_AMENITIES,
  LAND_AMENITIES,
} from '@/constants/property-options';
import {
  Building2,
  Briefcase,
  Trees,
  MapPin,
  Sparkles,
  CheckCircle2,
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
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Landmark,
} from 'lucide-react';

interface PropertyFormWizardProps {
  mode: 'create' | 'edit';
  propertyId?: string;
  initialStep?: number;
}

const STEPS = [
  { id: 1, label: 'Basics', shortLabel: 'Basics' },
  { id: 2, label: 'Location', shortLabel: 'Location' },
  { id: 3, label: 'Details & Photos', shortLabel: 'Details' },
] as const;

const CATEGORY_CARDS = [
  { id: 'residential', label: 'Residential', hint: 'Homes & Flats', icon: Building2 },
  { id: 'commercial', label: 'Commercial', hint: 'Shops & Offices', icon: Briefcase },
  { id: 'plot_land', label: 'Plot / Land', hint: 'Plots & Land', icon: Trees },
] as const;

const LISTING_TYPES = [
  { id: 'sale', label: 'Sell' },
  { id: 'rent', label: 'Rent' },
  { id: 'lease', label: 'Lease' },
] as const;

export function PropertyFormWizard({ mode, propertyId, initialStep }: PropertyFormWizardProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [step, setStep] = useState(
    initialStep && initialStep >= 1 && initialStep <= 3 ? initialStep : 1
  );
  const [submittedForReview, setSubmittedForReview] = useState(false);
  const [guestContact, setGuestContact] = useState({ name: '', phone: '', email: '' });
  const [fetching, setFetching] = useState(mode === 'edit');
  const [loading, setLoading] = useState(false);
  const [acceptedLegal, setAcceptedLegal] = useState(mode === 'edit');
  const [error, setError] = useState<string | null>(null);
  const [propertyStatus, setPropertyStatus] = useState<string>('pending');
  const [boundaryCoords, setBoundaryCoords] = useState<[number, number][]>([]);
  const [areaNotice, setAreaNotice] = useState<string | null>(null);
  const [uploadingMedia, setUploadingMedia] = useState<'photos' | 'video' | 'pdf' | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [manualImageUrl, setManualImageUrl] = useState('');
  const [showGovtRecords, setShowGovtRecords] = useState(false);
  const isEditingCoordsRef = useRef(false);
  const [latInput, setLatInput] = useState('23.0298');
  const [lngInput, setLngInput] = useState('72.5293');
  const [addressSearchText, setAddressSearchText] = useState('');
  const placeResultsRef = useRef<Map<string, PlaceSearchResult>>(new Map());

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    listingType: 'sale' as 'sale' | 'rent' | 'lease',
    category: 'residential' as 'residential' | 'commercial' | 'plot_land',
    visibility: 'public' as 'public' | 'private',
    hideContact: false,
    propertyType: 'Apartment',
    price: 0,
    priceNegotiable: false,
    maintenance: 0,
    securityDeposit: 0,
    location: {
      state: '',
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
      bedrooms: 0,
      bathrooms: 0,
      carpetArea: 0,
      totalArea: 0,
      areaUnit: 'Square Feet',
      priceMode: 'total' as 'total' | 'per_unit',
      ratePerUnit: 0,
      rateUnit: 'Square Feet',
      plotArea: undefined as number | undefined,
      furnishing: 'unfurnished',
      propertyCondition: 'Ready to Move',
      landSarat: 'NA (Non-Agricultural)',
      propertyTitleStatus: 'Title Clear / Available',
      surveyNo: '',
      tpFpDetails: '',
      roadDetails: '',
      facing: '',
      soilType: '',
    },
    amenities: [] as string[],
    images: [] as { url: string; isCover: boolean }[],
    videoUrl: '',
    floorPlanUrl: '',
    documents: [] as { name: string; url: string }[],
  });

  // Load existing property in edit mode
  useEffect(() => {
    if (mode !== 'edit' || !propertyId) return;
    let active = true;
    async function loadProperty() {
      setFetching(true);
      try {
        const res = await api.get(`/api/v1/agent/properties/${propertyId}`);
        const p = res.data.data;
        if (!active || !p) return;

        setPropertyStatus(p.status || 'pending');
        const coords: [number, number] = p.location?.geo?.coordinates || [72.5293, 23.0298];
        const ring = p.location?.boundary?.coordinates?.[0];
        if (Array.isArray(ring) && ring.length >= 3) {
          const latLngRing = ring
            .slice(0, -1)
            .map(([lng, lat]: [number, number]) => [lat, lng] as [number, number]);
          setBoundaryCoords(latLngRing);
        }

        const cat = (p.category || 'residential') as 'residential' | 'commercial' | 'plot_land';
        if (cat === 'plot_land' || p.details?.surveyNo || p.details?.tpFpDetails) {
          setShowGovtRecords(true);
        }

        setFormData({
          title: p.title || '',
          description: p.description || '',
          listingType: p.listingType || 'sale',
          category: cat,
          visibility: p.visibility || 'public',
          hideContact: Boolean(p.hideContact),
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
            boundary:
              p.location?.boundary?.type === 'Polygon' &&
              Array.isArray(p.location?.boundary?.coordinates) &&
              p.location.boundary.coordinates[0]?.length >= 3
                ? p.location.boundary
                : undefined,
          },
          details: {
            bedrooms: Number(p.details?.bedrooms ?? p.features?.bedrooms ?? 3),
            bathrooms: Number(p.details?.bathrooms ?? p.features?.bathrooms ?? 2),
            carpetArea: Number(p.details?.carpetArea ?? p.features?.carpetArea ?? 1500),
            totalArea: Number(
              p.details?.totalArea ?? p.details?.carpetArea ?? p.features?.carpetArea ?? 1500
            ),
            areaUnit: String(p.details?.areaUnit ?? p.features?.areaUnit ?? 'Square Feet'),
            priceMode: (p.details?.priceMode === 'per_unit' ? 'per_unit' : 'total') as
              | 'total'
              | 'per_unit',
            ratePerUnit: Number(p.details?.ratePerUnit ?? 0),
            rateUnit: String(p.details?.rateUnit ?? p.details?.areaUnit ?? 'Square Feet'),
            plotArea: p.details?.plotArea ?? p.features?.plotArea,
            furnishing: String(p.details?.furnishing ?? p.features?.furnishing ?? 'semi'),
            propertyCondition: String(p.details?.propertyCondition ?? 'Ready to Move'),
            landSarat: String(p.details?.landSarat ?? 'NA (Non-Agricultural)'),
            propertyTitleStatus: String(
              p.details?.propertyTitleStatus ?? 'Title Clear / Available'
            ),
            surveyNo: String(p.details?.surveyNo ?? ''),
            tpFpDetails: String(p.details?.tpFpDetails ?? ''),
            roadDetails: String(p.details?.roadDetails ?? 'TP 18m Road'),
            facing: String(p.details?.facing ?? 'East'),
            soilType: String(p.details?.soilType ?? ''),
          },
          amenities: p.amenities || [],
          images: (p.images || []).filter((i: { url: string }) => Boolean(i.url)),
          videoUrl: p.videoUrl || '',
          floorPlanUrl: p.floorPlanUrl || '',
          documents: p.documents || [],
        });
      } catch (err: unknown) {
        const msg =
          err && typeof err === 'object' && 'message' in err
            ? String((err as { message: string }).message)
            : 'Failed to load property';
        if (active) setError(msg);
      } finally {
        if (active) setFetching(false);
      }
    }
    loadProperty();
    return () => {
      active = false;
    };
  }, [mode, propertyId]);

  // Auto-expand government records when switching to plot_land
  useEffect(() => {
    if (formData.category === 'plot_land') {
      setShowGovtRecords(true);
    }
  }, [formData.category]);

  const availableAmenities =
    formData.category === 'plot_land' ? LAND_AMENITIES : RESIDENTIAL_COMMERCIAL_AMENITIES;

  const subtypeOptions = PROPERTY_SUBTYPES_BY_CATEGORY[formData.category] || [];

  const handleCategoryChange = (newCat: 'residential' | 'commercial' | 'plot_land') => {
    const firstSubtype = PROPERTY_SUBTYPES_BY_CATEGORY[newCat]?.[0] || '';
    setFormData((prev) => ({
      ...prev,
      category: newCat,
      propertyType: firstSubtype,
    }));
  };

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
      details: {
        ...prev.details,
        areaUnit: 'Square Feet',
        plotArea: area.sqFt,
        carpetArea: area.sqFt,
        totalArea: area.sqFt,
      },
    }));
    setAreaNotice(`Applied ${area.sqFt.toLocaleString()} sq ft`);
    setTimeout(() => setAreaNotice(null), 4000);
  };

  const handlePlaceSelect = (place: PlaceSearchResult) => {
    setFormData((prev) => ({
      ...prev,
      location: {
        ...prev.location,
        coordinates: [place.lng, place.lat],
        state: place.state || prev.location.state,
        district: place.district || prev.location.district,
        taluka: place.taluka || prev.location.taluka,
        city: place.city || prev.location.city,
        locality: place.locality || prev.location.locality,
        village: place.village || place.locality || prev.location.village,
        society: place.displayName.split(',')[0]?.trim() || prev.location.society,
        pincode: place.pincode || prev.location.pincode,
        address:
          place.displayName.split(',').slice(0, 3).join(',').trim() || prev.location.address,
      },
    }));
  };

  // Sync map/geocoded coordinates into Lat/Lng text inputs
  const coordLng = formData.location.coordinates[0];
  const coordLat = formData.location.coordinates[1];

  useEffect(() => {
    if (isEditingCoordsRef.current) {
      isEditingCoordsRef.current = false;
      return;
    }
    setLatInput(Number(coordLat).toFixed(6));
    setLngInput(Number(coordLng).toFixed(6));
  }, [coordLat, coordLng]);

  const handleMediaUpload = async (
    fileList: FileList | null,
    target: 'photos' | 'video' | 'pdf'
  ) => {
    if (!fileList || fileList.length === 0) return;
    setUploadingMedia(target);
    setUploadError(null);
    try {
      const payload = new FormData();
      Array.from(fileList).forEach((file) => payload.append('files', file));
      const res = await api.post('/api/v1/uploads', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const uploaded: Array<{
        url: string;
        originalName: string;
        kind: 'image' | 'video' | 'pdf';
      }> = res.data?.data?.files || [];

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
          documents: [
            ...prev.documents,
            ...pdfs.map((p) => ({ name: p.originalName, url: p.url })),
          ],
        }));
      }
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'File upload failed';
      setUploadError(msg);
    } finally {
      setUploadingMedia(null);
    }
  };

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      if (mode === 'create' && !user) {
        if (guestContact.name.trim().length < 2) {
          return 'Please enter your full name (at least 2 characters).';
        }
        if (guestContact.phone.trim().length < 6) {
          return 'Please enter a valid phone number.';
        }
      }
      if (formData.title.trim().length < 5) {
        return 'Please enter a property title (at least 5 characters).';
      }
      if (!formData.propertyType || formData.propertyType.trim().length < 2) {
        return 'Please select a property subtype.';
      }
      if (formData.details.priceMode === 'per_unit') {
        if (!formData.details.ratePerUnit || Number(formData.details.ratePerUnit) <= 0) {
          return 'Please enter a valid rate per unit greater than 0.';
        }
        if (!formData.details.totalArea || Number(formData.details.totalArea) <= 0) {
          return 'Please enter the area to calculate total price.';
        }
      }
      if (!formData.price || Number(formData.price) <= 0) {
        return 'Please enter a valid price greater than 0.';
      }
    }
    if (targetStep === 2) {
      if (!formData.location.pincode || formData.location.pincode.trim().length < 4) {
        return 'Pin Code is required (at least 4 digits).';
      }
      if (!formData.location.state.trim()) {
        return 'State is required.';
      }
      if (!formData.location.district.trim()) {
        return 'District is required.';
      }
      if (!formData.location.taluka.trim()) {
        return 'Taluka is required.';
      }
      const areaVal = (formData.location.locality || formData.location.city || '').trim();
      if (areaVal.length < 2) {
        return 'City / Village / Area is required (at least 2 characters).';
      }
    }
    if (targetStep === 3) {
      if (!formData.details.totalArea || Number(formData.details.totalArea) <= 0) {
        return 'Total Area is required.';
      }
      const validPhotos = formData.images.filter((img) => Boolean(img.url?.trim()));
      if (validPhotos.length === 0) {
        return 'Please upload at least 1 property photo before publishing.';
      }
    }
    return null;
  };

  const goToStep = (nextStep: number) => {
    if (nextStep > step) {
      const errMsg = validateStep(step);
      if (errMsg) {
        setError(errMsg);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    setError(null);
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    const step1Err = validateStep(1);
    if (step1Err) {
      setError(step1Err);
      setStep(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const step2Err = validateStep(2);
    if (step2Err) {
      setError(step2Err);
      setStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const step3Err = validateStep(3);
    if (step3Err) {
      setError(step3Err);
      setStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!acceptedLegal) {
      setError('Please accept the Terms & Conditions, Privacy Policy, and confirm permission to store this property in our system.');
      return;
    }

    setLoading(true);
    setError(null);
    const sanitizedBoundary =
      formData.location.boundary?.type === 'Polygon' &&
      Array.isArray(formData.location.boundary.coordinates) &&
      formData.location.boundary.coordinates[0]?.length >= 3
        ? formData.location.boundary
        : undefined;
    const payload = {
      ...formData,
      location: {
        ...formData.location,
        ...(sanitizedBoundary ? { boundary: sanitizedBoundary } : { boundary: undefined }),
      },
    };
    if (!sanitizedBoundary) {
      delete payload.location.boundary;
    }

    try {
      if (mode === 'edit' && propertyId) {
        await api.put(`/api/v1/agent/properties/${propertyId}`, payload);
        router.push('/agent/properties');
      } else if (user && (user.role === 'agent' || user.role === 'admin')) {
        await api.post('/api/v1/agent/properties', payload);
        router.push(user.role === 'admin' ? '/admin/properties' : '/agent/properties');
      } else {
        await api.post(
          '/api/v1/properties',
          user ? payload : { ...payload, guestContact }
        );
        setSubmittedForReview(true);
      }
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : `Failed to ${mode === 'edit' ? 'update' : 'create'} property`;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-500 focus:bg-white dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-900';

  const labelClass = 'block text-xs font-medium text-slate-600 dark:text-slate-300';

  if (fetching) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" />
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          Loading property details...
        </p>
      </div>
    );
  }

  if (submittedForReview) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#1C2536]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">
            Property Submitted for Review
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Thank you! Your property has been sent to our Admin team for approval. Once approved, it will appear on the website and all buyer inquiries will be handled by our Admin desk.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/properties"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Browse Properties
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedForReview(false);
                setStep(1);
              }}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Post Another Property
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:py-8">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/agent/properties"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to listings
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {mode === 'edit' ? 'Edit Property' : 'List a Property'}
            </h1>
            {mode === 'edit' && propertyStatus && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {propertyStatus}
              </span>
            )}
          </div>
        </div>

        {/* Compact Public | Private Segmented Toggle */}
        <div className="inline-flex self-start rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80 sm:self-auto">
          <button
            type="button"
            onClick={() => setFormData((prev) => ({ ...prev, visibility: 'public' }))}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-all ${
              formData.visibility === 'public'
                ? 'bg-white text-emerald-700 shadow-sm dark:bg-[#1C2536] dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            Public
          </button>
          <button
            type="button"
            onClick={() => setFormData((prev) => ({ ...prev, visibility: 'private' }))}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-all ${
              formData.visibility === 'private'
                ? 'bg-white text-amber-700 shadow-sm dark:bg-[#1C2536] dark:text-amber-400'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            Private
          </button>
        </div>
      </div>

      {/* 3-Step Minimal Progress Bar */}
      <nav aria-label="Property wizard steps" className="mt-6">
        <div className="grid grid-cols-3 gap-2">
          {STEPS.map((s) => {
            const isActive = step === s.id;
            const isCompleted = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (mode === 'edit' || s.id <= step) {
                    setError(null);
                    setStep(s.id);
                  }
                }}
                className={`group flex min-h-[44px] flex-col justify-center rounded-xl px-3 py-2 text-left transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : isCompleted
                      ? 'bg-emerald-50/70 text-emerald-700 hover:bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400'
                      : 'bg-slate-50 text-slate-400 dark:bg-slate-800/40 dark:text-slate-500'
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                  {isCompleted ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  ) : (
                    <span
                      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        isActive
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {s.id}
                    </span>
                  )}
                  <span className="hidden truncate sm:inline">{s.label}</span>
                  <span className="truncate sm:hidden">{s.shortLabel}</span>
                </div>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Inline Error Banner */}
      {error && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-rose-50 p-3.5 text-xs font-medium text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Borderless Surface */}
      <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm dark:bg-[#1C2536] sm:p-7">
        {/* ================= STEP 1: BASICS & PRICE ================= */}
        {step === 1 && (
          <div className="space-y-6">
            {mode === 'create' && !user && (
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 dark:border-indigo-500/20 dark:bg-indigo-950/20">
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Your Contact Details (For Admin Verification)
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className={labelClass}>Your Name *</label>
                    <input
                      type="text"
                      value={guestContact.name}
                      onChange={(e) =>
                        setGuestContact((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="Full Name"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Phone Number *</label>
                    <input
                      type="tel"
                      value={guestContact.phone}
                      onChange={(e) =>
                        setGuestContact((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="+91 98765 43210"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Email (Optional)</label>
                    <input
                      type="email"
                      value={guestContact.email}
                      onChange={(e) =>
                        setGuestContact((prev) => ({ ...prev, email: e.target.value }))
                      }
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Listing Type Segmented Control */}
            <div>
              <span className={labelClass}>Listing Type *</span>
              <div className="mt-1.5 grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/70">
                {LISTING_TYPES.map((lt) => {
                  const active = formData.listingType === lt.id;
                  return (
                    <button
                      key={lt.id}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, listingType: lt.id }))
                      }
                      className={`min-h-[42px] rounded-lg text-xs font-semibold transition-all sm:text-sm ${
                        active
                          ? 'bg-white text-indigo-600 shadow-sm dark:bg-[#1C2536] dark:text-indigo-400'
                          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {lt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category 3-Card Selector */}
            <div>
              <span className={labelClass}>Property Category *</span>
              <div className="mt-1.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {CATEGORY_CARDS.map((cat) => {
                  const Icon = cat.icon;
                  const active = formData.category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryChange(cat.id)}
                      className={`flex min-h-[56px] items-center gap-3 rounded-xl p-3.5 text-left transition-all ${
                        active
                          ? 'bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/80 dark:bg-indigo-500/15 dark:text-indigo-300'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          active
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white text-slate-500 dark:bg-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{cat.label}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {cat.hint}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subtype + Possession / Condition */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Property Type *</label>
                <select
                  value={formData.propertyType}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, propertyType: e.target.value }))
                  }
                  className={inputClass}
                >
                  {subtypeOptions.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                  {!subtypeOptions.includes(formData.propertyType) && formData.propertyType && (
                    <option value={formData.propertyType}>{formData.propertyType}</option>
                  )}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className={labelClass}>
                    {formData.details.priceMode === 'per_unit' ? 'Rate per Unit (₹) *' : 'Price (₹) *'}
                  </label>
                  <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          details: { ...prev.details, priceMode: 'total' },
                        }))
                      }
                      className={`rounded-md px-2 py-0.5 transition ${
                        formData.details.priceMode !== 'per_unit'
                          ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      Total
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => {
                          const rate = prev.details.ratePerUnit || 0;
                          const area = prev.details.totalArea || 0;
                          return {
                            ...prev,
                            price: rate > 0 && area > 0 ? Math.round(rate * area) : prev.price,
                            details: {
                              ...prev.details,
                              priceMode: 'per_unit',
                              rateUnit: prev.details.rateUnit || prev.details.areaUnit || 'Square Feet',
                            },
                          };
                        })
                      }
                      className={`rounded-md px-2 py-0.5 transition ${
                        formData.details.priceMode === 'per_unit'
                          ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-300'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      Per Unit
                    </button>
                  </div>
                </div>

                {formData.details.priceMode === 'per_unit' ? (
                  <div className="mt-1.5 space-y-2">
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        min={0}
                        value={formData.details.ratePerUnit || ''}
                        onChange={(e) => {
                          const rate = Number(e.target.value);
                          setFormData((prev) => {
                            const area = prev.details.totalArea || 0;
                            return {
                              ...prev,
                              price: rate > 0 && area > 0 ? Math.round(rate * area) : 0,
                              details: { ...prev.details, ratePerUnit: rate },
                            };
                          });
                        }}
                        placeholder="Rate (₹)"
                        className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-semibold tabular-nums text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-white"
                      />
                      <input
                        type="number"
                        min={0}
                        value={formData.details.totalArea || ''}
                        onChange={(e) => {
                          const area = Number(e.target.value);
                          setFormData((prev) => {
                            const rate = prev.details.ratePerUnit || 0;
                            return {
                              ...prev,
                              price: rate > 0 && area > 0 ? Math.round(rate * area) : 0,
                              details: { ...prev.details, totalArea: area },
                            };
                          });
                        }}
                        placeholder="Area"
                        className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm tabular-nums text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-white"
                      />
                      <select
                        value={formData.details.rateUnit}
                        onChange={(e) => {
                          const unit = e.target.value;
                          setFormData((prev) => ({
                            ...prev,
                            details: { ...prev.details, rateUnit: unit, areaUnit: unit },
                          }));
                        }}
                        className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-xs font-medium text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-white"
                      >
                        {AREA_UNITS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                    {formData.price > 0 && (
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                        Total: {formatPrice(formData.price)} ({formatRatePerUnit(formData.details)})
                      </p>
                    )}
                  </div>
                ) : (
                  <>
                    <input
                      type="number"
                      min={0}
                      value={formData.price || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, price: Number(e.target.value) }))
                      }
                      placeholder="e.g. 9500000"
                      className={`${inputClass} tabular-nums font-semibold`}
                    />
                    {formData.price > 0 && (
                      <p className="mt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                        {formatPrice(formData.price)}
                        {formData.listingType === 'rent' ? ' / month' : ''}
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Negotiable + Maintenance Row */}
            <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
              <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={formData.priceNegotiable}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, priceNegotiable: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Price Negotiable
              </label>

              {formData.category !== 'plot_land' && (
                <div className="flex items-center gap-2 sm:ml-auto">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Maintenance (₹/mo):
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={formData.maintenance || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        maintenance: Number(e.target.value),
                      }))
                    }
                    placeholder="0"
                    className="w-28 min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold tabular-nums text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              )}
            </div>

            {/* Title & Description */}
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Property Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g. 3 BHK Flat in Satellite"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Add key highlights..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-500 focus:bg-white dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-white dark:focus:bg-slate-900"
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 2: LOCATION & PIN ================= */}
        {step === 2 && (
          <div className="space-y-6">
            {/* Compact Map Picker */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                  Pin on Map
                </span>
              </div>

              {areaNotice && (
                <div className="mb-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  {areaNotice}
                </div>
              )}

              <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700/60">
                <LocationPickerMap
                  lat={formData.location.coordinates[1]}
                  lng={formData.location.coordinates[0]}
                  boundary={boundaryCoords}
                  onBoundaryChange={handleBoundaryChange}
                  onApplyArea={handleApplyArea}
                  initialMode={formData.category === 'plot_land' ? 'boundary' : 'pin'}
                  onChange={({ lat, lng }) => {
                    setFormData((prev) => ({
                      ...prev,
                      location: { ...prev.location, coordinates: [lng, lat] },
                    }));
                  }}
                  className="h-64 w-full sm:h-80"
                />
              </div>

              {/* Latitude & Longitude Inputs (Two-way synced with Map Pin) */}
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Latitude</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={latInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      // Support pasting "lat, lng" directly into Latitude field
                      if (raw.includes(',')) {
                        const [pLat, pLng] = raw.split(',').map((s) => s.trim());
                        const parsedLat = Number(pLat);
                        const parsedLng = Number(pLng);
                        setLatInput(pLat);
                        if (pLng !== undefined) setLngInput(pLng);
                        if (
                          pLat &&
                          pLng &&
                          Number.isFinite(parsedLat) &&
                          Number.isFinite(parsedLng) &&
                          parsedLat >= -90 &&
                          parsedLat <= 90 &&
                          parsedLng >= -180 &&
                          parsedLng <= 180
                        ) {
                          isEditingCoordsRef.current = true;
                          setFormData((prev) => ({
                            ...prev,
                            location: { ...prev.location, coordinates: [parsedLng, parsedLat] },
                          }));
                        }
                        return;
                      }

                      setLatInput(raw);
                      const parsedLat = Number(raw);
                      const parsedLng = Number(lngInput);
                      if (
                        raw.trim() !== '' &&
                        Number.isFinite(parsedLat) &&
                        Number.isFinite(parsedLng) &&
                        parsedLat >= -90 &&
                        parsedLat <= 90 &&
                        parsedLng >= -180 &&
                        parsedLng <= 180
                      ) {
                        isEditingCoordsRef.current = true;
                        setFormData((prev) => ({
                          ...prev,
                          location: { ...prev.location, coordinates: [parsedLng, parsedLat] },
                        }));
                      }
                    }}
                    placeholder="e.g. 23.029800"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Longitude</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={lngInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setLngInput(raw);
                      const parsedLat = Number(latInput);
                      const parsedLng = Number(raw);
                      if (
                        raw.trim() !== '' &&
                        Number.isFinite(parsedLat) &&
                        Number.isFinite(parsedLng) &&
                        parsedLat >= -90 &&
                        parsedLat <= 90 &&
                        parsedLng >= -180 &&
                        parsedLng <= 180
                      ) {
                        isEditingCoordsRef.current = true;
                        setFormData((prev) => ({
                          ...prev,
                          location: { ...prev.location, coordinates: [parsedLng, parsedLat] },
                        }));
                      }
                    }}
                    placeholder="e.g. 72.529300"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Search Location to Complete Address (or enter Lat, Lng) */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                Search Location to Complete Address
              </label>
              <SearchableCombobox
                value={addressSearchText}
                options={[]}
                allowCustom={false}
                placeholder="Search location on map or enter Lat, Lng (e.g. 23.0298, 72.5293)..."
                emptyMessage="Type a place name or Lat, Lng coordinates"
                onAsyncSearch={async (query) => {
                  const places = await searchPlaces(query);
                  placeResultsRef.current.clear();
                  return places.map((p) => {
                    const key = `${p.displayName} (${p.lat.toFixed(4)}, ${p.lng.toFixed(4)})`;
                    placeResultsRef.current.set(key, p);
                    return {
                      value: key,
                      label: p.displayName,
                      subtitle: `${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}`,
                    };
                  });
                }}
                onChange={(val) => {
                  setAddressSearchText(val);
                  const place = placeResultsRef.current.get(val);
                  if (place) {
                    handlePlaceSelect(place);
                  }
                }}
              />
            </div>

            {/* Pin-Code-First Cascading Location Fields */}
            <LocationHierarchyFields
              location={formData.location}
              onChange={(updater) =>
                setFormData((prev) => ({
                  ...prev,
                  location: { ...prev.location, ...updater(prev.location) },
                }))
              }
            />

            {/* Society & Address */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Society / Building</label>
                <input
                  type="text"
                  value={formData.location.society}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      location: { ...prev.location, society: e.target.value },
                    }))
                  }
                  placeholder="Society or project name"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Street / Landmark</label>
                <input
                  type="text"
                  value={formData.location.address}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      location: { ...prev.location, address: e.target.value },
                    }))
                  }
                  placeholder="Nearby landmark or road"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Collapsible Government & Cadastral Records */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50">
              <button
                type="button"
                onClick={() => setShowGovtRecords((v) => !v)}
                className="flex min-h-[48px] w-full items-center justify-between px-4 py-3 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Landmark className="h-4 w-4 text-indigo-500" />
                  <div>
                    <p className="text-xs font-semibold text-slate-800 dark:text-white">
                      Land &amp; Govt Records (Optional)
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Survey, TP/FP
                    </p>
                  </div>
                </div>
                {showGovtRecords ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {showGovtRecords && (
                <div className="grid grid-cols-1 gap-4 border-t border-slate-200/70 p-4 dark:border-slate-700/60 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Survey / Block No.</label>
                    <input
                      type="text"
                      value={formData.details.surveyNo}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          details: { ...prev.details, surveyNo: e.target.value },
                        }))
                      }
                      placeholder="e.g. 142 / Paiki 2"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>TP No. / FP No.</label>
                    <input
                      type="text"
                      value={formData.details.tpFpDetails}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          details: { ...prev.details, tpFpDetails: e.target.value },
                        }))
                      }
                      placeholder="e.g. TP 50 / FP 18"
                      className={inputClass}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= STEP 3: SPECS & MEDIA ================= */}
        {step === 3 && (
          <div className="space-y-6">
            {/* Core Area & Legal Status */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>Total Area *</label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="number"
                    min={0}
                    value={formData.details.totalArea || ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        details: { ...prev.details, totalArea: Number(e.target.value) },
                      }))
                    }
                    placeholder="e.g. 1850"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold tabular-nums text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-white"
                  />
                  <select
                    value={formData.details.areaUnit}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        details: { ...prev.details, areaUnit: e.target.value },
                      }))
                    }
                    className="w-44 shrink-0 min-h-[44px] rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-700/70 dark:bg-slate-800/70 dark:text-white"
                  >
                    {AREA_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Land Type</label>
                <select
                  value={formData.details.landSarat}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      details: { ...prev.details, landSarat: e.target.value },
                    }))
                  }
                  className={inputClass}
                >
                  {LAND_SARAT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Title / Ownership</label>
                <select
                  value={formData.details.propertyTitleStatus}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      details: { ...prev.details, propertyTitleStatus: e.target.value },
                    }))
                  }
                  className={inputClass}
                >
                  {PROPERTY_TITLE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Category-Specific Specs */}
            {formData.category === 'plot_land' ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Plot Area (Sq Ft)</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.details.plotArea ?? ''}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        details: {
                          ...prev.details,
                          plotArea: e.target.value ? Number(e.target.value) : undefined,
                        },
                      }))
                    }
                    placeholder="e.g. 500"
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Soil Type</label>
                  <select
                    value={formData.details.soilType}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        details: { ...prev.details, soilType: e.target.value },
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="">Select Soil Type</option>
                    {SOIL_TYPE_OPTIONS.map((soil) => (
                      <option key={soil} value={soil}>
                        {soil}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {formData.category === 'residential' && (
                  <div>
                    <label className={labelClass}>Bedrooms</label>
                    <input
                      type="number"
                      min={0}
                      value={formData.details.bedrooms}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          details: { ...prev.details, bedrooms: Number(e.target.value) },
                        }))
                      }
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                )}
                <div>
                  <label className={labelClass}>
                    {formData.category === 'commercial' ? 'Washrooms' : 'Bathrooms'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.details.bathrooms}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        details: { ...prev.details, bathrooms: Number(e.target.value) },
                      }))
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Carpet Area (sq.ft)</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.details.carpetArea}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        details: { ...prev.details, carpetArea: Number(e.target.value) },
                      }))
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div className={formData.category === 'commercial' ? 'col-span-2' : ''}>
                  <label className={labelClass}>Furnishing</label>
                  <select
                    value={formData.details.furnishing}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        details: { ...prev.details, furnishing: e.target.value },
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="unfurnished">Unfurnished</option>
                    <option value="semi">Semi-Furnished</option>
                    <option value="furnished">Fully Furnished</option>
                  </select>
                </div>
              </div>
            )}

            {/* Amenities Multi-Select Chips */}
            <div>
              <span className={labelClass}>Amenities</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {availableAmenities.map((amenity) => {
                  const selected = formData.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => handleAmenityToggle(amenity)}
                      className={`min-h-[40px] rounded-full px-3.5 text-xs font-medium transition-all ${
                        selected
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                    >
                      {amenity}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Photos, Video & PDF Uploads */}
            <div className="space-y-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold text-slate-800 dark:text-white">
                    Photos &amp; Files *
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    At least 1 photo is required
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowUrlInput((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add URL
                </button>
              </div>

              {uploadError && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                  {uploadError}
                </p>
              )}

              {/* Upload Buttons */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <label className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  {uploadingMedia === 'photos' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
                  ) : (
                    <UploadCloud className="h-4 w-4 text-indigo-500" />
                  )}
                  <span>{mode === 'edit' ? 'Upload New Photos' : 'Photos'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleMediaUpload(e.target.files, 'photos')}
                  />
                </label>

                <label className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  {uploadingMedia === 'video' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
                  ) : (
                    <Video className="h-4 w-4 text-indigo-500" />
                  )}
                  <span>{formData.videoUrl ? 'Replace Video' : 'Video'}</span>
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => handleMediaUpload(e.target.files, 'video')}
                  />
                </label>

                <label className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  {uploadingMedia === 'pdf' ? (
                    <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
                  ) : (
                    <FileText className="h-4 w-4 text-indigo-500" />
                  )}
                  <span>PDF</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    multiple
                    className="hidden"
                    onChange={(e) => handleMediaUpload(e.target.files, 'pdf')}
                  />
                </label>
              </div>

              {/* Optional Manual Image URL */}
              {showUrlInput && (
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                    placeholder="https://example.com/photo.jpg"
                    className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!manualImageUrl.trim()) return;
                      setFormData((prev) => ({
                        ...prev,
                        images: [
                          ...prev.images,
                          { url: manualImageUrl.trim(), isCover: prev.images.length === 0 },
                        ],
                      }));
                      setManualImageUrl('');
                      setShowUrlInput(false);
                    }}
                    className="min-h-[42px] shrink-0 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white"
                  >
                    Add
                  </button>
                </div>
              )}

              {/* Uploaded Photos Grid */}
              {formData.images.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {formData.images.map((img, idx) => (
                    <div
                      key={`${img.url}-${idx}`}
                      className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-700"
                    >
                      <img
                        src={img.url}
                        alt={`Property photo ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              images: prev.images.map((item, i) => ({
                                ...item,
                                isCover: i === idx,
                              })),
                            }))
                          }
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold backdrop-blur ${
                            img.isCover
                              ? 'bg-amber-500 text-white'
                              : 'bg-black/60 text-white hover:bg-black/80'
                          }`}
                        >
                          <Star className="h-2.5 w-2.5" />
                          {img.isCover ? 'Featured' : 'Set Featured'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove photo"
                          className="rounded-lg bg-black/60 p-1.5 text-white hover:bg-rose-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Video & Document Pills */}
              {(formData.videoUrl || formData.documents.length > 0) && (
                <div className="flex flex-wrap gap-2 text-xs">
                  {formData.videoUrl && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1.5 font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                      <Video className="h-3.5 w-3.5" />
                      Video attached
                    </span>
                  )}
                  {formData.documents.map((doc, idx) => (
                    <span
                      key={`${doc.url}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200/70 px-2.5 py-1.5 font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {doc.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Ready to Publish Summary Strip */}
            <div className="rounded-2xl bg-indigo-50/70 p-4 dark:bg-indigo-500/10">
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <div className="text-xs">
                  <p className="font-semibold text-indigo-950 dark:text-indigo-200">
                    Ready to {mode === 'edit' ? 'save changes' : 'publish'}
                  </p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    <span className="font-semibold">{formData.propertyType}</span> •{' '}
                    {formData.details.propertyCondition} •{' '}
                    <span className="font-semibold tabular-nums">
                      {formatPrice(formData.price)}
                    </span>{' '}
                    • {formData.location.city || 'City'}
                    {formData.location.pincode ? ` (${formData.location.pincode})` : ''} •{' '}
                    {formData.visibility === 'private' ? 'Private Link' : 'Public'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Privacy Toggle & Legal Consent at end of Create / Edit Property */}
      {(step === 3 || mode === 'edit') && (
        <div className="mt-5 space-y-3">
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-left text-xs text-slate-700 transition hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <input
              type="checkbox"
              checked={Boolean(formData.hideContact)}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, hideContact: e.target.checked }))
              }
              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-emerald-600"
            />
            <span>
              <strong className="block text-slate-900 dark:text-white">
                Hide my name &amp; phone number on this listing
              </strong>
              <span className="mt-0.5 block text-[11px] text-slate-500 dark:text-slate-400">
                When enabled, your name, phone, email, and agency name are hidden from public pages, private share links, and API responses. Buyers will see the listing as managed by our team.
              </span>
            </span>
          </label>
          <LegalConsentCheckbox
            checked={acceptedLegal}
            onChange={setAcceptedLegal}
            context="property"
          />
        </div>
      )}

      {/* Sticky Mobile Bottom Action Bar */}
      <div className="sticky bottom-0 z-20 -mx-4 mt-5 flex items-center justify-between gap-3 border-t border-slate-100 bg-white/95 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-[#0E1626]/95 sm:static sm:mx-0 sm:mt-6 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => goToStep(step - 1)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-slate-100 px-5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2.5">
          {step < 3 && (
            <button
              type="button"
              onClick={() => goToStep(step + 1)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          {(step === 3 || mode === 'edit') && (
            <button
              type="button"
              disabled={loading || !acceptedLegal}
              onClick={handleSubmit}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-500 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {mode === 'edit' ? 'Updating...' : 'Publishing...'}
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  {mode === 'edit' ? 'Update Property' : 'Publish Property'}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
