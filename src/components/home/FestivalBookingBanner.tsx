"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, ArrowRight, Store } from "lucide-react";
import { festivalBookingApi } from "@/lib/api/endpoints";

const formatIndianDate = (val?: string) => {
  if (!val) return "";
  const iso = String(val).slice(0, 10);
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatIndianDateRange = (from?: string, to?: string) => {
  const f = formatIndianDate(from);
  const t = formatIndianDate(to);
  if (!f) return t;
  if (!t || f === t) return f;
  return `${f} – ${t}`;
};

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
  const pickupDisplay = formatIndianDateRange(
    campaign.pickupFrom,
    campaign.pickupTo
  );

  return (
    <section className="w-full px-2 sm:px-4 lg:px-6 py-4">
      <Link
        href="/festival-booking"
        className="group block overflow-hidden rounded-2xl bg-gradient-to-r from-[#960303] via-[#7a0202] to-[#29231F] text-[#F6EBD9] shadow-lg border border-[#FFF4B8]/30 cursor-pointer"
      >
        {campaign.bannerImage && (
          <img
            src={campaign.bannerImage}
            alt={campaign.name}
            className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.01]"
          />
        )}

        <div className="px-4 sm:px-6 py-4 lg:py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5 lg:gap-3 bg-gradient-to-r from-[#960303] via-[#7a0202] to-[#29231F]">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 lg:gap-x-3 lg:gap-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4B8] text-[#960303] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shrink-0">
                <CalendarClock className="w-3 h-3" />
                <span>Festival Advance Booking Open</span>
              </span>
            </div>
            <h2 className="text-lg sm:text-lg font-bold tracking-tight text-white leading-snug">
              {campaign.name}
            </h2>
            <span className="hidden lg:inline text-[#FFF4B8]/50">•</span>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 lg:bg-transparent px-2.5 py-1 lg:p-0 text-[#FFF4B8] font-medium">
                <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                Pickup: {pickupDisplay}
              </span>
              <span className="hidden lg:inline text-[#FFF4B8]/50">•</span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 lg:bg-transparent px-2.5 py-1 lg:p-0 text-[#F6EBD9]/95">
                <Store className="w-3.5 h-3.5 shrink-0" />
                Outlet Takeaway with Time Slot
              </span>
            </div>
          </div>

          <span className="w-full lg:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFF4B8] text-[#960303] group-hover:bg-white px-4 py-2.5 lg:py-2 text-sm font-bold shadow-sm transition-all shrink-0">
            <span>Book Advance Pickup</span>
            <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </Link>
    </section>
  );
}
