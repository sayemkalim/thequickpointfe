"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, Sparkles, ArrowRight, Store } from "lucide-react";
import { festivalBookingApi } from "@/lib/api/endpoints";

export default function FestivalBookingBanner() {
  const { data } = useQuery({
    queryKey: ["festival-booking-active"],
    queryFn: () => festivalBookingApi.getActive(),
    staleTime: 60 * 1000,
  });

  const payload = data?.data;
  if (!payload?.available || !payload?.campaign) {
    return null;
  }

  const campaign = payload.campaign;
  const pickupFrom = String(campaign.pickupFrom || "").slice(0, 10);
  const pickupTo = String(campaign.pickupTo || "").slice(0, 10);

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-4 max-w-7xl mx-auto">
      <div className="rounded-2xl bg-gradient-to-r from-[#960303] via-[#7a0202] to-[#29231F] text-[#F6EBD9] p-5 sm:p-7 shadow-lg border border-[#FFF4B8]/25 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4B8] text-[#960303] px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Festival Advance Booking Open</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            {campaign.name}
          </h2>
          {campaign.description && (
            <p className="text-xs sm:text-sm text-[#F6EBD9]/90 leading-relaxed">
              {campaign.description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#FFF4B8]">
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5" />
              Pickup Dates: {pickupFrom} to {pickupTo}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5" />
              Outlet Takeaway with Time Slot
            </span>
          </div>
        </div>

        <Link
          href="/festival-booking"
          className="inline-flex items-center gap-2 rounded-xl bg-[#FFF4B8] text-[#960303] hover:bg-white px-5 py-3 text-sm font-bold shadow-md transition-all shrink-0"
        >
          <span>Book Now</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
