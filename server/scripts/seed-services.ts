import { prisma } from '../src/lib/prisma.js';
import { DiscountType } from '@prisma/client';

async function main() {
  const count = await prisma.service.count();
  if (count === 0) {
    await prisma.service.createMany({
      data: [
        {
          title: 'Custom Bridal Blouse Tailoring',
          slug: 'custom-bridal-blouse-tailoring',
          description: 'Bespoke blouse measurement, pattern drafting, and hand-finished embroidery tailored to pair with your silk saree.',
          category: 'Tailoring',
          pricePaise: 199900,
          durationMin: 60,
          image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80',
          isActive: true,
          features: ['Master tailor fitting', 'Custom neckline & sleeve styling', 'Pure cotton inner lining'],
        },
        {
          title: 'Bridal Saree Draping & Styling Session',
          slug: 'bridal-saree-draping-styling',
          description: 'Professional pre-pleating, regional saree draping, and jewelry pairing for weddings and festive occasions.',
          category: 'Styling',
          pricePaise: 149900,
          durationMin: 45,
          image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
          isActive: true,
          features: ['Steam-pressed box folding', 'Custom regional drape styles', 'On-location or studio appointment'],
        },
        {
          title: 'Heritage Silk Restoration & Textile Care',
          slug: 'heritage-silk-restoration-care',
          description: 'Gentle zari polishing, edge re-edging, and archival muslin storage preparation for heirloom sarees and garments.',
          category: 'Textile Care',
          pricePaise: 129900,
          durationMin: 90,
          image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80',
          isActive: true,
          features: ['Non-abrasive zari revival', 'Silk-safe stain assessment', 'Breathable muslin storage wrap'],
        },
      ],
    });
    console.log('Seeded Vastrakosa styling & tailoring services.');
  }

  const vastra10 = await prisma.coupon.upsert({
    where: { code: 'VASTRA10' },
    update: {
      discountType: DiscountType.PERCENTAGE,
      discountValue: 10,
      minOrderAmount: 999,
      maxDiscountAmount: 500,
      isActive: true,
      description: '10% OFF on Vastrakosa curated collections',
    },
    create: {
      code: 'VASTRA10',
      discountType: DiscountType.PERCENTAGE,
      discountValue: 10,
      minOrderAmount: 999,
      maxDiscountAmount: 500,
      isActive: true,
      description: '10% OFF on Vastrakosa curated collections',
    },
  });
  console.log('Coupon VASTRA10 seeded/updated:', vastra10.code, vastra10.discountType, vastra10.discountValue);
}

main().catch(console.error).finally(() => prisma.$disconnect());
