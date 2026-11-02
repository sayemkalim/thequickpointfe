"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/ui/dialog";
import { authApi } from "@/lib/api/endpoints";
import { useAuthStore } from "@/store/useAuthStore";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { ArrowRight, ShieldCheck, CheckCircle2, AlertCircle } from "lucide-react";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function LoginModal({
  isOpen,
  onClose,
  onSuccess,
}: LoginModalProps) {
  const { login } = useAuthStore();

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setStep("phone");
      setOtp("");
      setErrorMessage(null);
      setSuccessMessage(null);
      setTimer(60);
      setCanResend(false);
    }
  }, [isOpen]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === "otp" && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [step, timer]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanPhone = phoneNumber.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.sendOtp(cleanPhone);
      if (res.success) {
        setStep("otp");
        setTimer(60);
        setCanResend(false);
        setSuccessMessage("OTP sent successfully to your mobile.");
      } else {
        setErrorMessage(res.message || "Failed to send OTP. Please try again.");
      }
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(error.message || "Failed to send OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanPhone = phoneNumber.replace(/\D/g, "");
    const cleanOtp = otp.trim();

    if (cleanOtp.length < 4) {
      setErrorMessage("Please enter the complete OTP.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.verifyOtp(cleanPhone, cleanOtp, name.trim() || undefined);
      if (res.success && res.data) {
        login(res.data.accessToken, res.data.user);
        onClose();
        onSuccess?.();
      } else {
        setErrorMessage(res.message || "Invalid OTP. Please try again.");
      }
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(error.message || "Verification failed. Please check the OTP.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const cleanPhone = phoneNumber.replace(/\D/g, "");
      const res = await authApi.sendOtp(cleanPhone);
      if (res.success) {
        setTimer(60);
        setCanResend(false);
        setSuccessMessage("A fresh OTP has been sent.");
      }
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(error.message || "Failed to resend OTP");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md w-full rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-8 shadow-xl">
        <DialogHeader className="text-center space-y-2">
          {/* Artisanal Seal Emblem */}
          <div className="w-13 h-13 rounded-full border border-[#C5A88B] bg-[#FAF5ED] p-1 flex items-center justify-center mx-auto shadow-2xs">
            <svg
              viewBox="0 0 100 100"
              className="w-9 h-9 text-[#29231F]"
              fill="currentColor"
            >
              <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2" />
              <path d="M50 20 C42 30 35 42 42 56 C45 62 50 66 50 78 C50 66 55 62 58 56 C65 42 58 30 50 20 Z" fill="#990000" opacity="0.95" />
              <circle cx="50" cy="36" r="3" fill="#FFF4B8" />
              <path d="M38 45 C32 48 30 55 35 60 C38 60 41 57 40 52 Z" fill="#29231F" />
              <path d="M62 45 C68 48 70 55 65 60 C62 60 59 57 60 52 Z" fill="#29231F" />
            </svg>
          </div>

          <span className="text-[10px] uppercase font-semibold tracking-[0.25em] text-[#6F665C] block">
            QUICKPOINT • MEMBER ACCESS
          </span>

          <DialogTitle className="font-serif font-medium text-2xl sm:text-3xl text-[#29231F] tracking-tight">
            {step === "phone" ? "Sign In with Mobile" : "Verification Code"}
          </DialogTitle>
          <DialogDescription className="text-xs text-[#6F665C] leading-relaxed max-w-xs mx-auto">
            {step === "phone"
              ? "Enter your 10-digit mobile number to receive a secure one-time passcode."
              : `Enter the code sent via SMS to +91 ${phoneNumber.slice(-10)}.`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-3">
          {/* Notifications */}
          {errorMessage && (
            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Step 1: Mobile Number */}
          {step === "phone" ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#29231F] block">
                  Mobile Number
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-xs font-medium text-[#6F665C]">
                    +91
                  </span>
                  <Input
                    type="tel"
                    maxLength={10}
                    placeholder="9876543210"
                    value={phoneNumber}
                    onChange={(e) =>
                      setPhoneNumber(e.target.value.replace(/\D/g, ""))
                    }
                    className="pl-12 text-sm h-11 bg-[#FFFCF5] border-[#E8DCC8] rounded-xl font-mono focus:border-[#990000]"
                    required
                    autoFocus
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="default"
                className="w-full font-medium gap-2 rounded-full h-11 text-xs shadow-xs uppercase tracking-wider"
                disabled={isLoading || phoneNumber.length < 10}
              >
                {isLoading ? "Sending OTP..." : "Continue"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          ) : (
            /* Step 2: OTP Verification */
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#29231F] block">
                  6-Digit Passcode
                </label>
                <Input
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="text-center text-xl font-mono tracking-widest h-12 font-semibold bg-[#FFFCF5] border-[#E8DCC8] rounded-xl focus:border-[#990000]"
                  required
                  autoFocus
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#29231F] block">
                  Your Name (Optional)
                </label>
                <Input
                  type="text"
                  placeholder="e.g. Anand Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 text-xs bg-[#FFFCF5] border-[#E8DCC8] rounded-xl focus:border-[#990000]"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="default"
                className="w-full font-medium gap-2 rounded-full h-11 text-xs shadow-xs uppercase tracking-wider"
                disabled={isLoading || otp.length < 4}
              >
                {isLoading ? "Verifying..." : "Verify & Sign In"}
                <ArrowRight className="w-4 h-4" />
              </Button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep("phone");
                    setOtp("");
                  }}
                  className="text-[#6F665C] hover:text-[#29231F] cursor-pointer"
                >
                  Change Number
                </button>

                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="text-[#990000] font-semibold hover:underline cursor-pointer"
                    disabled={isLoading}
                  >
                    Resend OTP
                  </button>
                ) : (
                  <span className="text-[#6F665C]">
                    Resend in {timer}s
                  </span>
                )}
              </div>
            </form>
          )}

          <div className="pt-3 border-t border-[#E8DCC8] text-[11px] text-[#6F665C] text-center flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#990000]" />
            <span>Encrypted passwordless mobile authentication</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
