"use client";

import React, { useState } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import HeroBanner from "@/components/home/HeroBanner";
import FestivalBookingBanner from "@/components/home/FestivalBookingBanner";
import CategoryGrid from "@/components/home/CategoryGrid";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import BilonaProcessBanner from "@/components/home/BilonaProcessBanner";
import BiharTreasures from "@/components/home/BiharTreasures";
import BiharHeritage from "@/components/home/BiharHeritage";
import HomePromoBanner from "@/components/home/HomePromoBanner";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import HowItWorks from "@/components/home/HowItWorks";
import TrustCertifications from "@/components/home/TrustCertifications";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import AppDownloadModal from "@/components/home/AppDownloadModal";

export default function HomePage() {
  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
      <Header />
      <main className="grow">
        <HeroBanner onOpenOutletModal={() => setIsOutletModalOpen(true)} />
        <FestivalBookingBanner />
        {/* <CategoryGrid /> */}
        <FeaturedProducts onOpenOutletModal={() => setIsOutletModalOpen(true)} />
        <BilonaProcessBanner />
        <BiharTreasures onOpenOutletModal={() => setIsOutletModalOpen(true)} />
        <BiharHeritage onOpenOutletModal={() => setIsOutletModalOpen(true)} />
        <HomePromoBanner />
        <WhyChooseUs />
        <TrustCertifications />
        <HowItWorks />
      </main>
      <Footer />

      <OutletSelectorModal
        isOpen={isOutletModalOpen}
        onClose={() => setIsOutletModalOpen(false)}
      />
      <AppDownloadModal />
    </div>
  );
}
