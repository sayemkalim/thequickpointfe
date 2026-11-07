"use client";

import React from "react";
import Link from "next/link";

interface CheckoutStepsProps {
  currentStep: "bag" | "address" | "payment";
}

export default function CheckoutSteps({ currentStep }: CheckoutStepsProps) {
  const isBagActive = currentStep === "bag";
  const isAddressActive = currentStep === "address";
  const isPaymentActive = currentStep === "payment";

  const isBagCompleted = currentStep === "address" || currentStep === "payment";
  const isAddressCompleted = currentStep === "payment";

  return (
    <nav aria-label="Checkout Progress" className="flex items-center justify-center select-none py-1">
      <ol className="flex items-center text-[12px] sm:text-[13px] font-bold tracking-[0.25em] uppercase font-sans">
        {/* Step 1: BAG */}
        <li className="flex items-center">
          {isBagActive ? (
            <span className="text-[#8b1e1e] border-b-2 border-[#8b1e1e] pb-1 font-bold">
              BAG
            </span>
          ) : isBagCompleted ? (
            <Link
              href="/cart"
              className="text-[#8b1e1e] hover:underline transition-colors font-bold"
            >
              BAG
            </Link>
          ) : (
            <span className="text-black font-bold">BAG</span>
          )}
        </li>

        {/* Dashed Connector 1 */}
        <li
          aria-hidden="true"
          className="w-10 sm:w-16 border-b border-dashed border-black mx-2.5 sm:mx-3.5"
        />

        {/* Step 2: ADDRESS */}
        <li className="flex items-center">
          {isAddressActive ? (
            <span className="text-[#8b1e1e] border-b-2 border-[#8b1e1e] pb-1 font-bold">
              ADDRESS
            </span>
          ) : isAddressCompleted ? (
            <span className="text-[#8b1e1e] font-bold">ADDRESS</span>
          ) : (
            <span className="text-black font-bold">ADDRESS</span>
          )}
        </li>

        {/* Dashed Connector 2 */}
        <li
          aria-hidden="true"
          className="w-10 sm:w-16 border-b border-dashed border-black mx-2.5 sm:mx-3.5"
        />

        {/* Step 3: PAYMENT */}
        <li className="flex items-center">
          {isPaymentActive ? (
            <span className="text-[#8b1e1e] border-b-2 border-[#8b1e1e] pb-1 font-bold">
              PAYMENT
            </span>
          ) : (
            <span className="text-black font-bold">PAYMENT</span>
          )}
        </li>
      </ol>
    </nav>
  );
}

