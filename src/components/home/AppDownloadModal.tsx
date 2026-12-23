"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.thequickpoint";
const DISMISS_KEY = "tqp_app_download_popup_dismissed";

export default function AppDownloadModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.sessionStorage.getItem(DISMISS_KEY)) return;

    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[2px] p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Download The Quick Point Android App"
    >
      <div
        className="w-full max-w-[520px] flex flex-col items-center animate-in slide-in-from-bottom-6 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Floating Circular Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close app download popup"
          className="mb-3 w-10 h-10 rounded-full bg-white text-[#1A1A1A] shadow-lg flex items-center justify-center hover:scale-105 transition cursor-pointer"
        >
          <X className="w-5 h-5 stroke-[2.2]" />
        </button>

        {/* Main Bottom Sheet Card */}
        <div className="w-full rounded-t-3xl sm:rounded-3xl overflow-hidden bg-white shadow-2xl border border-b-0 sm:border-b border-[#E8DCC8]">
          {/* Upper Showcase Banner */}
          <div className="bg-gradient-to-br from-[#F6EBD9] via-[#FFF6E5] to-[#F3E2C7] px-5 pt-5 pb-5 sm:px-7 sm:pt-6 sm:pb-6">
            <div className="grid grid-cols-12 gap-4 items-center">
              {/* Left: Real App Preview Image */}
              <div className="col-span-5 flex justify-center">
                <div className="w-full max-w-[175px] rounded-2xl overflow-hidden shadow-xl border border-[#E8DCC8] bg-white">
                  <img
                    src="/images/app-preview.webp"
                    alt="The Quick Point Android App Preview"
                    className="w-full h-auto object-cover block"
                  />
                </div>
              </div>

              {/* Right: Copy & Google Play Badge */}
              <div className="col-span-7 text-center flex flex-col items-center">
                <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#960303]">
                  The Quick Point App
                </p>

                <h3 className="font-sans font-extrabold text-lg sm:text-2xl text-[#1A1613] leading-tight mt-1.5">
                  Freshness &amp; heritage, one tap away
                </h3>

                <p className="text-[11px] sm:text-xs text-[#4A3F33] mt-2 leading-relaxed max-w-[230px]">
                  Get app-only deals, festival advance booking, and track your orders live.
                </p>

                {/* Official Google Play Badge */}
                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleClose}
                  className="mt-3.5 inline-flex items-center gap-2.5 rounded-xl bg-[#111111] hover:bg-[#222222] text-white px-4 py-2 shadow-md transition"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                    <path
                      fill="#4285F4"
                      d="M3.6 2.3C3.2 2.7 3 3.3 3 4.1v15.8c0 .8.2 1.4.6 1.8l.1.1 8.9-8.9v-.2L3.7 2.2l-.1.1z"
                    />
                    <path
                      fill="#34A853"
                      d="M15.6 15l-3-3v-.2l3-3 .1.1 3.5 2c1 .6 1 1.5 0 2.1l-3.5 2-.1 0z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M15.7 15l-3.1-3.1-8.9 8.9c.3.3.9.4 1.5 0l10.5-5.8z"
                    />
                    <path
                      fill="#EA4335"
                      d="M15.7 8.9L5.2 3.1C4.6 2.7 4 2.8 3.7 3.1l8.9 8.9 3.1-3.1z"
                    />
                  </svg>
                  <div className="text-left leading-none">
                    <span className="block text-[8px] uppercase tracking-wider text-gray-300">
                      GET IT ON
                    </span>
                    <span className="block text-sm font-bold tracking-tight mt-0.5">
                      Google Play
                    </span>
                  </div>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom White CTA Area */}
          <div className="bg-white px-5 py-4 sm:px-7 sm:py-5 text-center">
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleClose}
              className="block w-full rounded-xl bg-[#960303] hover:bg-[#7A0202] text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider py-3.5 shadow-sm transition"
            >
              Download The App Now
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
