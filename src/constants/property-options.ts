export const PROPERTY_SUBTYPES_BY_CATEGORY: Record<
  'residential' | 'commercial' | 'plot_land',
  string[]
> = {
  residential: [
    'Apartment',
    'Villa / Bungalow',
    'Independent House',
    'Penthouse',
    'Duplex',
    'Row House',
    'Studio Apartment',
    'Farm House',
  ],
  commercial: [
    'Office Space',
    'Retail Shop',
    'Showroom',
    'Warehouse / Godown',
    'Industrial Shed',
    'Commercial Building',
    'Co-Working Space',
  ],
  plot_land: [
    'Residential Plot',
    'Commercial Land',
    'Industrial Land',
    'Agricultural Land',
    'NA Land (Non-Agricultural)',
  ],
};

export const AREA_UNITS = [
  'Square Feet',
  'Square Meter',
  'Square Yard',
  'Acre',
  'Bigha',
  'Hectare',
  'Guntha',
  'Vigha',
  'Marla',
  'Kanal',
];

export const LAND_SARAT_OPTIONS = [
  'Old Tenure (Juni Sharat)',
  'New Tenure (Navi Sharat)',
  'NA (Non-Agricultural)',
  'Restricted Tenure',
  'Freehold',
  'Leasehold',
];

export const PROPERTY_TITLE_OPTIONS = [
  'Title Clear / Available',
  '7/12 & 8A Available',
  'NA Order Available',
  'RERA Registered',
  'Under Process',
];

export const PROPERTY_CONDITION_OPTIONS = [
  'New / Fresh Construction',
  'Resale / Old Property',
  'Under Construction',
  'Ready to Move',
];

export const ROAD_DETAILS_OPTIONS = [
  'Internal Society Road',
  'Single Lane Road',
  '2-Lane Road',
  '4-Lane Highway',
  'TP 12m Road',
  'TP 18m Road',
  'TP 24m Road',
  'TP 30m Road',
  'TP 60m Ring Road',
  'Corner Plot',
];

export const FACING_OPTIONS = [
  'East',
  'West',
  'North',
  'South',
  'North-East',
  'North-West',
  'South-East',
  'South-West',
];

export const SOIL_TYPE_OPTIONS = [
  'Alluvial Soil',
  'Black / Cotton Soil',
  'Red & Yellow Soil',
  'Laterite Soil',
  'Sandy / Loamy Soil',
];

export const RESIDENTIAL_COMMERCIAL_AMENITIES = [
  'Swimming Pool',
  'Gymnasium & Fitness',
  '24/7 Security & CCTV',
  'Power Backup',
  'Clubhouse',
  'Landscaped Garden',
  'Children Play Area',
  'Covered Car Parking',
  'High-Speed Elevators',
  'Gated Community',
];

export const LAND_AMENITIES = [
  'Electricity',
  'Borewell',
  'Boundary Wall',
  'House / Farm Structure',
  'Water Connection',
  'Road Touch',
  'Gated Entry',
  '24/7 Security & CCTV',
];
