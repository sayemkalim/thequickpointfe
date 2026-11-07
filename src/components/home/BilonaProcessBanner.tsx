"use client";

import React from "react";
import Image from "next/image";

export default function BilonaProcessBanner() {
  return (
    <section className="py-4 sm:py-8 bg-[#F5EBD8]" aria-label="Traditional Bilona & Vedic Dairy Process">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center">
          <div className="relative w-full max-w-4xl aspect-[1024/341]">
            <Image
              src="/images/bilona-process-art.png"
              alt="Traditional Vedic Bilona Dairy Process - Gau & Bachhda Dohan, Earthen Chulha Milk Boiling, Handi Curd Setting, Traditional Bilona Churning & Pure Desi Ghee"
              fill
              unoptimized
              priority
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 896px"
              className="object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

