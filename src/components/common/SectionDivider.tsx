import React from "react";

interface SectionDividerProps {
  className?: string;
}

export default function SectionDivider({ className = "" }: SectionDividerProps) {
  return (
    <div
      className={`flex items-center justify-center py-1 select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <svg
        width="160"
        height="16"
        viewBox="0 0 160 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-[#7D5329] max-w-[180px]"
      >
        <line x1="0" y1="8" x2="62" y2="8" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="80" cy="8" r="4.5" stroke="currentColor" strokeWidth="1.8" fill="none" />
        <line x1="98" y1="8" x2="160" y2="8" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </div>
  );
}
