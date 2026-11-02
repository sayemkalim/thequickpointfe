"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/ui/button";
import { ArrowRight, MapPin, ShieldCheck, CheckCircle } from "lucide-react";

interface HeroBannerProps {
  onOpenOutletModal: () => void;
}

export default function HeroBanner({ onOpenOutletModal }: HeroBannerProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FFF4B8]/30 via-[#F5EBD8] to-[#F5EBD8] pt-8 pb-12 sm:py-24 border-b border-[#E8DCC8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* Left Column: Editorial Headline & Actions */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-center lg:text-left">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-[#FFFCF5] border border-[#E8DCC8] shadow-2xs text-xs text-[#29231F]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#990000]" />
              <span className="font-semibold uppercase tracking-[0.2em] sm:tracking-[0.22em] text-[9px] sm:text-[10px] text-[#6F665C]">
                Artisanal Bihar Dairy • 100% Raw & Pure
              </span>
            </div>

            {/* Main Luxury Headline */}
            <h1 className="font-serif font-normal text-3xl sm:text-5xl lg:text-6xl text-[#29231F] tracking-tight leading-[1.14]">
              Farm-Fresh Dairy,{" "}
              <span className="italic font-serif text-[#990000]">Handcrafted</span>{" "}
              for the Daily Table.
            </h1>

            {/* Subheading */}
            <p className="text-xs sm:text-base text-[#6F665C] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Experience the authentic richness of traditional A2 wooden-churned Bilona ghee,
              creamy whole cow milk, probiotic dahi, and soft malai paneer. Reserve online,
              collect fresh from your local counter in Bihar.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-2.5 sm:gap-3.5 pt-1 sm:pt-2">
              <Link href="/shop" className="w-full sm:w-auto">
                <Button variant="primary" size="default" className="w-full sm:w-auto font-semibold gap-2 rounded-full px-6 py-3 shadow-sm text-xs tracking-wider h-11">
                  <span>Shop Collection</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
              <Button
                variant="outline"
                size="default"
                onClick={onOpenOutletModal}
                className="w-full sm:w-auto font-semibold gap-2 rounded-full px-6 py-3 border-[#E8DCC8] bg-[#FFFCF5] hover:border-[#990000] hover:text-[#990000] text-[#29231F] text-xs tracking-wider shadow-2xs h-11"
              >
                <MapPin className="w-3.5 h-3.5 text-[#990000]" />
                <span>Select Bihar Outlet</span>
              </Button>
            </div>

            {/* Purity Guarantee Bullets */}
            <div className="pt-4 sm:pt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 border-t border-[#E8DCC8] text-[11px] sm:text-xs font-medium text-[#29231F]">
              <div className="flex items-center gap-1.5 shrink-0">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Zero Preservatives</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Batch Lab Tested</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Chilled Pickup</span>
              </div>
            </div>
          </div>

          {/* Right Column: Refined Editorial Frame */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Outer porcelain frame */}
              <div className="relative rounded-3xl overflow-hidden border-2 border-[#E8DCC8] bg-[#FFFCF5] p-2.5 shadow-xl aspect-4/3 sm:aspect-5/4">
                <div className="relative w-full h-full rounded-2xl overflow-hidden">
                  <Image
                    src="/images/hero-dairy.jpg"
                    alt="QuickPoint Pure Dairy Products"
                    fill
                    priority
                    className="object-cover object-center"
                  />
                </div>

                {/* Floating Luxury Seal */}
                <div className="absolute bottom-5 left-5 right-5 sm:left-auto sm:right-5 bg-[#FFFCF5]/95 backdrop-blur-md border border-[#E8DCC8] p-3.5 rounded-2xl shadow-md flex items-center gap-3.5">
                  <div className="p-2.5 rounded-xl bg-[#FFF4B8] text-[#990000] border border-[#E8DCC8]">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-serif font-medium text-xs text-[#29231F]">
                      Chilled Counter Pickup
                    </p>
                    <p className="text-[11px] text-[#6F665C]">
                      Patna, Gaya, Muzaffarpur & Darbhanga
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
