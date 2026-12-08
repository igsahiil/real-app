'use client';

import { useParams, useSearchParams } from 'next/navigation';
import { PropertyFormWizard } from '@/components/property/PropertyFormWizard';

export default function EditPropertyPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const rawStep = Number(searchParams.get('step'));
  const initialStep = rawStep >= 1 && rawStep <= 3 ? rawStep : 1;

  return <PropertyFormWizard mode="edit" propertyId={params.id} initialStep={initialStep} />;
}
