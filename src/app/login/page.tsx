"use client";

import React, { useState, Suspense } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { authApi, outletApi } from "@/lib/api/endpoints";
import { useAuthStore } from "@/store/useAuthStore";
import { useOutletStore } from "@/store/useOutletStore";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, Loader2, Lock } from "lucide-react";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const { login, isAuthenticated } = useAuthStore();
  const { setQrLock, selectedOutlet, isQrLocked } = useOutletStore();

  const storeTokenParam =
    searchParams.get("storeToken") ||
    (redirect.startsWith("/store/") ? redirect.replace("/store/", "").split("?")[0] : null);

  // When logging in from store QR scan, redirect back to that exact store page (/store/[token])
  const targetRedirect =
    redirect && redirect.startsWith("/store/")
      ? redirect
      : storeTokenParam
      ? `/store/${encodeURIComponent(storeTokenParam)}`
      : redirect;

  React.useEffect(() => {
    if (storeTokenParam) {
      outletApi.scanQrToken(storeTokenParam).then((res) => {
        if (res.success && res.data?.outlet) {
          setQrLock(res.data.outlet, storeTokenParam);
        }
      }).catch((e) => console.warn("Failed to lock store from token:", e));
    }
  }, [storeTokenParam, setQrLock]);

  React.useEffect(() => {
    if (isAuthenticated) {
      router.push(targetRedirect);
    }
  }, [isAuthenticated, targetRedirect, router]);

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [name, setName] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  React.useEffect(() => {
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
        const resData = (res.data || {}) as Record<string, any>;
        const isBrandNew =
          resData.isNewUser === true ||
          resData.userExists === false ||
          resData.isRegistered === false ||
          resData.registered === false;

        setIsNewUser(Boolean(isBrandNew));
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
      const res = await authApi.verifyOtp(cleanPhone, cleanOtp, isNewUser && name.trim() ? name.trim() : undefined);
      if (res.success && res.data) {
        login(res.data.accessToken, res.data.user);
        router.push(redirect);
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
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
      <Header />

      <main className="grow flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 sm:p-10 space-y-6 shadow-xs">
            {/* Header Brand */}
            <div className="text-center space-y-2">
              {isQrLocked && selectedOutlet && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[11px] font-semibold text-[#990000] mb-1">
                  <Lock className="w-3 h-3" />
                  <span>Store Locked: {selectedOutlet.name}</span>
                </div>
              )}
              <div className="flex justify-center pt-1 pb-1">
                <div className="relative h-10 sm:h-12 w-52 sm:w-60 aspect-[1024/177] shrink-0">
                  <Image
                    src="/images/logo.png"
                    alt="The Quick Point"
                    fill
                    priority
                    sizes="(max-width: 640px) 220px, 260px"
                    className="object-contain"
                  />
                </div>
              </div>

              <h1 className="font-sans font-bold text-2xl sm:text-3xl text-black tracking-tight">
                {step === "phone" ? "Sign In with Mobile" : "Verification Code"}
              </h1>
              <p className="text-xs text-[#1A1A1A] leading-relaxed max-w-xs mx-auto">
                {step === "phone"
                  ? "Enter your 10-digit mobile number to receive a secure one-time passcode."
                  : `Enter the code sent via SMS to +91 ${phoneNumber.slice(-10)}.`}
              </p>
            </div>

            {/* Error or Success notification */}
            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* Step 1: Phone Form */}
            {step === "phone" ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-black block">
                    Mobile Number
                  </label>
                  <div className="flex items-center h-12 w-full rounded-xl border border-[#E8DCC8] bg-[#FFFCF5] px-3.5 focus-within:border-[#990000] focus-within:ring-1 focus-within:ring-[#990000] transition-colors">
                    <span className="text-sm font-semibold text-black select-none shrink-0 pr-3 border-r border-[#E8DCC8] flex items-center leading-none">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={10}
                      placeholder="9876543210"
                      value={phoneNumber}
                      onChange={(e) =>
                        setPhoneNumber(e.target.value.replace(/\D/g, ""))
                      }
                      className="w-full bg-transparent pl-3 text-sm font-medium text-black placeholder:text-[#A89E92] focus:outline-hidden leading-none tracking-wide"
                      required
                      autoFocus
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="default"
                  className="w-full font-medium rounded-full h-11 text-xs shadow-xs uppercase tracking-wider flex items-center justify-center transition-all bg-[#990000] hover:bg-[#800000] text-white disabled:opacity-60 cursor-pointer"
                  disabled={isLoading || phoneNumber.length < 10}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin text-white" />
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </Button>
              </form>
            ) : (
              /* Step 2: OTP & Optional Name Form */
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-black block">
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

                {/* Only prompt name if user is genuinely a new user */}
                {isNewUser && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold uppercase tracking-wider text-black block">
                        Your Full Name
                      </label>
                      <span className="text-[11px] text-[#777777] font-normal lowercase">(optional)</span>
                    </div>
                    <Input
                      type="text"
                      placeholder="e.g. Rahul Kumar (optional)"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-11 text-sm bg-[#FFFCF5] border-[#E8DCC8] rounded-xl focus:border-[#990000]"
                    />
                    <p className="text-[11px] text-[#666666]">
                      Optional — you can also add or edit your name & email anytime from your profile.
                    </p>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="default"
                  className="w-full font-medium rounded-full h-11 text-xs shadow-xs uppercase tracking-wider flex items-center justify-center transition-all bg-[#990000] hover:bg-[#800000] text-white disabled:opacity-60 cursor-pointer"
                  disabled={isLoading || otp.length < 4}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin text-white" />
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <span>Verify & Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </Button>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("phone");
                      setOtp("");
                    }}
                    className="text-[#1A1A1A] hover:text-black cursor-pointer"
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
                    <span className="text-[#1A1A1A]">
                      Resend in {timer}s
                    </span>
                  )}
                </div>
              </form>
            )}

            <div className="pt-4 border-t border-[#E8DCC8] text-[13px] text-[#1A1A1A] text-center flex items-center justify-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#990000]" />
              <span>Passwordless encrypted SMS authentication</span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F6EBD9] flex items-center justify-center text-xs text-[#1A1A1A]">
          Loading member portal...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
