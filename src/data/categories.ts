import type { Category } from '../types';

export interface MarketplaceCategory extends Category {
  id: string;
  name: string;
  i18nKey: string;
  image: string;
}

/**
 * Single source of truth for Vastrakosa marketplace categories across the platform
 * (Landing page Shop by Category, CategoryBar, and Vendor Registration).
 */
export const categories: MarketplaceCategory[] = [
  {
    id: 'handloom-sarees',
    name: 'Handloom Sarees',
    i18nKey: 'categories.handloomSarees',
    iconName: 'Sparkles',
    productCount: 164,
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80',
    description: 'Authentic Kanjeevaram, Banarasi, Chanderi, Kasavu & pure handloom silk sarees',
    subcategories: ['Kanjeevaram Silk', 'Banarasi Brocade', 'Chanderi Tissue', 'Kerala Kasavu', 'Linen & Cotton Sarees'],
  },
  {
    id: 'bridal-festive',
    name: 'Bridal & Festive',
    i18nKey: 'categories.bridalFestive',
    iconName: 'Crown',
    productCount: 118,
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=400&q=80',
    description: 'Heirloom bridal lehengas, embroidered anarkalis & celebratory ensembles',
    subcategories: ['Bridal Lehengas', 'Anarkali Suits', 'Festive Gowns', 'Reception Ensembles', 'Zardozi Dupattas'],
  },
  {
    id: 'ethnic-wear',
    name: 'Ethnic Wear',
    i18nKey: 'categories.ethnicWear',
    iconName: 'Shirt',
    productCount: 210,
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=400&q=80',
    description: 'Breathable Chikankari kurtas, block-print sets, salwar suits & everyday ethnic silhouettes',
    subcategories: ['Kurta Sets', 'Salwar Suits', 'Chikankari Kurtas', 'Co-ord Sets', 'Ethnic Skirts'],
  },
  {
    id: 'mens-traditional',
    name: "Men's Traditional",
    i18nKey: 'categories.mensTraditional',
    iconName: 'User',
    productCount: 96,
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=400&q=80',
    description: 'Tailored raw silk kurtas, Nehru jackets, bandhgala suits & ceremonial sherwanis',
    subcategories: ['Silk Kurtas', 'Nehru Jackets', 'Sherwanis', 'Bandhgala Suits', 'Dhoti & Mundu Sets'],
  },
  {
    id: 'fabrics-textiles',
    name: 'Fabrics & Textiles',
    i18nKey: 'categories.fabricsTextiles',
    iconName: 'Layers',
    productCount: 138,
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=400&q=80',
    description: 'Unstitched Mulberry silk, handblock Ajrakh cotton, pure khadi & organza yardage',
    subcategories: ['Mulberry Silk', 'Handblock Cotton', 'Pure Khadi', 'Organza & Tissue', 'Ikat & Kalamkari'],
  },
  {
    id: 'jewelry-accessories',
    name: 'Jewelry & Accessories',
    i18nKey: 'categories.jewelryAccessories',
    iconName: 'Gem',
    productCount: 124,
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80',
    description: 'Handcrafted temple jewelry, Kundan sets, embroidered potli bags & silk stoles',
    subcategories: ['Temple Jewelry', 'Kundan & Polki', 'Potli Bags', 'Silk Stoles & Dupattas', 'Bangles & Jhumkas'],
  },
  {
    id: 'styling-tailoring',
    name: 'Styling & Tailoring',
    i18nKey: 'categories.stylingTailoring',
    iconName: 'Scissors',
    productCount: 42,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80',
    description: 'Bespoke blouse tailoring, bridal saree draping, alterations & textile preservation',
    subcategories: ['Custom Blouse Tailoring', 'Saree Draping', 'Bridal Styling', 'Garment Alterations', 'Textile Care'],
  },
  {
    id: 'designer-curations',
    name: 'Designer Curations',
    i18nKey: 'categories.designerCurations',
    iconName: 'Star',
    productCount: 68,
    image: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=400&q=80',
    description: 'Limited-edition studio capsules, heritage revival weaves & Indo-Western drapes',
    subcategories: ['Heritage Revivals', 'Indo-Western', 'Studio Capsules', 'Hand-Painted Silks', 'Archival Editions'],
  },
];

export default categories;
