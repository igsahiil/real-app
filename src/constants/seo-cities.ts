export interface GujaratCitySeo {
  slug: string;
  name: string;
  district: string;
  headline: string;
  description: string;
  intro: string;
  highlights: string[];
  faqs: { question: string; answer: string }[];
}

export const GUJARAT_SEO_CITIES: GujaratCitySeo[] = [
  {
    slug: 'ahmedabad',
    name: 'Ahmedabad',
    district: 'Ahmedabad',
    headline: 'Verified Properties, NA Plots & Homes in Ahmedabad',
    description:
      'Explore clear-title residential apartments, villas, commercial spaces, and NA plots in Ahmedabad across SG Highway, Bopal, Science City, Shilaj, and Sanand corridors.',
    intro:
      'Ahmedabad is Gujarat’s largest commercial and residential real estate hub, combining strong infrastructure along SG Highway, SP Ring Road, and Ahmedabad Metro with growing demand for verified plots, flats, and office spaces.',
    highlights: [
      'SG Highway & SP Ring Road connectivity',
      'Sanand, Changodar & Dholera investment corridors',
      'High demand for NA plots, 2/3/4 BHK flats & retail spaces',
      'Strong appreciation across Shilaj, Bopal, Shela & Science City',
    ],
    faqs: [
      {
        question: 'Which areas in Ahmedabad are best for buying property?',
        answer:
          'Popular residential and investment corridors include Bopal, Shela, Shilaj, Science City, Vaishnodevi Circle, SG Highway, and nearby NA/industrial belts such as Sanand and Changodar.',
      },
      {
        question: 'What documents should I verify before buying a plot in Ahmedabad?',
        answer:
          'Always verify the title deed chain, NA (Non-Agricultural) conversion order, TP/FP details, encumbrance certificate, and applicable Jantri value before registration.',
      },
    ],
  },
  {
    slug: 'gandhinagar',
    name: 'Gandhinagar',
    district: 'Gandhinagar',
    headline: 'Verified Plots, Villas & Homes in Gandhinagar',
    description:
      'Find verified residential homes, NA plots, farm lands, and commercial offices in Gandhinagar near GIFT City, Kudasan, Sargasan, Raysan, and Infocity.',
    intro:
      'As Gujarat’s planned capital and home to GIFT City, Gandhinagar offers wide green roads, rapid metro expansion, and strong long-term value for residential buyers and land investors.',
    highlights: [
      'GIFT City financial & IT growth hub',
      'Kudasan, Sargasan & Raysan residential corridors',
      'Metro rail connectivity with Ahmedabad',
      'Planned urban sectors and clean-title NA plots',
    ],
    faqs: [
      {
        question: 'Is Gandhinagar good for long-term real estate investment?',
        answer:
          'Yes. Proximity to GIFT City, Infocity, educational institutions, and the Ahmedabad–Gandhinagar Metro supports steady residential and commercial demand.',
      },
      {
        question: 'Which Gandhinagar localities have active plot and flat listings?',
        answer:
          'Kudasan, Sargasan, Raysan, Koba, Randesan, and Pethapur are among the most searched areas for flats, villas, and plots.',
      },
    ],
  },
  {
    slug: 'mehsana',
    name: 'Mehsana',
    district: 'Mehsana',
    headline: 'Verified Land, NA Plots & Properties in Mehsana',
    description:
      'Discover agricultural land, NA plots, residential bungalows, and commercial properties across Mehsana district including Kadi, Unjha, Visnagar, and Highway belts.',
    intro:
      'Mehsana is a fast-growing North Gujarat real estate market driven by agro-industry, industrial estates, highway connectivity to Ahmedabad, and strong demand for clear-title plots and farmland.',
    highlights: [
      'Direct highway access to Ahmedabad & Gandhinagar',
      'Active NA plotting & agricultural land market',
      'Key growth towns: Mehsana City, Kadi, Unjha, Visnagar & Vijapur',
      'Strong commercial demand along Modhera & Radhanpur roads',
    ],
    faqs: [
      {
        question: 'What types of properties are popular in Mehsana?',
        answer:
          'Buyers in Mehsana frequently look for agricultural land, farmhouse plots, NA residential plots, bungalows, and highway-touch commercial properties.',
      },
      {
        question: 'How is land area measured in Mehsana, Gujarat?',
        answer:
          'Land is commonly quoted in Vigha (Bigha), Guntha, Square Yards (Var), Square Metres, or Acres. You can convert units instantly using our free Gujarat Land Area Converter.',
      },
    ],
  },
  {
    slug: 'kadi',
    name: 'Kadi',
    district: 'Mehsana',
    headline: 'Verified Plots, Farms & Industrial Land in Kadi',
    description:
      'Browse clear-title agricultural land, NA plots, industrial sheds, and residential properties in Kadi (Mehsana), including Thol, Nandasan, and Ahmedabad highway belts.',
    intro:
      'Located just north-west of Ahmedabad, Kadi is a premier hub for industrial estates, weekend farmhouses near Thol, residential townships, and high-growth NA land investments.',
    highlights: [
      'Close proximity to Ahmedabad, Kalol & Thol Bird Sanctuary belt',
      'Strong GIDC & industrial warehouse demand',
      'Popular for weekend villas, farm plots & NA layouts',
      'Rapid infrastructure growth along Kadi–Thol & Kadi–Ahmedabad roads',
    ],
    faqs: [
      {
        question: 'Why is Kadi a high-demand land market near Ahmedabad?',
        answer:
          'Kadi combines affordability relative to Ahmedabad with strong industrial growth, highway connectivity, and scenic farmhouse pockets around Thol and surrounding villages.',
      },
      {
        question: 'How do I check Jantri and area conversions for Kadi plots?',
        answer:
          'Verify the latest applicable Gujarat Jantri rate with the Sub-Registrar/GARVI portal and use our built-in area converter for Vigha, Guntha, Var, and Sq.Ft conversions.',
      },
    ],
  },
  {
    slug: 'surat',
    name: 'Surat',
    district: 'Surat',
    headline: 'Verified Homes, Commercial & Plots in Surat',
    description:
      'Explore verified flats, villas, commercial shops, and NA land in Surat across Vesu, Adajan, Pal, Piplod, Varachha, and Dumas Road.',
    intro:
      'Surat is one of India’s fastest-growing urban economies, powered by diamond, textile, and modern commercial hubs with sustained demand for residential apartments, retail spaces, and land.',
    highlights: [
      'Strong industrial & commercial employment base',
      'Prime residential zones: Vesu, Adajan, Pal & Piplod',
      'Upcoming metro and coastal/ring road connectivity',
      'Active commercial & industrial land corridors',
    ],
    faqs: [
      {
        question: 'Which areas in Surat are top choices for homebuyers?',
        answer:
          'Vesu, Adajan, Pal, Althan, Piplod, and City Light are popular for residential apartments and family homes.',
      },
      {
        question: 'Are commercial shops and plots available in Surat?',
        answer:
          'Yes, browse the Properties catalog filtered by Commercial or Plots & Land to view verified Surat listings.',
      },
    ],
  },
  {
    slug: 'vadodara',
    name: 'Vadodara',
    district: 'Vadodara',
    headline: 'Verified Properties, Villas & NA Plots in Vadodara',
    description:
      'Find clear-title flats, bungalows, commercial spaces, and plots in Vadodara across Alkapuri, Gotri, Vasna-Bhayli, Akota, and Waghodia Road.',
    intro:
      'Known as Gujarat’s cultural and educational capital, Vadodara offers balanced property pricing, strong industrial demand, and thriving residential neighborhoods along Vasna-Bhayli and Gotri.',
    highlights: [
      'Vasna-Bhayli & Gotri residential expansion',
      'Industrial & logistics demand along Waghodia & Savli corridors',
      'Strong educational & corporate tenant demand',
      'Accessible entry pricing for plots and bungalows',
    ],
    faqs: [
      {
        question: 'Which localities are growing fastest in Vadodara?',
        answer:
          'Vasna-Bhayli, Gotri, Sevasi, New Alkapuri, and Waghodia Road are seeing strong residential and commercial development.',
      },
      {
        question: 'What property types can I explore in Vadodara?',
        answer:
          'You can filter Vadodara listings for apartments, villas, commercial offices, retail shops, NA plots, and agricultural land.',
      },
    ],
  },
  {
    slug: 'rajkot',
    name: 'Rajkot',
    district: 'Rajkot',
    headline: 'Verified Plots, Homes & Commercial Spaces in Rajkot',
    description:
      'Discover verified residential flats, bungalows, industrial sheds, and NA plots in Rajkot across Kalawad Road, 150 Feet Ring Road, Amin Marg, and Morbi Road.',
    intro:
      'Rajkot is the commercial engine of Saurashtra, supported by manufacturing, engineering, and major regional infrastructure projects driving steady demand for residential and industrial real estate.',
    highlights: [
      'Kalawad Road & 150 Feet Ring Road prime zones',
      'Industrial & warehouse hubs along Metoda & Morbi Road',
      'Regional connectivity boosted by Rajkot International Airport',
      'Strong demand for NA plots, bungalows & commercial spaces',
    ],
    faqs: [
      {
        question: 'Where do buyers prefer to invest in Rajkot?',
        answer:
          'Kalawad Road, 150 Feet Ring Road, Nana Mava, Raiya Road, and industrial corridors like Metoda and Morbi Road are top investment pockets.',
      },
      {
        question: 'Can I estimate EMI and stamp duty before purchasing?',
        answer:
          'Yes, use our free EMI & Land Area Calculators to plan loan payments and unit conversions before booking a property.',
      },
    ],
  },
];

export function getGujaratCityBySlug(slug: string): GujaratCitySeo | undefined {
  return GUJARAT_SEO_CITIES.find((c) => c.slug === slug.toLowerCase());
}
