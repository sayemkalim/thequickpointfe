"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/ui/button";
import { ShieldCheck, HeartHandshake, MapPin, ArrowRight, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="space-y-3 text-center sm:text-left">
            <span className="text-[11px] font-semibold text-[#990000] uppercase tracking-widest block">
              About QuickPoint
            </span>
            <h1 className="font-serif font-medium text-3xl sm:text-5xl text-[#29231F] tracking-tight leading-tight">
              Pure Dairy from Bihar&apos;s Heritage Farms
            </h1>
            <p className="text-sm sm:text-base text-[#6F665C] leading-relaxed max-w-2xl">
              QuickPoint was founded with an uncompromising commitment: provide families across
              Bihar with genuine, unadulterated milk and artisanal dairy delicacies without
              the industrial chemicals, preservatives, or transit delays of packet brands.
            </p>
          </div>

          {/* Hero Banner Image */}
          <div className="relative aspect-16/9 rounded-3xl overflow-hidden border border-[#E8DCC8] bg-[#FFFCF5] p-3 shadow-xs">
            <div className="relative w-full h-full rounded-2xl overflow-hidden">
              <Image
                src="/images/hero-dairy.jpg"
                alt="QuickPoint Dairy Farm"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>

          {/* Pillars: Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-7 space-y-3 shadow-xs">
              <h2 className="font-serif font-medium text-xl text-[#29231F]">
                Ethical Farmer Partnerships
              </h2>
              <p className="text-xs sm:text-sm text-[#6F665C] leading-relaxed">
                We work directly with village dairy farmers across Patna, Gaya, and
                Muzaffarpur. Farmers receive fair compensation transparently based on
                pure fat and SNF content.
              </p>
              <p className="text-xs sm:text-sm text-[#6F665C] leading-relaxed">
                Our partner farms focus strictly on natural green fodder diets, zero chemical growth
                hormones, and humane animal welfare standards.
              </p>
            </div>

            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-7 space-y-3 shadow-xs">
              <h2 className="font-serif font-medium text-xl text-[#29231F]">
                Traditional Craft & Freshness
              </h2>
              <p className="text-xs sm:text-sm text-[#6F665C] leading-relaxed">
                We reject ultra-processed dairy shortcuts. Our desi ghee is made with
                the traditional wooden bilona churning technique from cultured curd, preserving Ayurvedic nutrients.
              </p>
              <p className="text-xs sm:text-sm text-[#6F665C] leading-relaxed">
                Our malai paneer is hand-pressed daily without starch fillers, and our
                probiotic curd is set slowly in natural clay terracotta matkas.
              </p>
            </div>
          </div>

          {/* 3 Core Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 text-center space-y-3 shadow-xs">
              <div className="w-12 h-12 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center mx-auto shadow-xs">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-medium text-base text-[#29231F]">Lab-Tested Purity</h3>
              <p className="text-xs text-[#6F665C] leading-relaxed">
                Daily testing for fat, SNF, and zero synthetic adulterants or starches.
              </p>
            </div>

            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 text-center space-y-3 shadow-xs">
              <div className="w-12 h-12 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center mx-auto shadow-xs">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-medium text-base text-[#29231F]">Direct From Farmers</h3>
              <p className="text-xs text-[#6F665C] leading-relaxed">
                Empowering Bihar&apos;s rural farmers with transparent and fair remuneration.
              </p>
            </div>

            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 text-center space-y-3 shadow-xs">
              <div className="w-12 h-12 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center mx-auto shadow-xs">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-medium text-base text-[#29231F]">Chilled Outlets</h3>
              <p className="text-xs text-[#6F665C] leading-relaxed">
                Reserved counter pickup with zero transit heat or delivery damage.
              </p>
            </div>
          </div>

          {/* CTA Box */}
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 sm:p-12 text-center space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-medium text-2xl sm:text-3xl text-[#29231F]">
              Taste Authentic Heritage Purity
            </h3>
            <p className="text-xs sm:text-sm text-[#6F665C] max-w-md mx-auto leading-relaxed">
              Find your nearest outlet branch and pick up genuine farm-fresh dairy today.
            </p>
            <div className="pt-2">
              <Link href="/shop">
                <Button variant="primary" size="default" className="gap-2 font-medium rounded-full px-8 py-3.5 shadow-xs">
                  Browse Products
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
