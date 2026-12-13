import React, { useEffect } from 'react';
import { HeroSection } from '../components/HeroSection';
import { MarqueeBand } from '../components/MarqueeBand';
import { DanceArchiveSection } from '../components/home/DanceArchiveSection';
import { StageCampaignBanner } from '../components/home/StageCampaignBanner';
import { CostumeRackSection } from '../components/home/CostumeRackSection';
import { HowVastrakosaWorksSection } from '../components/home/HowVastrakosaWorksSection';
import { SignatureCollectionSection } from '../components/home/SignatureCollectionSection';
import { AustralianBoutiqueCatalogSection } from '../components/home/AustralianBoutiqueCatalogSection';
import { BecomeSellerBanner } from '../components/home/BecomeSellerBanner';
import { useStore } from '../context/StoreContext';

export const HomePage: React.FC = () => {
  const { setSelectedCategory } = useStore();

  useEffect(() => {
    setSelectedCategory('All');
  }, [setSelectedCategory]);

  return (
    <>
      <HeroSection />
      <MarqueeBand />
      <DanceArchiveSection />
      <StageCampaignBanner />
      <CostumeRackSection />
      <HowVastrakosaWorksSection />
      <SignatureCollectionSection />
      <BecomeSellerBanner />
      <AustralianBoutiqueCatalogSection />
    </>
  );
};

export default HomePage;
