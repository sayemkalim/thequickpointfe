"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, Info, Phone } from "lucide-react";

const NAV_ITEMS = [
  {
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    label: "Shop",
    href: "/shop",
    icon: ShoppingBag,
  },
  {
    label: "About",
    href: "/about",
    icon: Info,
  },
  {
    label: "Contact Us",
    href: "/contact",
    icon: Phone,
  },
];

function BottomNavContent() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-[#FFFCF5]/95 backdrop-blur-md border-t border-[#E8DCC8] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <div className="max-w-md mx-auto flex items-center justify-around h-16 px-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname
              ? item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href)
              : false;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-200 relative group ${
                isActive
                  ? "text-[#990000]"
                  : "text-[#6F665C] hover:text-[#29231F]"
              }`}
            >
              {/* Active subtle pill highlight */}
              <div
                className={`flex items-center justify-center w-10 h-7 rounded-full transition-all duration-200 ${
                  isActive ? "bg-[#FFF4B8]" : "bg-transparent group-hover:bg-[#FAF5ED]"
                }`}
              >
                <Icon
                  className={`w-4.5 h-4.5 transition-transform ${
                    isActive ? "scale-105 stroke-[2.2]" : "stroke-[1.8]"
                  }`}
                />
              </div>

              <span
                className={`text-[12px] tracking-wide transition-all mt-0.5 leading-none ${
                  isActive
                    ? "font-bold text-[#990000]"
                    : "font-medium text-[#6F665C]"
                }`}
              >
                {item.label}
              </span>

              {/* Bottom active indicator dot */}
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-[#990000] mt-1" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function BottomNavFallback() {
  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-[#FFFCF5]/95 backdrop-blur-md border-t border-[#E8DCC8] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <div className="max-w-md mx-auto flex items-center justify-around h-16 px-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center flex-1 py-1 text-[#6F665C]"
            >
              <div className="flex items-center justify-center w-10 h-7 rounded-full bg-transparent">
                <Icon className="w-4.5 h-4.5 stroke-[1.8]" />
              </div>
              <span className="text-[12px] tracking-wide mt-0.5 leading-none font-medium text-[#6F665C]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default function BottomNav() {
  return (
    <Suspense fallback={<BottomNavFallback />}>
      <BottomNavContent />
    </Suspense>
  );
}
