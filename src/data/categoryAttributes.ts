import type { VendorCategoryWithAttributes } from '../types/categoryAttributes';

export const vendorCategoriesWithAttributes: VendorCategoryWithAttributes[] = [
  {
    id: 'handloom-sarees',
    name: 'Handloom Sarees',
    description: 'Authentic Kanjeevaram, Banarasi, Chanderi, Kasavu & handloom silk sarees',
    iconName: 'Sparkles',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80',
    subcategories: ['Kanjeevaram Silk', 'Banarasi Brocade', 'Chanderi Tissue', 'Kerala Kasavu', 'Linen & Cotton Sarees'],
    sizes_enabled: false,
    default_sizes: ['Free Size (5.5m + Blouse)'],
    attributes: [
      {
        key: 'fabric',
        label: 'Fabric / Weave',
        type: 'select',
        required: true,
        options: [
          { value: 'Pure Mulberry Silk', label: 'Pure Mulberry Silk' },
          { value: 'Katan Silk', label: 'Katan Silk' },
          { value: 'Tussar Silk', label: 'Tussar Silk' },
          { value: 'Chanderi Silk-Cotton', label: 'Chanderi Silk-Cotton' },
          { value: 'Handloom Cotton', label: 'Handloom Cotton' },
          { value: 'Pure Linen', label: 'Pure Linen' },
          { value: 'Organza', label: 'Organza' },
        ],
      },
      {
        key: 'blouse_included',
        label: 'Blouse Piece Included',
        type: 'select',
        required: true,
        options: [
          { value: 'Yes (Unstitched)', label: 'Yes (Unstitched)' },
          { value: 'No', label: 'No' },
        ],
      },
      {
        key: 'occasion',
        label: 'Occasion',
        type: 'select',
        required: false,
        options: [
          { value: 'Bridal & Wedding', label: 'Bridal & Wedding' },
          { value: 'Festive & Ceremonial', label: 'Festive & Ceremonial' },
          { value: 'Everyday & Workwear', label: 'Everyday & Workwear' },
        ],
      },
      {
        key: 'care',
        label: 'Wash & Care',
        type: 'select',
        required: false,
        options: [
          { value: 'Dry Clean Only', label: 'Dry Clean Only' },
          { value: 'Gentle Hand Wash', label: 'Gentle Hand Wash' },
        ],
      },
    ],
  },
  {
    id: 'bridal-festive',
    name: 'Bridal & Festive',
    description: 'Heirloom bridal lehengas, embroidered anarkalis & celebratory ensembles',
    iconName: 'Crown',
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=400&q=80',
    subcategories: ['Bridal Lehengas', 'Anarkali Suits', 'Festive Gowns', 'Reception Ensembles', 'Zardozi Dupattas'],
    sizes_enabled: true,
    default_sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom Tailored'],
    attributes: [
      {
        key: 'fabric',
        label: 'Primary Fabric',
        type: 'select',
        required: true,
        options: [
          { value: 'Raw Silk', label: 'Raw Silk' },
          { value: 'Micro Velvet', label: 'Micro Velvet' },
          { value: 'Chanderi Tissue', label: 'Chanderi Tissue' },
          { value: 'Pure Georgette', label: 'Pure Georgette' },
          { value: 'Organza', label: 'Organza' },
        ],
      },
      {
        key: 'work_type',
        label: 'Embroidery / Craft',
        type: 'select',
        required: true,
        options: [
          { value: 'Hand Zardozi', label: 'Hand Zardozi' },
          { value: 'Gota Patti', label: 'Gota Patti' },
          { value: 'Mirror & Resham', label: 'Mirror & Resham' },
          { value: 'Zari Brocade', label: 'Zari Brocade' },
        ],
      },
    ],
  },
  {
    id: 'ethnic-wear',
    name: 'Ethnic Wear',
    description: 'Chikankari kurtas, block-print sets, salwar suits & everyday ethnic silhouettes',
    iconName: 'Shirt',
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=400&q=80',
    subcategories: ['Kurta Sets', 'Salwar Suits', 'Chikankari Kurtas', 'Co-ord Sets', 'Ethnic Skirts'],
    sizes_enabled: true,
    default_sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'],
    attributes: [
      {
        key: 'fabric',
        label: 'Fabric / Material',
        type: 'select',
        required: true,
        options: [
          { value: '100% Cotton Mulmul', label: '100% Cotton Mulmul' },
          { value: 'Pure Linen', label: 'Pure Linen' },
          { value: 'Khadi Cotton', label: 'Khadi Cotton' },
          { value: 'Cotton Silk Blend', label: 'Cotton Silk Blend' },
          { value: 'Chanderi', label: 'Chanderi' },
        ],
      },
      {
        key: 'fit',
        label: 'Fit Type',
        type: 'select',
        required: true,
        options: [
          { value: 'Regular Fit', label: 'Regular Fit' },
          { value: 'Relaxed Fit', label: 'Relaxed Fit' },
          { value: 'Tailored Fit', label: 'Tailored Fit' },
        ],
      },
    ],
  },
  {
    id: 'mens-traditional',
    name: "Men's Traditional",
    description: 'Tailored raw silk kurtas, Nehru jackets, bandhgala suits & ceremonial sherwanis',
    iconName: 'User',
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=400&q=80',
    subcategories: ['Silk Kurtas', 'Nehru Jackets', 'Sherwanis', 'Bandhgala Suits', 'Dhoti & Mundu Sets'],
    sizes_enabled: true,
    default_sizes: ['S (38)', 'M (40)', 'L (42)', 'XL (44)', 'XXL (46)', 'Custom Tailored'],
    attributes: [
      {
        key: 'fabric',
        label: 'Fabric / Material',
        type: 'select',
        required: true,
        options: [
          { value: 'Bhagalpuri Raw Silk', label: 'Bhagalpuri Raw Silk' },
          { value: 'Jacquard Brocade', label: 'Jacquard Brocade' },
          { value: 'Handloom Cotton', label: 'Handloom Cotton' },
          { value: 'Cotton Velvet', label: 'Cotton Velvet' },
          { value: 'Pure Linen', label: 'Pure Linen' },
        ],
      },
      {
        key: 'fit',
        label: 'Fit Type',
        type: 'select',
        required: true,
        options: [
          { value: 'Tailored Fit', label: 'Tailored Fit' },
          { value: 'Regular Fit', label: 'Regular Fit' },
          { value: 'Slim Fit', label: 'Slim Fit' },
        ],
      },
    ],
  },
  {
    id: 'fabrics-textiles',
    name: 'Fabrics & Textiles',
    description: 'Unstitched Mulberry silk, handblock Ajrakh cotton, pure khadi & organza yardage',
    iconName: 'Layers',
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=400&q=80',
    subcategories: ['Mulberry Silk', 'Handblock Cotton', 'Pure Khadi', 'Organza & Tissue', 'Ikat & Kalamkari'],
    sizes_enabled: false,
    default_sizes: ['1 Meter', '2.5 Meters', '3 Meters', '5 Meters'],
    attributes: [
      {
        key: 'fabric',
        label: 'Textile Composition',
        type: 'select',
        required: true,
        options: [
          { value: '100% Pure Silk', label: '100% Pure Silk' },
          { value: '100% Handspun Cotton', label: '100% Handspun Cotton' },
          { value: 'Pure Khadi', label: 'Pure Khadi' },
          { value: 'Silk-Cotton Blend', label: 'Silk-Cotton Blend' },
        ],
      },
      {
        key: 'width_inches',
        label: 'Fabric Width',
        type: 'text',
        required: false,
        placeholder: 'e.g. 44 inches',
      },
    ],
  },
  {
    id: 'jewelry-accessories',
    name: 'Jewelry & Accessories',
    description: 'Handcrafted temple jewelry, Kundan sets, embroidered potli bags & silk stoles',
    iconName: 'Gem',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80',
    subcategories: ['Temple Jewelry', 'Kundan & Polki', 'Potli Bags', 'Silk Stoles & Dupattas', 'Bangles & Jhumkas'],
    sizes_enabled: false,
    default_sizes: ['Free Size'],
    attributes: [
      {
        key: 'material',
        label: 'Base Material',
        type: 'select',
        required: true,
        options: [
          { value: '925 Sterling Silver', label: '925 Sterling Silver' },
          { value: '22K Gold-Plated Brass', label: '22K Gold-Plated Brass' },
          { value: 'Raw Silk & Pearls', label: 'Raw Silk & Pearls' },
          { value: 'Kundan & Polki', label: 'Kundan & Polki' },
        ],
      },
    ],
  },
  {
    id: 'styling-tailoring',
    name: 'Styling & Tailoring',
    description: 'Bespoke blouse tailoring, bridal saree draping, alterations & textile preservation',
    iconName: 'Scissors',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=400&q=80',
    subcategories: ['Custom Blouse Tailoring', 'Saree Draping', 'Bridal Styling', 'Garment Alterations', 'Textile Care'],
    sizes_enabled: false,
    default_sizes: ['Standard Session'],
    attributes: [
      {
        key: 'service_mode',
        label: 'Service Mode',
        type: 'select',
        required: true,
        options: [
          { value: 'At Studio', label: 'At Studio' },
          { value: 'Home Visit', label: 'Home Visit' },
          { value: 'Online Consultation', label: 'Online Consultation' },
        ],
      },
    ],
  },
  {
    id: 'designer-curations',
    name: 'Designer Curations',
    description: 'Limited-edition studio capsules, heritage revival weaves & Indo-Western drapes',
    iconName: 'Star',
    image: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=400&q=80',
    subcategories: ['Heritage Revivals', 'Indo-Western', 'Studio Capsules', 'Hand-Painted Silks', 'Archival Editions'],
    sizes_enabled: true,
    default_sizes: ['XS', 'S', 'M', 'L', 'XL', 'Free Size'],
    attributes: [
      {
        key: 'edition',
        label: 'Edition Type',
        type: 'select',
        required: true,
        options: [
          { value: 'Limited Edition', label: 'Limited Edition' },
          { value: 'Archival Revival', label: 'Archival Revival' },
          { value: 'Made to Order', label: 'Made to Order' },
        ],
      },
    ],
  },
];

export function getCategoryAttributesById(categoryId: string): VendorCategoryWithAttributes | undefined {
  return vendorCategoriesWithAttributes.find((c) => c.id === categoryId);
}

export default vendorCategoriesWithAttributes;
