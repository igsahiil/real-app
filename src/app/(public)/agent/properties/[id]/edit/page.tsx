'use client';

import { useParams } from 'next/navigation';
import { PropertyFormWizard } from '@/components/property/PropertyFormWizard';

export default function EditPropertyPage() {
  const params = useParams<{ id: string }>();
  return <PropertyFormWizard mode="edit" propertyId={params.id} />;
}
