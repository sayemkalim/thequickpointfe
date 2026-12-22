"use client";

import React from "react";
import SectionDivider from "@/components/common/SectionDivider";

export default function TrustCertifications() {
  return (
    <section className="py-8 sm:py-14 bg-[#F6EBD9] border-t border-[#E5D6BE]">
      <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Clean Editorial Heading */}
        <div className="text-center mb-6 sm:mb-10">
          <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#960303]">
            Certified &amp; Registered
          </p>
          <h2 className="font-sans font-bold text-xl sm:text-3xl text-[#1A1613] mt-1 tracking-tight">
            Purity You Can Verify
          </h2>
          <SectionDivider className="mt-2.5" />
        </div>

        {/* Side-by-Side Open Logo Showcase (Mobile & Desktop) */}
        <div className="grid grid-cols-2 items-start divide-x divide-[#DECDB0]">
          {/* FSSAI */}
          <div className="flex flex-col items-center text-center px-2 sm:px-8">
            <div className="h-16 sm:h-24 flex items-center justify-center mb-2 sm:mb-3">
              <img
                src="/images/certifications/fssai.png"
                alt="FSSAI Certified"
                className="h-11 sm:h-16 w-auto object-contain mix-blend-multiply"
              />
            </div>
            <p className="text-[10.5px] sm:text-sm font-semibold text-[#4A3F33] leading-snug max-w-[160px] sm:max-w-none">
              Food Safety &amp; Standards Authority of India
            </p>
            <p className="mt-1.5 text-[11px] sm:text-base font-extrabold tracking-tight sm:tracking-wide text-[#960303] font-mono whitespace-nowrap">
              20424181000174
            </p>
          </div>

          {/* MSME */}
          <div className="flex flex-col items-center text-center px-2 sm:px-8">
            <div className="h-16 sm:h-24 flex items-center justify-center mb-2 sm:mb-3">
              <img
                src="/images/certifications/msme.svg"
                alt="MSME Govt. of India"
                className="h-15 sm:h-24 w-auto object-contain"
              />
            </div>
            <p className="text-[10.5px] sm:text-sm font-semibold text-[#4A3F33] leading-snug max-w-[160px] sm:max-w-none">
              Ministry of Micro, Small &amp; Medium Enterprises
            </p>
            <p className="mt-1.5 text-[11px] sm:text-base font-extrabold tracking-tight sm:tracking-wide text-[#960303] font-mono whitespace-nowrap">
              UDYAM-BR-32-0006011
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
