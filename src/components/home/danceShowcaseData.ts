import type { Product } from '../../types';

export type DanceTradition =
  | 'Bharatanatyam'
  | 'Kuchipudi'
  | 'Mohiniyattam'
  | 'Kathak'
  | 'Cinematic'
  | 'Jewellery'
  | 'Accessories';

export const DANCE_IMAGES = {
  bharatanatyam: '/vastrakosa-dance-hero.jpg',
  bharatanatyamEmerald: '/vastrakosa-bharatanatyam-emerald.jpg',
  bharatanatyamPeacock: '/vastrakosa-bharatanatyam-peacock.jpg',
  kuchipudi: '/vastrakosa-kuchipudi.jpg',
  kuchipudiSaffron: '/vastrakosa-kuchipudi-saffron.jpg',
  mohiniyattam: '/vastrakosa-mohiniyattam.jpg',
  kathak: '/vastrakosa-kathak.jpg',
  kathakIvory: '/vastrakosa-kathak-ivory.jpg',
  odissi: '/vastrakosa-odissi.jpg',
  jewellery: '/vastrakosa-jewellery.jpg',
  ghungroo: '/vastrakosa-ghungroo.jpg',
  silkFolds: '/vastrakosa-silk-folds.jpg',
  arangetramStage: '/vastrakosa-arangetram-stage.jpg',
} as const;

export const ARCHIVE_TRADITIONS = [
  {
    id: 'bharatanatyam',
    title: 'Bharatanatyam',
    image: DANCE_IMAGES.bharatanatyam,
    objectPosition: 'object-[68%_15%]',
    href: '/shop?q=Bharatanatyam',
    categoryQuery: 'Handloom Sarees',
  },
  {
    id: 'kuchipudi',
    title: 'Kuchipudi',
    image: DANCE_IMAGES.kuchipudi,
    objectPosition: 'object-top',
    href: '/shop?q=Kuchipudi',
    categoryQuery: 'Bridal & Festive',
  },
  {
    id: 'mohiniyattam',
    title: 'Mohiniyattam',
    image: DANCE_IMAGES.mohiniyattam,
    objectPosition: 'object-top',
    href: '/shop?q=Mohiniyattam',
    categoryQuery: 'Handloom Sarees',
  },
  {
    id: 'kathak',
    title: 'Kathak',
    image: DANCE_IMAGES.kathak,
    objectPosition: 'object-top',
    href: '/shop?q=Kathak',
    categoryQuery: 'Bridal & Festive',
  },
  {
    id: 'dance-jewellery',
    title: 'Dance Jewellery',
    image: DANCE_IMAGES.jewellery,
    objectPosition: 'object-center',
    href: '/shop?category=Jewelry%20%26%20Accessories',
    categoryQuery: 'Jewelry & Accessories',
  },
  {
    id: 'performance-collections',
    title: 'Performance Collections',
    image: DANCE_IMAGES.odissi,
    objectPosition: 'object-top',
    href: '/shop?mode=rent',
    categoryQuery: 'Designer Curations',
  },
] as const;

const COLLECTION_TITLES = [
  'Temple Heritage',
  'Emerald Nritya',
  'Peacock Kanchipuram',
  'Saffron Kuchipudi',
  'Ivory Kathak',
  'Mohini Grace',
  'Sambalpuri Odissi',
  'Kemp Kempumala',
];

const DANCE_FORM_CYCLE: DanceTradition[] = [
  'Bharatanatyam',
  'Kuchipudi',
  'Mohiniyattam',
  'Kathak',
  'Jewellery',
  'Accessories',
];

/** Distinct portrait visuals (excluding Hero maroon) so products never repeat adjacent images. */
const DISTINCT_PRODUCT_VISUALS = [
  DANCE_IMAGES.bharatanatyamPeacock,
  DANCE_IMAGES.bharatanatyamEmerald,
  DANCE_IMAGES.kuchipudiSaffron,
  DANCE_IMAGES.kathakIvory,
  DANCE_IMAGES.odissi,
  DANCE_IMAGES.kuchipudi,
  DANCE_IMAGES.mohiniyattam,
  DANCE_IMAGES.kathak,
  DANCE_IMAGES.jewellery,
];

export interface EnrichedCostumeItem {
  product: Product;
  danceForm: DanceTradition;
  collectionName: string;
  displayImage: string;
  backImage: string;
  fabric: string;
  availableSizes: string[];
  isAvailable: boolean;
  /** Live backend purchase price (never invented). */
  purchasePrice: number;
  /** Indicative rental estimate derived transparently from backend price (22% for 3-day hire) when dedicated rental price is not yet in schema. */
  estimatedRentalPrice: number;
  supportsRental: boolean;
  supportsPurchase: boolean;
}

export function inferDanceForm(product: Product, index: number): DanceTradition {
  const hay = `${product.name} ${product.category} ${product.description}`.toLowerCase();
  if (hay.includes('jhumka') || hay.includes('choker') || hay.includes('jewelry') || hay.includes('jewellery')) {
    return 'Jewellery';
  }
  if (hay.includes('potli') || hay.includes('dupatta') || hay.includes('fabric') || hay.includes('yardage')) {
    return 'Accessories';
  }
  if (hay.includes('kasavu') || hay.includes('ivory') || hay.includes('chanderi')) {
    return 'Mohiniyattam';
  }
  if (hay.includes('lehenga') || hay.includes('anarkali') || hay.includes('kurta') || hay.includes('bandhgala')) {
    return 'Kathak';
  }
  if (hay.includes('banarasi') || hay.includes('paithani')) {
    return 'Kuchipudi';
  }
  if (hay.includes('kanjeevaram') || hay.includes('silk') || hay.includes('saree')) {
    return 'Bharatanatyam';
  }
  return DANCE_FORM_CYCLE[index % DANCE_FORM_CYCLE.length];
}

export function enrichCostumes(products: Product[], offset = 0): EnrichedCostumeItem[] {
  return products.map((product, idx) => {
    const danceForm = inferDanceForm(product, idx);
    const visualIndex = (idx + offset) % DISTINCT_PRODUCT_VISUALS.length;
    const displayImage = DISTINCT_PRODUCT_VISUALS[visualIndex];
    const backImage =
      (product.additionalImages && product.additionalImages[1]) ||
      DISTINCT_PRODUCT_VISUALS[(visualIndex + 3) % DISTINCT_PRODUCT_VISUALS.length];

    return {
      product,
      danceForm,
      collectionName: COLLECTION_TITLES[idx % COLLECTION_TITLES.length],
      displayImage,
      backImage,
      fabric: product.material || 'Pure Kanchipuram Silk & Tested Zari',
      availableSizes:
        danceForm === 'Jewellery' || danceForm === 'Accessories'
          ? ['Free Size']
          : ['XS', 'S', 'M', 'L', 'XL'],
      isAvailable: (product.stock ?? 1) > 0,
      purchasePrice: product.price,
      estimatedRentalPrice: Math.max(250, Math.round((product.price * 0.22) / 50) * 50),
      supportsRental: true,
      supportsPurchase: true,
    };
  });
}
