import type {
  BuiltInSectionId,
  FaqItem,
  FontPairing,
  NewsArticle,
  Partner,
  Project,
  ReportDocument,
  SiteAbout,
  SiteDesign,
  SiteSeo,
  SiteSettings,
  StatItem,
  ThemePresetId,
} from '../types';

export const CURATED_IMAGES = {
  healthPortrait: '/src/assets/images/hero_health_portrait_1796024017551.jpg',
  educationPortrait: '/src/assets/images/hero_education_portrait_1796024017259.jpg',
  environmentTree: '/src/assets/images/project_environment_tree_1796024018071.jpg',
  ruralEducation: '/src/assets/images/project_rural_education_1796024019700.jpg',
  mobileHealth: '/src/assets/images/project_mobile_health_1796024020193.jpg',
} as const;

export const BUILT_IN_SECTION_IDS: BuiltInSectionId[] = [
  'hero',
  'stats',
  'projects',
  'partners',
  'news',
  'reports',
  'about',
  'faq',
  'engage',
];

export const BUILT_IN_SECTIONS_META: Record<
  BuiltInSectionId,
  { nameMn: string; nameEn: string; descMn: string; descEn: string }
> = {
  hero: {
    nameMn: 'Нүүр хэсэг (Hero)',
    nameEn: 'Hero Banner',
    descMn: 'Гол гарчиг, товч болон Бенто үзүүлэн',
    descEn: 'Primary headline, CTAs, and Bento showcase',
  },
  stats: {
    nameMn: 'Нөлөөллийн статистик',
    nameEn: 'Impact Statistics',
    descMn: 'Тоон үзүүлэлт болон үр дүнгийн карт',
    descEn: 'Quantified social impact metrics grid',
  },
  projects: {
    nameMn: 'Төсөл ба хөтөлбөрүүд',
    nameEn: 'Projects & Programs',
    descMn: 'Хайлт, шүүлтүүртэй төслийн жагсаалт',
    descEn: 'Filterable initiative cards and detail views',
  },
  partners: {
    nameMn: 'Хамтрагч байгууллагууд',
    nameEn: 'Partner Organizations',
    descMn: 'Түнш байгууллагуудын танилцуулга',
    descEn: 'Partner directory with category filters',
  },
  news: {
    nameMn: 'Мэдээ ба нийтлэл',
    nameEn: 'News & Stories',
    descMn: 'Мэдээлэл, амжилтын түүх ба арга хэмжээ',
    descEn: 'Dispatches, impact stories, and events',
  },
  reports: {
    nameMn: 'Тайлан ба судалгаа',
    nameEn: 'Reports & Research',
    descMn: 'Нээлттэй жилийн тайлан татах хэсэг',
    descEn: 'Downloadable transparency and policy library',
  },
  about: {
    nameMn: 'Бидний тухай',
    nameEn: 'About Us',
    descMn: 'Байгууллагын түүх, эрхэм зорилго, алсын хараа ба үнэт зүйлс',
    descEn: 'Organization story, mission, vision, values, and leadership overview',
  },
  faq: {
    nameMn: 'Түгээмэл асуулт, хариулт (FAQ)',
    nameEn: 'Frequently Asked Questions',
    descMn: 'Дарж дэлгэдэг асуулт, хариултын аккордеон хэсэг',
    descEn: 'Interactive accordion answering common community inquiries',
  },
  engage: {
    nameMn: 'Сайн дурын & Холбоо барих',
    nameEn: 'Volunteer & Contact',
    descMn: 'Сайн дурын бүртгэл болон холбоо барих маягт',
    descEn: 'Volunteer signup and direct contact hub',
  },
};

export const FONT_PAIRING_META: Record<
  FontPairing,
  {
    nameMn: string;
    nameEn: string;
    displayFont: string;
    bodyFont: string;
    sampleLabel: string;
  }
> = {
  modern: {
    nameMn: 'Орчин үеийн (Manrope + Golos)',
    nameEn: 'Modern Civic (Manrope + Golos)',
    displayFont: '"Manrope", system-ui, -apple-system, sans-serif',
    bodyFont: '"Golos Text", system-ui, -apple-system, sans-serif',
    sampleLabel: 'Manrope / Golos Text',
  },
  editorial: {
    nameMn: 'Сэтгүүлийн сонгодог (Playfair + Golos)',
    nameEn: 'Editorial Serif (Playfair + Golos)',
    displayFont: '"Playfair Display", Georgia, serif',
    bodyFont: '"Golos Text", system-ui, -apple-system, sans-serif',
    sampleLabel: 'Playfair Display / Golos Text',
  },
  geometric: {
    nameMn: 'Тод геометрийн (Montserrat + Golos)',
    nameEn: 'Bold Geometric (Montserrat + Golos)',
    displayFont: '"Montserrat", system-ui, -apple-system, sans-serif',
    bodyFont: '"Golos Text", system-ui, -apple-system, sans-serif',
    sampleLabel: 'Montserrat / Golos Text',
  },
  institutional: {
    nameMn: 'Албан ёсны (PT Serif + PT Sans)',
    nameEn: 'Institutional (PT Serif + PT Sans)',
    displayFont: '"PT Serif", Georgia, serif',
    bodyFont: '"PT Sans", system-ui, -apple-system, sans-serif',
    sampleLabel: 'PT Serif / PT Sans',
  },
  serif_grace: {
    nameMn: 'Соёл, өвийн уянгалаг (Cormorant + Lora)',
    nameEn: 'Literary & Heritage (Cormorant + Lora)',
    displayFont: '"Cormorant Garamond", Georgia, serif',
    bodyFont: '"Lora", Georgia, serif',
    sampleLabel: 'Cormorant Garamond / Lora',
  },
  campaign_bold: {
    nameMn: 'Аяны хүчирхэг гарчиг (Oswald + Fira)',
    nameEn: 'Advocacy Impact (Oswald + Fira Sans)',
    displayFont: '"Oswald", "Montserrat", sans-serif',
    bodyFont: '"Fira Sans", system-ui, -apple-system, sans-serif',
    sampleLabel: 'Oswald / Fira Sans',
  },
  humanist: {
    nameMn: 'Найрсаг, цэвэрхэн (Rubik + IBM Plex)',
    nameEn: 'Civic Humanist (Rubik + IBM Plex Sans)',
    displayFont: '"Rubik", system-ui, -apple-system, sans-serif',
    bodyFont: '"IBM Plex Sans", system-ui, -apple-system, sans-serif',
    sampleLabel: 'Rubik / IBM Plex Sans',
  },
  slab_research: {
    nameMn: 'Судалгаа, бодлогын (Bitter + PT Sans)',
    nameEn: 'Policy & Research (Bitter + PT Sans)',
    displayFont: '"Bitter", Georgia, serif',
    bodyFont: '"PT Sans", system-ui, -apple-system, sans-serif',
    sampleLabel: 'Bitter / PT Sans',
  },
};

export interface DesignThemePreset {
  id: Exclude<ThemePresetId, 'custom'>;
  nameMn: string;
  nameEn: string;
  descMn: string;
  descEn: string;
  accentPrimary: string;
  accentSecondary: string;
  bgCanvas: string;
  bgSubtle: string;
  surfaceDark: string;
  inkPrimary: string;
  fontPairing: FontPairing;
  borderRadius: SiteDesign['borderRadius'];
  heroLayout: SiteDesign['heroLayout'];
}

export const DESIGN_THEME_PRESETS: DesignThemePreset[] = [
  {
    id: 'classic',
    nameMn: 'Бенто Сонгодог',
    nameEn: 'Bento Signature',
    descMn: 'Цэвэр цагаан, лайм ба лаванда өнгөтэй үндсэн загвар',
    descEn: 'Crisp white canvas with signature lime & lavender Bento cards',
    accentPrimary: '#C7EC3C',
    accentSecondary: '#8E8CE6',
    bgCanvas: '#FFFFFF',
    bgSubtle: '#F7F8FA',
    surfaceDark: '#3B3B40',
    inkPrimary: '#1F2024',
    fontPairing: 'modern',
    borderRadius: 'rounded',
    heroLayout: 'bento',
  },
  {
    id: 'editorial',
    nameMn: 'Сэтгүүлийн хэв маяг',
    nameEn: 'Warm Editorial',
    descMn: 'Дулаан цаасан дэвсгэр, сериф гарчиг, хос баганат нүүр',
    descEn: 'Warm stone canvas, Playfair serif display, and split hero',
    accentPrimary: '#F59E0B',
    accentSecondary: '#4338CA',
    bgCanvas: '#FAF9F6',
    bgSubtle: '#F2EFE9',
    surfaceDark: '#262422',
    inkPrimary: '#1C1917',
    fontPairing: 'editorial',
    borderRadius: 'balanced',
    heroLayout: 'split',
  },
  {
    id: 'forest',
    nameMn: 'Ногоон хөгжил',
    nameEn: 'Civic Forest',
    descMn: 'Байгаль орчин, тогтвортой хөгжлийн цэнгэг ногоон палитр',
    descEn: 'Fresh botanical canvas with deep forest cards and teal accents',
    accentPrimary: '#34D399',
    accentSecondary: '#0F766E',
    bgCanvas: '#FFFFFF',
    bgSubtle: '#F2F7F5',
    surfaceDark: '#162925',
    inkPrimary: '#12211E',
    fontPairing: 'geometric',
    borderRadius: 'rounded',
    heroLayout: 'bento',
  },
  {
    id: 'slate',
    nameMn: 'Төвшин минимал',
    nameEn: 'Institutional Slate',
    descMn: 'Хурц өнцөгтэй, албан ёсны судалгааны байгууллагад тохирсон',
    descEn: 'Architectural crisp corners, high-contrast slate, minimal hero',
    accentPrimary: '#FB7185',
    accentSecondary: '#334155',
    bgCanvas: '#FFFFFF',
    bgSubtle: '#F1F5F9',
    surfaceDark: '#0F172A',
    inkPrimary: '#0F172A',
    fontPairing: 'institutional',
    borderRadius: 'sharp',
    heroLayout: 'minimal',
  },
  {
    id: 'ocean',
    nameMn: 'Цэнгэг далай & Өгөгдөл',
    nameEn: 'Oceanic CivicTech',
    descMn: 'Цэвэр тунгалаг цэнхэр өнгө ба хөтөлбөрийн шуурхай самбар',
    descEn: 'Sky & cobalt civic palette with structured directory quick-jump hub',
    accentPrimary: '#38BDF8',
    accentSecondary: '#0369A1',
    bgCanvas: '#F8FAFC',
    bgSubtle: '#EFF6FF',
    surfaceDark: '#0C2338',
    inkPrimary: '#0F172A',
    fontPairing: 'humanist',
    borderRadius: 'balanced',
    heroLayout: 'compact_directory',
  },
  {
    id: 'terracotta',
    nameMn: 'Тал нутгийн дулаан',
    nameEn: 'Steppe Terracotta',
    descMn: 'Хөдөө орон нутаг, хамтын ажиллагааны дулаан шороон өнгө',
    descEn: 'Warm parchment canvas with terracotta, teal, and slab research type',
    accentPrimary: '#FB923C',
    accentSecondary: '#0D9488',
    bgCanvas: '#FFFDF9',
    bgSubtle: '#FAF3EA',
    surfaceDark: '#2B1F1A',
    inkPrimary: '#231915',
    fontPairing: 'slab_research',
    borderRadius: 'balanced',
    heroLayout: 'split',
  },
  {
    id: 'plum',
    nameMn: 'Өв соёл ба Сэтгүүл',
    nameEn: 'Heritage & Culture',
    descMn: 'Өргөн бараан витрин, тансаг нил ягаан ба сонгодог уран бичлэг',
    descEn: 'Gallery editorial banner with Cormorant serif and plum-gold tones',
    accentPrimary: '#FBBF24',
    accentSecondary: '#7C3AED',
    bgCanvas: '#FCF9FC',
    bgSubtle: '#F5EFF7',
    surfaceDark: '#271932',
    inkPrimary: '#1F1627',
    fontPairing: 'serif_grace',
    borderRadius: 'balanced',
    heroLayout: 'editorial_banner',
  },
  {
    id: 'nordic',
    nameMn: 'Холбооны лавлах',
    nameEn: 'Nordic Federation',
    descMn: 'Шууд хөтөлбөр рүү хөтлөх сүлжээний хурц цэмцгэр загвар',
    descEn: 'High-clarity Nordic teal grid with sector directory cards',
    accentPrimary: '#2DD4BF',
    accentSecondary: '#0F766E',
    bgCanvas: '#FFFFFF',
    bgSubtle: '#F0F6F6',
    surfaceDark: '#0F2629',
    inkPrimary: '#112224',
    fontPairing: 'slab_research',
    borderRadius: 'sharp',
    heroLayout: 'compact_directory',
  },
  {
    id: 'charcoal_amber',
    nameMn: 'Шуурхай аян ба Нөлөөлөл',
    nameEn: 'Urgent Action & Relief',
    descMn: 'Анхаарал татах шар-улаан акцент ба том тоон аяны нүүр',
    descEn: 'High-contrast charcoal canvas with spotlight campaign metrics',
    accentPrimary: '#FACC15',
    accentSecondary: '#DC2626',
    bgCanvas: '#FFFFFF',
    bgSubtle: '#F7F6F3',
    surfaceDark: '#18181B',
    inkPrimary: '#18181B',
    fontPairing: 'campaign_bold',
    borderRadius: 'sharp',
    heroLayout: 'campaign_focus',
  },
  {
    id: 'sage',
    nameMn: 'Эко хот ба Цэвэр агаар',
    nameEn: 'Botanical Editorial',
    descMn: 'Зөөлөн ногоон дэвсгэр, нийтлэл маягийн өргөн нүүр зураг',
    descEn: 'Soft sage neutral surface paired with full-width editorial banner',
    accentPrimary: '#A3E635',
    accentSecondary: '#15803D',
    bgCanvas: '#FAFBF8',
    bgSubtle: '#EFF4EC',
    surfaceDark: '#1C2A21',
    inkPrimary: '#18241C',
    fontPairing: 'humanist',
    borderRadius: 'rounded',
    heroLayout: 'editorial_banner',
  },
];

export const DEFAULT_SITE_DESIGN: SiteDesign = {
  themePreset: 'classic',
  bgCanvas: '#FFFFFF',
  bgSubtle: '#F7F8FA',
  surfaceDark: '#3B3B40',
  inkPrimary: '#1F2024',
  fontPairing: 'modern',
  borderRadius: 'rounded',
  sectionSpacing: 'comfortable',
  heroLayout: 'bento',
  heroPhotoStyle: 'duotone',
  showHeroBento: true,
  showHeroCommitmentCards: true,
  headerSticky: true,
  showFooterNewsletter: true,
  sectionOrder: [...BUILT_IN_SECTION_IDS],
  hiddenSections: [],
};

export const ACCENT_PRESETS = [
  {
    nameMn: 'Лайм ба Лаванда (Үндсэн)',
    nameEn: 'Lime & Lavender (Signature)',
    accentPrimary: '#C7EC3C',
    accentSecondary: '#8E8CE6',
  },
  {
    nameMn: 'Маргад ба Хөх ягаан',
    nameEn: 'Emerald & Periwinkle',
    accentPrimary: '#5EEAD4',
    accentSecondary: '#6366F1',
  },
  {
    nameMn: 'Нарлаг шар ба Кобальт',
    nameEn: 'Solar Amber & Cobalt',
    accentPrimary: '#FCD34D',
    accentSecondary: '#4F46E5',
  },
  {
    nameMn: 'Шүрэн улбар ба Ногоон',
    nameEn: 'Coral & Forest Teal',
    accentPrimary: '#FB923C',
    accentSecondary: '#0D9488',
  },
  {
    nameMn: 'Тэнгэрийн цэнхэр ба Гүн хөх',
    nameEn: 'Sky Cyan & Deep Navy',
    accentPrimary: '#38BDF8',
    accentSecondary: '#0369A1',
  },
  {
    nameMn: 'Нил ягаан ба Алтлаг шар',
    nameEn: 'Royal Plum & Warm Gold',
    accentPrimary: '#FBBF24',
    accentSecondary: '#7C3AED',
  },
  {
    nameMn: 'Аяны тод шар ба Час улаан',
    nameEn: 'Signal Yellow & Crimson',
    accentPrimary: '#FACC15',
    accentSecondary: '#DC2626',
  },
  {
    nameMn: 'Ойн маргад ба Хаш ногоон',
    nameEn: 'Forest Mint & Deep Spruce',
    accentPrimary: '#34D399',
    accentSecondary: '#0F766E',
  },
] as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  orgNameMn: 'Иргэний Импульс',
  orgNameEn: 'CivicPulse',
  taglineMn: 'Боловсрол, эрүүл мэнд, ногоон ирээдүйн төлөөх иргэний оролцооны платформ',
  taglineEn: 'A civil society platform advancing education, community health, and ecological resilience',
  heroPrefixMn: 'Таны багахан',
  heroPrefixEn: 'Your Small',
  heroAccentPrimaryMn: 'Оролцоо',
  heroAccentPrimaryEn: 'Action',
  heroMiddleMn: 'гэрэлтэй',
  heroMiddleEn: 'Can Build a',
  heroAccentSecondaryMn: 'Ирээдүйг бүтээнэ',
  heroAccentSecondaryEn: 'Future',
  heroSubtitleMn:
    'Боловсролын тэгш хүртээмж, орон нутгийн эрүүл мэнд, байгаль орчны хамгааллын төлөө олон нийт, хамтрагч байгууллагуудыг нэгтгэсэн ил тод иргэний нийгмийн санаачилга.',
  heroSubtitleEn:
    'An open civil society initiative uniting citizens, volunteers, and partners for equitable education, community healthcare, and sustainable ecosystems.',
  accentPrimary: '#C7EC3C',
  accentSecondary: '#8E8CE6',
  contactEmail: 'info@civicpulse.mn',
  contactPhone: '+976 7711-2480',
  addressMn: 'Улаанбаатар хот, Сүхбаатар дүүрэг, 8-р хороо, Оюутны гудамж 14',
  addressEn: '14 Oyutnii Street, 8th Khoroo, Sukhbaatar District, Ulaanbaatar, Mongolia',
  logoUrl: '',
  socialFacebook: 'https://facebook.com',
  socialInstagram: 'https://instagram.com',
  socialX: '',
  socialLinkedin: 'https://linkedin.com',
  socialYoutube: '',
  socialWebsite: '',
  gaMeasurementId: '',
  firestoreAnalyticsEnabled: true,
};

export const DEFAULT_SITE_SEO: SiteSeo = {
  siteTitleMn: 'Иргэний Импульс — Иргэний Нийгмийн Платформ',
  siteTitleEn: 'CivicPulse — Civil Society Impact Platform',
  metaDescriptionMn:
    'Боловсролын тэгш хүртээмж, орон нутгийн эрүүл мэнд, байгаль орчны хамгааллын төлөө олон нийтийг нэгтгэсэн ил тод иргэний нийгмийн платформ.',
  metaDescriptionEn:
    'Explore transparent civil society programs in education, community health, and reforestation, read annual reports, and join our volunteer network.',
  ogSiteName: 'CivicPulse',
  ogImageUrl: CURATED_IMAGES.ruralEducation,
  ogImageAltMn: 'Иргэний Импульс — Боловсрол, эрүүл мэнд, байгаль орчны төслүүд',
  ogImageAltEn: 'CivicPulse — Community education, healthcare, and ecological programs',
  twitterCard: 'summary_large_image',
  twitterHandle: '',
  keywords: 'иргэний нийгэм, сайн дурын ажил, боловсрол, байгаль орчин, civil society, NGO, Mongolia, volunteer',
  canonicalUrl: '',
  googleSiteVerification: '',
};

export const DEFAULT_SITE_ABOUT: SiteAbout = {
  titleMn: 'Бидний тухай',
  titleEn: 'About Our Organization',
  subtitleMn:
    'Иргэдийн оролцоо, нээлттэй судалгаа, урт хугацааны түншлэлд суурилсан иргэний нийгмийн санаачилга.',
  subtitleEn:
    'An independent civil society initiative built on active citizen participation, open research, and enduring community partnerships.',
  storyMn:
    'Бид 2019 онд орон нутгийн боловсрол, эрүүл мэнд, байгаль орчны тулгамдсан асуудлыг иргэдийн дуу хоолой, бодит өгөгдөлд тулгуурлан шийдвэрлэх зорилгоор байгуулагдсан. Өнөөдөр 14 аймаг, нийслэлийн хороодод сайн дурын ажилтнууд, судлаачид, орон нутгийн удирдлагуудтай хамтран тогтвортой өөрчлөлтийг бүтээж байна.',
  storyEn:
    'Founded in 2019, our organization connects local residents, volunteer specialists, and community institutions to solve pressing challenges in education, preventive health, and ecosystem stewardship. Across 14 provinces and urban districts, we pair transparent evidence with grassroots action.',
  missionMn:
    'Орон нутгийн иргэд болон сайн дурынхныг чадавхжуулж, боловсрол, эрүүл мэнд, байгаль орчны хүртээмжтэй шийдлүүдийг хамтдаа хэрэгжүүлэх.',
  missionEn:
    'Empower local communities and volunteer networks to co-design equitable, measurable programs in education, public health, and climate resilience.',
  visionMn:
    'Иргэн бүр өөрийн орон нутгийн шийдвэр гаргалтад тэгш оролцдог, ил тод, хариуцлагатай, ээлтэй нийгмийг цогцлоох.',
  visionEn:
    'A transparent, resilient civic society where every resident helps shape decisions that uplift their neighborhood and environment.',
  valuesMn:
    'Нээлттэй ил тод байдал, Хүртээмж ба тэгш боломж, Нотолгоонд суурилсан шийдэл, Хамтын хариуцлага',
  valuesEn:
    'Radical Transparency, Equitable Access, Evidence-Driven Action, Shared Stewardship',
  foundedYear: 2019,
  teamSizeLabelMn: '18 үндсэн ажилтан · 420+ идэвхтэй сайн дурынхан',
  teamSizeLabelEn: '18 core staff · 420+ active volunteers',
  imageUrl: CURATED_IMAGES.ruralEducation,
};

export const DEFAULT_STATS: StatItem[] = [
  {
    id: 'stat-1',
    value: '68%',
    labelMn: 'Хөдөө орон нутгийн сурагчдын хамрагдалт',
    labelEn: 'Rural Student Program Reach',
    descriptionMn:
      '14 аймгийн алслагдсан сумын 3,400 гаруй сурагчид дижитал номын сан болон сургалтын хэрэглэгдэхүүнээр хангагдав.',
    descriptionEn:
      'Over 3,400 students across 14 rural provinces gained access to digital libraries and STEM learning toolkits.',
    periodMn: '2024–2026 оны үр дүн',
    periodEn: '2024–2026 Impact',
    variant: 'dark',
    featuredInHero: true,
    order: 1,
    published: true,
  },
  {
    id: 'stat-2',
    value: '94%',
    labelMn: 'Төслийн хэрэгжилт ба ил тод байдал',
    labelEn: 'Verified Program Implementation Rate',
    descriptionMn:
      'Хэрэгжүүлсэн төсөл хөтөлбөрүүдийн 94 хувь нь төлөвлөсөн хугацаандаа бүрэн хэрэгжиж, улирал бүр нээлттэй тайлагнаддаг.',
    descriptionEn:
      '94% of launched community initiatives meet all milestone targets on schedule with quarterly public progress reports.',
    periodMn: '2026 оны үнэлгээгээр',
    periodEn: '2026 Verified Review',
    variant: 'dark',
    featuredInHero: true,
    order: 2,
    published: true,
  },
  {
    id: 'stat-3',
    value: '5,200+',
    labelMn: 'Идэвхтэй сайн дурын ажилтан ба дэмжигч',
    labelEn: 'Active Volunteers & Supporters',
    descriptionMn:
      'Оюутан залуус, мэргэжилтнүүд болон орон нутгийн иргэд жилд дунджаар 28,000 цагийн сайн дурын ажил гүйцэтгэж байна.',
    descriptionEn:
      'Students, specialists, and local citizens contribute 28,000+ volunteer hours annually across community drives.',
    periodMn: 'Улсын хэмжээнд',
    periodEn: 'Nationwide Network',
    variant: 'lime',
    featuredInHero: false,
    order: 3,
    published: true,
  },
  {
    id: 'stat-4',
    value: '42,500',
    labelMn: 'Ногоон бүсэд тарьж ургуулсан мод',
    labelEn: 'Native Saplings Planted & Monitored',
    descriptionMn:
      'Цөлжилтийн эсрэг олон нийтийн ойн зурваст 82 хувийн ургалттай шинэс, хайлаас болон жимсний мод тарьж арчилж байна.',
    descriptionEn:
      'Community shelterbelts combating desertification with an 82% three-year survival rate across steppe corridors.',
    periodMn: '2023–2026 он',
    periodEn: '2023–2026 Cycle',
    variant: 'lavender',
    featuredInHero: false,
    order: 4,
    published: true,
  },
];

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'proj-edu-hub',
    titleMn: 'Нээлттэй Номын Сан ба Дижитал Сургалтын Төв',
    titleEn: 'Open Community Library & Digital Learning Hub',
    summaryMn:
      'Гэр хороолол болон алслагдсан сумын хүүхэд залууст зориулсан үнэ төлбөргүй номын сан, кодчилол ба англи хэлний өдөр тутмын сургалт.',
    summaryEn:
      'Free neighborhood libraries, coding workshops, and mentorship programs bridging the digital gap for rural and peri-urban youth.',
    descriptionMn:
      'Энэхүү хөтөлбөр нь боловсролын тэгш бус байдлыг бууруулах зорилгоор Улаанбаатар хотын захын дүүргүүд болон 6 аймгийн сумдад орчин үеийн номын сан, компьютер, өндөр хурдны интернет бүхий сургалтын орон зай байгуулж байна.\n\nСурагчид хичээлээс гадуур ментор багш нарын удирдлага дор математик, мэдээллийн технологи, шүүмжлэлт сэтгэлгээний клубуудад үнэ төлбөргүй хамрагддаг.',
    descriptionEn:
      'This program establishes modern neighborhood study hubs equipped with books, laptops, and mentorship across peri-urban Ulaanbaatar and six rural provinces.\n\nStudents attend free after-school clubs in computer literacy, critical reading, and STEM guided by trained volunteer mentors.',
    category: 'education',
    status: 'active',
    locationMn: 'Улаанбаатар ба 6 аймаг',
    locationEn: 'Ulaanbaatar & 6 Provinces',
    targetAmount: 180000000,
    raisedAmount: 142500000,
    beneficiaries: 2450,
    imageUrl: CURATED_IMAGES.ruralEducation,
    featured: true,
    published: true,
  },
  {
    id: 'proj-mobile-health',
    titleMn: 'Явуулын Эх, Хүүхдийн Эрүүл Мэндийн Үзлэг',
    titleEn: 'Mobile Maternal & Child Health Outreach',
    summaryMn:
      'Алслагдсан баг, хорооны гэр бүлүүдэд урьдчилан сэргийлэх үзлэг, хараа ба шүдний оношилгоо, шим тэжээлийн зөвлөгөө хүргэх аян.',
    summaryEn:
      'Preventive health screenings, vision and dental checkups, and family nutrition guidance delivered directly to underserved districts.',
    descriptionMn:
      'Эмнэлгийн тусламж үйлчилгээ хол байдаг малчин өрх болон хотын захын гэр бүлүүдэд нарийн мэргэжлийн эмч нарын баг сар бүр хуваарийн дагуу хүрч ажилладаг.\n\nХөтөлбөрийн хүрээнд 1,800 гаруй хүүхдэд үнэ төлбөргүй нүдний шил, амин дэмийн багц олгож, эцэг эхчүүдэд урьдчилан сэргийлэх эрүүл мэндийн сургалт явуулсан.',
    descriptionEn:
      'Monthly mobile medical teams visit remote herding communities and peri-urban neighborhoods to deliver pediatric checkups, vision tests, and preventive screenings.\n\nTo date, the initiative has provided over 1,800 children with prescription eyeglasses and family health workshops.',
    category: 'health',
    status: 'active',
    locationMn: 'Архангай, Өвөрхангай, СХД',
    locationEn: 'Arkhangai, Uvurkhangai & Songinokhairkhan',
    targetAmount: 120000000,
    raisedAmount: 98400000,
    beneficiaries: 1840,
    imageUrl: CURATED_IMAGES.mobileHealth,
    featured: true,
    published: true,
  },
  {
    id: 'proj-green-steppe',
    titleMn: 'Ногоон Хэрэм — Олон Нийтийн Ойжуулалт',
    titleEn: 'Green Steppe — Community Reforestation Belt',
    summaryMn:
      'Говийн болон тал хээрийн бүсэд салхины хамгаалалтын зурвас байгуулах, дуслын усалгаатай суулгац үржүүлэх экологийн төсөл.',
    summaryEn:
      'Building community-stewarded windbreak tree belts with solar drip irrigation to restore degraded steppe soils.',
    descriptionMn:
      'Орон нутгийн иргэд, сургуулийн эко клубууд болон ойн мэргэжилтнүүд хамтран жил бүр 12,000 гаруй суулгац тарьж, 3 жилийн турш арчилгаа, усалгааны бүрэн хяналт тавьдаг.\n\nНарны эрчим хүчээр ажилладаг дуслын усалгааны систем нэвтрүүлснээр суулгацын амьдрах чадвар 82 хувьд хүрсэн.',
    descriptionEn:
      'Local residents, school eco-clubs, and forestry engineers plant over 12,000 native saplings annually with a three-year care commitment.\n\nSolar-powered drip irrigation systems have lifted sapling survival rates to 82% across arid test sites.',
    category: 'environment',
    status: 'active',
    locationMn: 'Төв, Дундговь, Сэлэнгэ',
    locationEn: 'Tuv, Dundgovi & Selenge',
    targetAmount: 150000000,
    raisedAmount: 131000000,
    beneficiaries: 4100,
    imageUrl: CURATED_IMAGES.environmentTree,
    featured: true,
    published: true,
  },
  {
    id: 'proj-civic-budget',
    titleMn: 'Иргэдийн Оролцоотой Орон Нутгийн Төсөв',
    titleEn: 'Participatory Civic Budget Lab',
    summaryMn:
      'Хороо, сумын иргэд өөрийн орчны тулгамдсан асуудлыг нээлттэй хэлэлцэж, орон нутгийн хөгжлийн сангийн зарцуулалтад хяналт тавих хөтөлбөр.',
    summaryEn:
      'Equipping local residents with open budget monitoring tools and neighborhood town halls to shape public investment priorities.',
    descriptionMn:
      '2025 онд амжилттай хэрэгжсэн энэхүү төслөөр 22 хорооны иргэд нийтийн эзэмшлийн гэрэлтүүлэг, явган хүний зам, тоглоомын талбайн 38 төслийг хамтран санаачилж батлуулсан.',
    descriptionEn:
      'Completed across 22 districts in 2025, enabling neighborhood coalitions to co-design and monitor 38 public lighting, sidewalk, and playground upgrades.',
    category: 'community',
    status: 'completed',
    locationMn: 'Дархан, Эрдэнэт, Улаанбаатар',
    locationEn: 'Darkhan, Erdenet & Ulaanbaatar',
    targetAmount: 95000000,
    raisedAmount: 95000000,
    beneficiaries: 6800,
    imageUrl: CURATED_IMAGES.ruralEducation,
    featured: false,
    published: true,
  },
];

export const DEFAULT_PARTNERS: Partner[] = [
  {
    id: 'part-1',
    nameMn: 'Нээлттэй Боловсролын Сан',
    nameEn: 'Open Education Foundation',
    type: 'international',
    descriptionMn: 'Хөдөө орон нутгийн номын сан, сургалтын хэрэглэгдэхүүний хамтарсан санхүүжүүлэгч.',
    descriptionEn: 'Co-funding rural learning hubs, open textbooks, and youth mentor training.',
    website: 'https://example.org',
    logoMonogram: 'OEF',
    sinceYear: 2021,
    published: true,
  },
  {
    id: 'part-2',
    nameMn: 'Монголын Ногоон Эвсэл',
    nameEn: 'Mongolia Green Alliance',
    type: 'cso',
    descriptionMn: 'Ойжуулалт, усны нөөцийн судалгаа болон эко боловсролын стратегийн түнш.',
    descriptionEn: 'Strategic civil society partner for reforestation monitoring and watershed education.',
    website: 'https://example.org',
    logoMonogram: 'MGA',
    sinceYear: 2020,
    published: true,
  },
  {
    id: 'part-3',
    nameMn: 'Эрүүл Гэр Бүл Клиникийн Сүлжээ',
    nameEn: 'Healthy Family Clinical Network',
    type: 'private',
    descriptionMn: 'Явуулын эмч нарын баг, оношилгооны тоног төхөөрөмжийн дэмжигч түнш.',
    descriptionEn: 'Providing volunteer physicians and portable diagnostic kits for mobile health drives.',
    website: 'https://example.org',
    logoMonogram: 'HFC',
    sinceYear: 2023,
    published: true,
  },
  {
    id: 'part-4',
    nameMn: 'Нийслэлийн Залуучуудын Хөгжлийн Газар',
    nameEn: 'Ulaanbaatar Youth Development Agency',
    type: 'government',
    descriptionMn: 'Сайн дурын ажилтны бүртгэл, иргэний боловсролын танхимын хамтын ажиллагаа.',
    descriptionEn: 'Municipal partner supporting civic volunteer accreditation and public space access.',
    website: 'https://example.org',
    logoMonogram: 'UYD',
    sinceYear: 2022,
    published: true,
  },
  {
    id: 'part-5',
    nameMn: 'Азийн Иргэний Нийгмийн Сүлжээ',
    nameEn: 'Asia Civic Impact Network',
    type: 'international',
    descriptionMn: 'Бүс нутгийн судалгаа, бодлогын зөвлөмж болон чадавх бэхжүүлэх хөтөлбөр.',
    descriptionEn: 'Regional research fellowship and transparency standards collaborator.',
    website: 'https://example.org',
    logoMonogram: 'ACI',
    sinceYear: 2022,
    published: true,
  },
  {
    id: 'part-6',
    nameMn: 'Тогтвортой Технологийн Төв',
    nameEn: 'CivicTech Innovation Lab',
    type: 'private',
    descriptionMn: 'Нээлттэй өгөгдлийн платформ, дижитал ур чадварын сургалтын дэмжигч.',
    descriptionEn: 'Supporting open-data transparency dashboards and youth digital literacy labs.',
    website: 'https://example.org',
    logoMonogram: 'CTL',
    sinceYear: 2024,
    published: true,
  },
];

export const DEFAULT_NEWS: NewsArticle[] = [
  {
    id: 'news-1',
    titleMn: 'Намрын ойжуулалтаар 3 аймагт 8,400 шинэ суулгац тарилаа',
    titleEn: 'Autumn Planting Drive Adds 8,400 Native Saplings Across Three Provinces',
    excerptMn:
      '600 гаруй сайн дурын ажилтан, нутгийн малчид болон сургуулийн сурагчид нэгдэн салхины хамгаалалтын шинэ зурвас байгуулав.',
    excerptEn:
      'More than 600 volunteers, local herders, and students teamed up to establish new windbreak shelterbelts with drip irrigation.',
    contentMn:
      'Өнгөрсөн амралтын өдрүүдэд Төв, Дундговь болон Сэлэнгэ аймгийн 5 суманд "Ногоон Хэрэм" хөтөлбөрийн намрын тарилт амжилттай өндөрлөлөө.\n\nЭнэ удаагийн тарилтын онцлог нь усны хэмнэлттэй дуслын усалгааны шугам татаж, суулгац бүрийн ургалтыг GPS тэмдэглэгээгээр улирал бүр хянах системийг нэвтрүүлсэн явдал юм. Төсөлд оролцсон сургуулийн эко клубын сурагчид хавар хүртэлх арчилгааг хариуцан ажиллана.',
    contentEn:
      'This past weekend, our Green Steppe autumn planting concluded across five soums in Tuv, Dundgovi, and Selenge provinces.\n\nEach windbreak zone now features solar drip irrigation lines and quarterly survival monitoring logged by local eco-club students and community stewards.',
    category: 'news',
    author: 'Б. Сарангэрэл',
    readMinutes: 4,
    publishedDate: '2026-11-18',
    imageUrl: CURATED_IMAGES.environmentTree,
    published: true,
  },
  {
    id: 'news-2',
    titleMn: 'Хөдөөгийн дижитал номын сан хэрхэн сурагчдын мөрөөдлийг өөрчилсөн бэ?',
    titleEn: 'How a Rural Digital Library Transformed After-School Learning',
    excerptMn:
      'Архангай аймгийн сумын төвд нээгдсэн нээлттэй сургалтын танхимын анхны төгсөгчид өөрсдийн кодчилол ба судалгааны төслөө танилцуулав.',
    excerptEn:
      'First-cohort students at our Arkhangai community learning hub showcase their environmental sensors and local history archives.',
    contentMn:
      'Жилийн өмнө 12 ширхэг зөөврийн компьютер, 1,500 номтойгоор үүдээ нээсэн сумын нээлттэй номын сан өнөөдөр өдөрт дунджаар 90 сурагчийн цуглах дуртай газар болжээ.\n\nТөгсөгчдийн нэг болох 11-р ангийн сурагч Тэмүүлэн өөрийн сумын цэвэр усны чанарыг хэмжих энгийн мэдрэгчийн прототип бүтээж, үндэсний залуу зохион бүтээгчдийн уралдаанд шалгарсан байна.',
    contentEn:
      'Opened a year ago with twelve laptops and 1,500 books, the soum open learning hub now welcomes an average of ninety students every afternoon.\n\nEleventh-grader Temuulen built a low-cost stream water quality sensor with his mentor and earned recognition at the national youth innovation showcase.',
    category: 'story',
    author: 'Э. Төгөлдөр',
    readMinutes: 5,
    publishedDate: '2026-11-09',
    imageUrl: CURATED_IMAGES.ruralEducation,
    published: true,
  },
  {
    id: 'news-3',
    titleMn: 'Явуулын эрүүл мэндийн баг өвлийн үзлэгийн хуваариа зарлалаа',
    titleEn: 'Mobile Health Outreach Announces Winter Screening Schedule',
    excerptMn:
      'Арванхоёрдугаар сард хотын захын 4 хороо болон 2 аймгийн суманд эх, хүүхдийн үнэ төлбөргүй урьдчилан сэргийлэх үзлэг зохион байгуулна.',
    excerptEn:
      'Free preventive screenings for mothers and children will reach four peri-urban districts and two rural soums this December.',
    contentMn:
      'Өвлийн улирлын амьсгалын замын өвчлөлөөс урьдчилан сэргийлэх, бага насны хүүхдийн хараа ба шүдний үзлэг хийх зорилгоор манай сайн дурын эмч нарын баг 12-р сарын 5-наас эхлэн хуваарийн дагуу ажиллана.\n\nҮзлэгт хамрагдах гэр бүлүүд хорооны өрхийн эмнэлэг эсвэл манай вэбсайтын холбоо барих хэсгээр урьдчилан мэдээлэл авах боломжтой.',
    contentEn:
      'Starting December 5, our volunteer pediatricians and optometrists will host free winter respiratory, dental, and vision screenings.\n\nFamilies may register through their neighborhood clinic or contact our outreach desk directly via this website.',
    category: 'event',
    author: 'Д. Энхтуяа',
    readMinutes: 3,
    publishedDate: '2026-10-28',
    imageUrl: CURATED_IMAGES.mobileHealth,
    published: true,
  },
];

export const DEFAULT_REPORTS: ReportDocument[] = [
  {
    id: 'rep-2026-annual',
    titleMn: '2025–2026 оны Нөлөөлөл ба Ил Тод Байдлын Жилийн Тайлан',
    titleEn: '2025–2026 Annual Impact & Transparency Report',
    summaryMn:
      'Нийт хэрэгжүүлсэн 14 төсөл, санхүүгийн хөндлөнгийн аудитын дүгнэлт, төсвийн зарцуулалт болон 2027 оны стратегийн зорилтууд.',
    summaryEn:
      'Comprehensive review of 14 active initiatives, audited financial statements, program budget breakdown, and 2027 strategic roadmap.',
    reportType: 'annual',
    year: 2026,
    pages: 48,
    fileSize: '3.4 MB PDF',
    downloadUrl: '',
    highlightsMn:
      '• Нийт 15,190 иргэн шууд үр шим хүртсэн.\n• Төсвийн 94% нь төслийн шууд хэрэгжилтэд зарцуулагдсан.\n• 6 олон улсын болон дотоодын шинэ түншлэл байгуулагдсан.',
    highlightsEn:
      '• 15,190 direct beneficiaries reached nationwide.\n• 94% of total funds allocated directly to field programs.\n• 6 new international and municipal partnerships signed.',
    published: true,
  },
  {
    id: 'rep-2026-edu-study',
    titleMn: 'Хөдөө орон нутгийн сурагчдын дижитал хүртээмжийн судалгаа',
    titleEn: 'Rural Youth Digital Access & Learning Equity Study',
    summaryMn:
      '14 аймгийн 42 сумын ерөнхий боловсролын сургуулийн сурагч, багш нарын дунд хийсэн суурь судалгаа ба бодлогын санал.',
    summaryEn:
      'Baseline empirical study surveying students and teachers across 42 rural schools with actionable infrastructure recommendations.',
    reportType: 'research',
    year: 2026,
    pages: 64,
    fileSize: '4.1 MB PDF',
    downloadUrl: '',
    highlightsMn:
      '• 2,180 сурагч, 340 багш судалгаанд оролцсон.\n• Сургуулийн номын сангийн дижиталчлал сурлагын амжилтыг 27% өсгөсөн.\n• Орон нутгийн багш нарт зориулсан нээлттэй гарын авлага хавсаргав.',
    highlightsEn:
      '• Surveyed 2,180 students and 340 educators.\n• Digitized school hubs correlated with a 27% improvement in STEM readiness.\n• Includes open curriculum guide for rural teachers.',
    published: true,
  },
  {
    id: 'rep-2025-finance',
    titleMn: '2025 оны Санхүүгийн Хөндлөнгийн Аудитын Дүгнэлт',
    titleEn: '2025 Independent Financial Audit Statement',
    summaryMn:
      'Олон улсын нягтлан бодох бүртгэлийн стандартын дагуу хийгдсэн жилийн орлого, зарлага, төслийн санхүүжилтийн бүрэн тайлан.',
    summaryEn:
      'Full IFRS-aligned audit of annual grants, program disbursements, and administrative reserves.',
    reportType: 'financial',
    year: 2025,
    pages: 22,
    fileSize: '1.8 MB PDF',
    downloadUrl: '',
    highlightsMn:
      '• Захиргааны зардал нийт төсвийн 5.8%-иас хэтрээгүй.\n• Зөрчилгүй аудитын дүгнэлт хүлээн авсан.\n• Төсөл тус бүрийн төсвийн гүйцэтгэлийг нээлттэй хавсаргасан.',
    highlightsEn:
      '• Administrative overhead maintained at 5.8% of total budget.\n• Unqualified clean audit opinion issued.\n• Line-item project disbursements publicly disclosed.',
    published: true,
  },
  {
    id: 'rep-2025-policy',
    titleMn: 'Олон Нийтийн Оролцоотой Ойжуулалтын Бодлогын Зөвлөмж',
    titleEn: 'Policy Brief: Community-Stewarded Urban & Steppe Forestry',
    summaryMn:
      'Орон нутгийн иргэдийн бүлэгт түшиглэсэн ногоон зурвас байгуулах эрх зүйн болон санхүүгийн урамшууллын загвар.',
    summaryEn:
      'Practical governance and micro-grant models for long-term sapling stewardship by neighborhood and herder cooperatives.',
    reportType: 'policy',
    year: 2025,
    pages: 18,
    fileSize: '1.2 MB PDF',
    downloadUrl: '',
    highlightsMn:
      '• 3 жилийн арчилгааны гэрээ суулгацын амьдрах хувийг 2.3 дахин өсгөсөн.\n• Орон нутгийн төсөвт тусгах 5 тодорхой зөвлөмж.',
    highlightsEn:
      '• Three-year stewardship contracts increased sapling survival by 2.3x.\n• Five actionable proposals for municipal climate budgets.',
    published: true,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    questionMn: 'Сайн дурын ажилтнаар хэрхэн нэгдэх вэ? Ямар шаардлага тавигддаг вэ?',
    questionEn: 'How can I join as a volunteer, and are there any prerequisites?',
    answerMn:
      '16-аас дээш насны, нийгэмдээ эерэг өөрчлөлт авчрах хүсэл эрмэлзэлтэй хэн бүхэн нэгдэх боломжтой. Доорх "Оролцоо ба холбоо барих" хэсгийн сайн дурын бүртгэлийн маягтыг бөглөснөөр манай зохицуулагч тантай ажлын 2 хоногийн дотор холбогдож танилцуулга уулзалтын цаг тохирно.',
    answerEn:
      'Anyone aged 16 or older with a willingness to contribute is welcome—no prior nonprofit experience is required. Simply submit the Volunteer form below, and our coordinator will contact you within two business days to schedule a brief orientation.',
    category: 'volunteering',
    order: 1,
    published: true,
  },
  {
    id: 'faq-2',
    questionMn: 'Төсөл хөтөлбөрүүдийн санхүүжилт, зарцуулалтын мэдээлэл нээлттэй юу?',
    questionEn: 'Are project budgets and financial audits publicly accessible?',
    answerMn:
      'Тийм. Бид улирал бүрийн төслийн явц болон жилийн хөндлөнгийн аудитын дүгнэлтийг "Тайлан ба судалгааны номын сан" хэсэгт бүрэн нээлттэй байршуулдаг. Нийт төсвийн 94 хувь нь төслийн шууд хэрэгжилтэд зарцуулагддаг.',
    answerEn:
      'Yes. All quarterly progress reviews and independent IFRS-aligned annual financial audits are published openly in our Reports & Research Library. Over 94% of total funds go directly toward field programs.',
    category: 'general',
    order: 2,
    published: true,
  },
  {
    id: 'faq-3',
    questionMn: 'Орон нутгийн сургууль эсвэл хороо хөтөлбөрт хамрагдах хүсэлт өгч болох уу?',
    questionEn: 'Can a rural school or neighborhood apply to join an active program?',
    answerMn:
      'Болно. Сумын сургууль, өрхийн эмнэлэг, эсвэл орон нутгийн иргэдийн бүлэг "Холбоо барих" маягтаар дамжуулан хэрэгцээ, байршил болон хүлээгдэж буй үр дүнгийн товч мэдээллээ илгээнэ үү. Манай хөтөлбөрийн баг улирал бүрийн сонгон шалгаруулалтад бүртгэж үнэлгээ хийдэг.',
    answerEn:
      'Yes. Local schools, community clinics, and neighborhood groups can submit a brief inquiry via the Contact form outlining their location and needs. Our program team reviews community nominations each quarter.',
    category: 'projects',
    order: 3,
    published: true,
  },
  {
    id: 'faq-4',
    questionMn: 'Сайн дурын ажилд оролцсоноор батламж, тодорхойлолт авах боломжтой юу?',
    questionEn: 'Do volunteers receive official hours verification or certificates?',
    answerMn:
      'Тийм. 20 ба түүнээс дээш цагийн сайн дурын үйл ажиллагаанд идэвхтэй оролцсон гишүүддээ байгууллагын албан ёсны батламж болон их, дээд сургууль, тэтгэлэгт хөтөлбөрт зориулсан англи, монгол хэл дээрх тодорхойлолт олгодог.',
    answerEn:
      'Yes. Volunteers who complete 20 or more active hours receive an official bilingual (MN/EN) certificate of service and reference letters suitable for university and scholarship applications.',
    category: 'volunteering',
    order: 4,
    published: true,
  },
  {
    id: 'faq-5',
    questionMn: 'Байгууллага, компаниуд хэрхэн түншээр хамтран ажиллах вэ?',
    questionEn: 'How can companies or fellow CSOs partner with your organization?',
    answerMn:
      'Бид олон улсын сан, төрийн байгууллага, хувийн хэвшил болон бусад иргэний нийгмийн байгууллагуудтай хамтарсан төсөл, мэргэжлийн менторшип, судалгааны чиглэлээр нээлттэй хамтран ажилладаг. "Холбоо барих" хэсгээр хамтын ажиллагааны саналаа илгээнэ үү.',
    answerEn:
      'We collaborate with international foundations, municipalities, businesses, and peer CSOs on co-designed field programs, pro-bono expertise, and open research. Reach out via the Contact tab to schedule a partnership call.',
    category: 'partnerships',
    order: 5,
    published: true,
  },
  {
    id: 'faq-6',
    questionMn: 'Удахгүй болох арга хэмжээ, сургалтын мэдээллийг хэрхэн цаг алдалгүй авах вэ?',
    questionEn: 'How can I stay updated on upcoming community events and new reports?',
    answerMn:
      'Хуудасны доод хэсэгт байрлах мэдээллийн товхимолд и-мэйл хаягаараа бүртгүүлснээр шинэ төслийн зар, судалгааны тайлан болон олон нийтийн арга хэмжээний хуваарийг сар бүр хүлээн авах боломжтой.',
    answerEn:
      'Subscribe to our mailing list in the footer below to receive monthly dispatches with new project launches, freshly published research reports, and upcoming volunteer events.',
    category: 'general',
    order: 6,
    published: true,
  },
];
