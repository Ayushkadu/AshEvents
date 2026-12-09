export type ServiceId =
  | 'balloon-decoration'
  | 'flower-decoration'
  | 'rangoli'
  | 'mehndi'
  | 'bridal-makeup'
  | 'special-occasions';

export interface SubcategoryItem {
  id: string;
  name: string;
  description: string;
  suitabilityNote: string;
}

export interface ServiceCategory {
  id: ServiceId;
  editorialNumber: string;
  name: string;
  shortTagline: string;
  description: string;
  imageSrc?: string;
  artworkVariant?: 'rangoli' | 'special-occasions';
  imageAlt: string;
  accentSurface: string;
  subcategories: SubcategoryItem[];
}

export const SERVICES_CATALOG: ServiceCategory[] = [
  {
    id: 'balloon-decoration',
    editorialNumber: '01',
    name: 'Balloon Decoration',
    shortTagline: 'Pastel arches, organic garlands & milestone themes',
    description:
      'Customised organic balloon installations crafted in blush pink, warm peach, cream, and lavender palettes for joyful home and banquet celebrations.',
    imageSrc: '/src/assets/images/service_balloon_decor_1796799437009.jpg',
    imageAlt: 'Pastel blush pink, peach, and lavender organic balloon arch in a sunlit living room',
    accentSurface: 'bg-[#FBF1EE]',
    subcategories: [
      { id: 'birthday-decoration', name: 'Birthday Decoration', description: 'Themed arches, backdrop drapes, and cake table styling for every age.', suitabilityNote: 'Home & Banquet Halls' },
      { id: 'baby-welcome-decoration', name: 'Baby Welcome Decoration', description: 'Gentle pastel balloons and welcome signage for newborn homecomings.', suitabilityNote: 'Living Room & Nursery' },
      { id: 'room-decoration', name: 'Room Decoration', description: 'Intimate ceiling canopies, rose petals, and warm fairy light setups.', suitabilityNote: 'Bedroom & Suite Surprises' },
      { id: 'anniversary-decoration', name: 'Anniversary Decoration', description: 'Romantic metallic-pastel clusters and personalised milestone frames.', suitabilityNote: 'Home & Private Dining' },
      { id: 'surprise-decoration', name: 'Surprise Decoration', description: 'Discreet same-day setup for unforgettable midnight or evening reveals.', suitabilityNote: 'Express Same-Day Setup' },
      { id: 'naming-ceremony-balloon', name: 'Naming Ceremony Decoration', description: 'Soft cradle backdrops and festive pastel garlands for Barsa rituals.', suitabilityNote: 'Home & Community Halls' },
    ],
  },
  {
    id: 'flower-decoration',
    editorialNumber: '02',
    name: 'Flower Decoration',
    shortTagline: 'Fresh roses, jasmine, hydrangeas & sacred mandaps',
    description:
      'Fragrant fresh-flower arrangements combining traditional Indian garlands with modern pastel stage architecture and grand venue entrances.',
    imageSrc: '/src/assets/images/service_flower_stage_1796799437753.jpg',
    imageAlt: 'Luxury floral stage and grand entrance adorned with blush pink peonies, peach roses, and ivory drapes',
    accentSurface: 'bg-[#F5EFF7]',
    subcategories: [
      { id: 'flower-stage-decoration', name: 'Flower Stage Decoration', description: 'Layered floral backdrops tailored for receptions and sangeet evenings.', suitabilityNote: 'Banquet & Lawn Stages' },
      { id: 'wedding-flower-decoration', name: 'Wedding Flower Decoration', description: 'Full-venue floral styling from varmala stage to dining pavilions.', suitabilityNote: 'Full Wedding Venues' },
      { id: 'room-flower-decoration', name: 'Room Flower Decoration', description: 'Fresh rose, mogra, and tuberose accents for bridal and family suites.', suitabilityNote: 'Bridal & Family Suites' },
      { id: 'entrance-decoration', name: 'Entrance Decoration', description: 'Welcoming floral arches, torans, and lantern-lined guest walkways.', suitabilityNote: 'Gates & Foyers' },
      { id: 'mandap-decoration', name: 'Mandap Decoration', description: 'Sacred four-pillar wedding mandaps draped in silk and fresh blooms.', suitabilityNote: 'Indoor & Lawn Mandaps' },
    ],
  },
  {
    id: 'rangoli',
    editorialNumber: '03',
    name: 'Rangoli',
    shortTagline: 'Sanskar Bharti, petal artistry & ceremonial welcome mats',
    description:
      'Hand-drawn auspicious floor art blending intricate Maharashtrian Sanskar Bharti geometry with vibrant powders and fresh flower petals.',
    artworkVariant: 'rangoli',
    imageAlt: 'Intricate Sanskar Bharti and floral petal rangoli artwork in blush, peach, lavender, and gold',
    accentSurface: 'bg-[#F9F2EC]',
    subcategories: [
      { id: 'traditional-rangoli', name: 'Traditional Rangoli', description: 'Classic dot-grid motifs and lotus borders for auspicious ceremonies.', suitabilityNote: 'Thresholds & Courtyards' },
      { id: 'sanskar-bharti-rangoli', name: 'Sanskar Bharti Rangoli', description: 'Multi-layered concentric circles and sacred traditional patterns.', suitabilityNote: 'Weddings & Cultural Events' },
      { id: 'wedding-rangoli', name: 'Wedding Rangoli', description: 'Grand mandap-side and entrance centrepieces in coordinated wedding hues.', suitabilityNote: 'Mandap & Hall Entrances' },
      { id: 'festival-rangoli', name: 'Festival Rangoli', description: 'Diwali, Gudi Padwa, and Ganeshotsav courtyard installations with diyas.', suitabilityNote: 'Home & Society Courtyards' },
      { id: 'welcome-rangoli', name: 'Welcome Rangoli', description: 'Customised floral and powder threshold art greeting arriving guests.', suitabilityNote: 'Event Reception Foyers' },
    ],
  },
  {
    id: 'mehndi',
    editorialNumber: '04',
    name: 'Mehndi',
    shortTagline: 'Bridal motifs, fine Arabic trails & family celebrations',
    description:
      'Natural, deep-staining henna artistry applied with delicate precision for brides, families, and festive mehndi afternoons.',
    imageSrc: '/src/assets/images/service_mehndi_art_1796799438341.jpg',
    imageAlt: 'Close-up of intricate bridal mehndi henna artistry with pastel floral bangles',
    accentSurface: 'bg-[#FBF1EE]',
    subcategories: [
      { id: 'arabic-mehndi', name: 'Arabic Mehndi', description: 'Flowing botanical vines and graceful shaded paisley trails.', suitabilityNote: 'Sangeet & Festive Guests' },
      { id: 'bridal-mehndi', name: 'Bridal Mehndi', description: 'Full-arm storytelling motifs, lotus mandalas, and fine traditional detailing.', suitabilityNote: 'Brides (Home Visit)' },
      { id: 'indian-mehndi', name: 'Indian Mehndi', description: 'Rich classic peacock, jali, and ceremonial bridal patterns.', suitabilityNote: 'Traditional Ceremonies' },
      { id: 'engagement-mehndi', name: 'Engagement Mehndi', description: 'Refined palm and wrist designs tailored to complement ring ceremonies.', suitabilityNote: 'Pre-Wedding Functions' },
      { id: 'festival-mehndi', name: 'Festival Mehndi', description: 'Quick, elegant designs for Teej, Karwa Chauth, and family gatherings.', suitabilityNote: 'Group & Family Bookings' },
    ],
  },
  {
    id: 'bridal-makeup',
    editorialNumber: '05',
    name: 'Bridal Makeup',
    shortTagline: 'Luminous skin finishes, saree draping & floral hairstyling',
    description:
      'Timeless Indian bridal and occasion beauty artistry designed to look luminous in person and effortless across every wedding photograph.',
    imageSrc: '/src/assets/images/service_bridal_makeup_1796799440129.jpg',
    imageAlt: 'Indian bride in pastel peach lehenga with luminous traditional bridal makeup and jasmine hair gajra',
    accentSurface: 'bg-[#F5EFF7]',
    subcategories: [
      { id: 'bridal-makeup-sub', name: 'Bridal Makeup', description: 'Complete wedding-day skin prep, HD/airbrush finish, hairstyling, and draping.', suitabilityNote: 'Venue & Home Dressing' },
      { id: 'engagement-makeup', name: 'Engagement Makeup', description: 'Soft-focus pastel glam crafted for daytime or evening ring ceremonies.', suitabilityNote: 'Day & Evening Functions' },
      { id: 'party-makeup', name: 'Party Makeup', description: 'Refined, long-wear looks for bridesmaids, mothers, and reception guests.', suitabilityNote: 'Family & Bridesmaids' },
      { id: 'traditional-makeup', name: 'Traditional Makeup', description: 'Authentic Maharashtrian Nauvari styling with classic kohl and fresh gajra.', suitabilityNote: 'Maharashtrian Ceremonies' },
    ],
  },
  {
    id: 'special-occasions',
    editorialNumber: '06',
    name: 'Special Occasions',
    shortTagline: 'Traditional samskaras, family milestones & sacred rituals',
    description:
      'End-to-end thematic planning and culturally rooted decoration for cherished Maharashtrian and Indian family milestones.',
    imageSrc: '/src/assets/images/hero_floral_mandap_1796799438053.jpg',
    imageAlt: 'Grand wedding and ceremonial floral celebration setup with pastel roses and brass lanterns',
    accentSurface: 'bg-[#F9F2EC]',
    subcategories: [
      { id: 'baby-shower', name: 'Baby Shower', description: 'Dohale Jevan floral swings, pastel seating, and photo corners.', suitabilityNote: 'Home & Hall Celebrations' },
      { id: 'baby-welcome', name: 'Baby Welcome', description: 'Warm threshold torans, cradle florals, and celebratory balloon accents.', suitabilityNote: 'Homecoming Setups' },
      { id: 'annaprashan', name: 'Annaprashan', description: 'Auspicious traditional backdrop and seated ritual decor for baby’s first meal.', suitabilityNote: 'Family Ritual Gatherings' },
      { id: 'naming-ceremony', name: 'Naming Ceremony', description: 'Decorated palna cradle, marigold-rose accents, and welcome rangoli.', suitabilityNote: 'Barsa & Cradle Rituals' },
      { id: 'engagement', name: 'Engagement', description: 'Romantic floral ring-exchange backdrop and coordinated couple seating.', suitabilityNote: 'Ring Ceremony Venues' },
      { id: 'wedding', name: 'Wedding', description: 'Complete ceremony, mandap, varmala, and reception design coordination.', suitabilityNote: 'Amravati & Yavatmal Venues' },
      { id: 'munja-wartabandh', name: 'Munja / Wartabandh Ceremony', description: 'Authentic Vedic thread-ceremony mandap, mango-leaf torans, and rangoli.', suitabilityNote: 'Vedic Thread Ceremonies' },
      { id: 'vastu-shanti', name: 'Vastu Shanti', description: 'Auspicious new-home floral door hangings, kalash plinths, and threshold art.', suitabilityNote: 'New Home Ceremonies' },
      { id: 'birthday-celebrations', name: 'Birthday Celebrations', description: 'Milestone themes, floral-balloon backdrops, and welcoming entry zones.', suitabilityNote: 'All Age Milestones' },
    ],
  },
];

export interface GalleryItem {
  id: string;
  title: string;
  categoryId: ServiceId;
  categoryLabel: string;
  subcategoryName: string;
  location: 'Amravati' | 'Yavatmal';
  caption: string;
  imageSrc?: string;
  artworkVariant?: 'rangoli' | 'special-occasions';
  imgFocalClass?: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-mandap-pastel',
    title: 'Pastel Rose & Jasmine Mandap',
    categoryId: 'flower-decoration',
    categoryLabel: 'Flower Decoration',
    subcategoryName: 'Mandap Decoration',
    location: 'Amravati',
    caption: 'Four-pillar wedding mandap styled with blush roses, lavender hydrangeas, mogra strands, and brass floor lanterns.',
    imageSrc: '/src/assets/images/hero_floral_mandap_1796799438053.jpg',
  },
  {
    id: 'gal-balloon-baby',
    title: 'Blush & Peach Welcome Arch',
    categoryId: 'balloon-decoration',
    categoryLabel: 'Balloon Decoration',
    subcategoryName: 'Baby Welcome Decoration',
    location: 'Yavatmal',
    caption: 'Organic pastel balloon garland woven with eucalyptus and baby’s breath for an intimate home celebration.',
    imageSrc: '/src/assets/images/service_balloon_decor_1796799437009.jpg',
  },
  {
    id: 'gal-balloon-birthday',
    title: 'Pastel Birthday & Naming Corner',
    categoryId: 'balloon-decoration',
    categoryLabel: 'Balloon Decoration',
    subcategoryName: 'Birthday Decoration',
    location: 'Amravati',
    caption: 'Curated blush, cream, and lavender balloon frame paired with floral cake table accents.',
    imageSrc: '/src/assets/images/service_balloon_decor_1796799437009.jpg',
    imgFocalClass: 'scale-125 object-[68%_32%]',
  },
  {
    id: 'gal-flower-entrance',
    title: 'Ivory Drape & Peony Stage',
    categoryId: 'flower-decoration',
    categoryLabel: 'Flower Decoration',
    subcategoryName: 'Flower Stage Decoration',
    location: 'Amravati',
    caption: 'Grand reception entrance and stage frame layered with ivory silk drapes and fresh garden florals.',
    imageSrc: '/src/assets/images/service_flower_stage_1796799437753.jpg',
  },
  {
    id: 'gal-flower-welcome-gate',
    title: 'Garden Rose Reception Entrance',
    categoryId: 'flower-decoration',
    categoryLabel: 'Flower Decoration',
    subcategoryName: 'Entrance Decoration',
    location: 'Yavatmal',
    caption: 'Symmetrical floral pillars framing an ivory-draped foyer for evening wedding receptions.',
    imageSrc: '/src/assets/images/service_flower_stage_1796799437753.jpg',
    imgFocalClass: 'scale-125 object-[22%_45%]',
  },
  {
    id: 'gal-rangoli-sanskar',
    title: 'Sanskar Bharti Threshold Mandala',
    categoryId: 'rangoli',
    categoryLabel: 'Rangoli',
    subcategoryName: 'Sanskar Bharti Rangoli',
    location: 'Yavatmal',
    caption: 'Symmetrical courtyard Sanskar Bharti rangoli framed by rose petals and brass oil lamps.',
    artworkVariant: 'rangoli',
  },
  {
    id: 'gal-rangoli-wedding',
    title: 'Mandap Welcome Petal Rangoli',
    categoryId: 'rangoli',
    categoryLabel: 'Rangoli',
    subcategoryName: 'Wedding Rangoli',
    location: 'Amravati',
    caption: 'Layered lotus and peacock geometric rangoli welcoming guests beside the ceremonial wedding mandap.',
    artworkVariant: 'rangoli',
  },
  {
    id: 'gal-mehndi-bridal',
    title: 'Intricate Bridal Henna Artistry',
    categoryId: 'mehndi',
    categoryLabel: 'Mehndi',
    subcategoryName: 'Bridal Mehndi',
    location: 'Amravati',
    caption: 'Detailed traditional bridal mehndi patterns paired with handmade pastel floral chooda accents.',
    imageSrc: '/src/assets/images/service_mehndi_art_1796799438341.jpg',
  },
  {
    id: 'gal-mehndi-engagement',
    title: 'Floral Paisley Engagement Mehndi',
    categoryId: 'mehndi',
    categoryLabel: 'Mehndi',
    subcategoryName: 'Engagement Mehndi',
    location: 'Yavatmal',
    caption: 'Fine botanical wrist and palm trails designed for ring ceremonies and sangeet gatherings.',
    imageSrc: '/src/assets/images/service_mehndi_art_1796799438341.jpg',
    imgFocalClass: 'scale-125 object-[65%_60%]',
  },
  {
    id: 'gal-bridal-peach',
    title: 'Luminous Pastel Bridal Styling',
    categoryId: 'bridal-makeup',
    categoryLabel: 'Bridal Makeup',
    subcategoryName: 'Bridal Makeup',
    location: 'Yavatmal',
    caption: 'Soft-focus bridal complexion, kundan jewellery setting, and fresh jasmine hair gajra.',
    imageSrc: '/src/assets/images/service_bridal_makeup_1796799440129.jpg',
  },
  {
    id: 'gal-bridal-traditional',
    title: 'Maharashtrian Traditional Bridal Look',
    categoryId: 'bridal-makeup',
    categoryLabel: 'Bridal Makeup',
    subcategoryName: 'Traditional Makeup',
    location: 'Amravati',
    caption: 'Classic radiant skin finish, traditional draping, and fragrant mogra gajra hairstyling.',
    imageSrc: '/src/assets/images/service_bridal_makeup_1796799440129.jpg',
    imgFocalClass: 'scale-125 object-[72%_25%]',
  },
  {
    id: 'gal-special-ceremony',
    title: 'Sacred Samskara & Family Rituals',
    categoryId: 'special-occasions',
    categoryLabel: 'Special Occasions',
    subcategoryName: 'Munja / Wartabandh Ceremony',
    location: 'Amravati',
    caption: 'Curated mango-leaf torans, marigold-rose garlands, and ceremonial seating for traditional Vidarbha rituals.',
    artworkVariant: 'special-occasions',
  },
  {
    id: 'gal-special-vastu',
    title: 'Vastu Shanti & Home Blessing Toran',
    categoryId: 'special-occasions',
    categoryLabel: 'Special Occasions',
    subcategoryName: 'Vastu Shanti',
    location: 'Yavatmal',
    caption: 'Fresh mango-leaf doorway torans, kalash decor, and auspicious courtyard styling for new homes.',
    artworkVariant: 'special-occasions',
  },
];

export const EVENT_TYPES = [
  'Wedding & Reception',
  'Engagement Ceremony',
  'Birthday Celebration',
  'Baby Shower / Welcome',
  'Naming Ceremony (Barsa)',
  'Munja / Wartabandh',
  'Vastu Shanti',
  'Festival / Pooja',
  'Anniversary / Surprise',
  'Other Special Occasion',
];

export interface WhyChoosePoint {
  number: string;
  title: string;
  detail: string;
}

export const WHY_CHOOSE_POINTS: WhyChoosePoint[] = [
  {
    number: '01',
    title: 'Traditional Roots, Modern Pastel Aesthetic',
    detail:
      'From sacred Sanskar Bharti rangoli and Vedic mandaps to contemporary pastel balloon arches, every setup balances Indian heritage with refined visual restraint.',
  },
  {
    number: '02',
    title: 'Dedicated Amravati & Yavatmal Team',
    detail:
      'Our local planners, florists, rangoli artisans, mehndi designers, and makeup artists travel smoothly across Amravati and Yavatmal venues.',
  },
  {
    number: '03',
    title: 'Tailored Quotations, Never Fixed Templates',
    detail:
      'Every home, hall, and guest count is unique. We listen to your requirements first and prepare a transparent, customised quotation with zero rigid packages.',
  },
  {
    number: '04',
    title: 'Single-Point Occasion Coordination',
    detail:
      'Combine venue decor, threshold rangoli, bridal mehndi, and bridal makeup under one reliable team so your family stays present in every moment.',
  },
];
