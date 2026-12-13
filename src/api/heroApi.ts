import { apiClient, type ApiResponse } from './client';

export interface HeroSlideData {
  id: string;
  subtitle: string;
  titleLine1: string;
  titleLine2: string;
  description: string;
  buttonText: string;
  image: string;
  category?: string;
  backgroundPosition?: string;
  isActive?: boolean;
  order?: number;
}

const defaultSlides: HeroSlideData[] = [
  {
    id: 'slide-1',
    subtitle: 'WELCOME TO VASTRAKOSA',
    titleLine1: 'Heritage Weaves',
    titleLine2: 'Crafted with Love',
    description: 'Discover authentic handloom sarees, bridal couture, ethnic wear, handcrafted jewelry, and bespoke tailoring services.',
    buttonText: 'Shop Now',
    image: '/hero-banner.jpg',
    category: 'All',
    backgroundPosition: 'right 30% center',
  },
  {
    id: 'slide-2',
    subtitle: 'HANDLOOM SAREES & TEXTILES',
    titleLine1: 'Timeless Silks',
    titleLine2: 'Woven by Masters',
    description: 'Pure Kanjeevaram, Banarasi brocade, Chanderi tissue, and Kerala Kasavu handlooms curated directly from artisan clusters.',
    buttonText: 'Explore Sarees',
    image: '/indian-artisan-craft.jpg',
    category: 'Handloom Sarees',
    backgroundPosition: 'right 30% center',
  },
  {
    id: 'slide-3',
    subtitle: 'BESPOKE ATELIER & STYLING',
    titleLine1: 'Tailored Fit.',
    titleLine2: 'Graceful Drape.',
    description: 'Book custom bridal blouse tailoring, regional saree draping, and heritage silk restoration services.',
    buttonText: 'Explore Services',
    image: '/services-hero-banner.jpg',
    category: 'Services',
    backgroundPosition: 'right center',
  },
];

export const heroApi = {
  async getHeroSlides(): Promise<ApiResponse<HeroSlideData[]>> {
    return apiClient.get<HeroSlideData[]>('hero-slides/', defaultSlides);
  },
};
