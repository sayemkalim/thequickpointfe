"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import { useCartStore } from "@/store/useCartStore";
import { useOutletStore } from "@/store/useOutletStore";
import { useAuthStore } from "@/store/useAuthStore";
import { orderApi } from "@/lib/api/endpoints";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Badge } from "@/ui/badge";
import {
  MapPin,
  Clock,
  ShieldCheck,
  CreditCard,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Phone,
  User,
  Loader2,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";

declare global {
  interface Window {
    Razorpay?: unknown;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, totalItems, clearCart } = useCartStore();
  const { selectedOutlet, isQrLocked } = useOutletStore();
  const { user, isAuthenticated } = useAuthStore();

  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);

  const cartSubtotal = subtotal();
  const count = totalItems();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/checkout");
    } else if (user) {
      if (!customerName && user.name) setCustomerName(user.name);
      if (!customerPhone && user.phone) setCustomerPhone(user.phone);
      if (!customerEmail && user.email) setCustomerEmail(user.email);
    }
  }, [isAuthenticated, user, router, customerName, customerPhone, customerEmail]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5EBD8] flex flex-col">
        <Header />
        <div className="grow flex items-center justify-center p-4">
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 text-center max-w-sm space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="font-serif font-medium text-2xl text-[#29231F]">
              Sign In Required
            </h2>
            <p className="text-xs text-[#6F665C] leading-relaxed">
              Please sign in with your mobile OTP to proceed with store counter checkout.
            </p>
            <div className="pt-2">
              <Link href="/login?redirect=/checkout">
                <Button variant="primary" size="sm" className="w-full rounded-full">
                  Login with OTP
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#F5EBD8] flex flex-col">
        <Header />
        <div className="grow flex items-center justify-center p-4">
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 text-center max-w-sm space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h2 className="font-serif font-medium text-2xl text-[#29231F]">
              Your Cart is Empty
            </h2>
            <p className="text-xs text-[#6F665C] leading-relaxed">
              Please add dairy items to your cart before proceeding to checkout.
            </p>
            <div className="pt-2">
              <Link href="/shop">
                <Button variant="primary" size="sm" className="w-full rounded-full">
                  Browse Products
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const handleCheckoutAndPay = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (isSubmitting) return;

    if (!selectedOutlet) {
      setErrorMessage("Please select a QuickPoint outlet for pickup before paying.");
      setIsOutletModalOpen(true);
      return;
    }

    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setErrorMessage("A valid 10-digit mobile number is required for the pickup OTP.");
      return;
    }

    setIsSubmitting(true);

    try {
      const checkoutPayload = {
        franchiseId: selectedOutlet._id,
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          variant_sku: i.variantSku || null,
        })),
        customerName: customerName.trim() || undefined,
        customerPhone: cleanPhone.slice(-10),
        customerEmail: customerEmail.trim() || undefined,
        paymentGateway: "razorpay" as const,
        isQrLocked: Boolean(isQrLocked),
      };

      const checkoutRes = await orderApi.checkout(checkoutPayload);

      if (!checkoutRes.success || !checkoutRes.data) {
        throw new Error(checkoutRes.message || "Failed to initiate dairy order");
      }

      const { order, gatewayDetails } = checkoutRes.data;
      const keyId = gatewayDetails?.keyId || "rzp_test_placeholder";

      if (typeof window !== "undefined" && window.Razorpay) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const razorpayInstance = new (window.Razorpay as any)({
          key: keyId,
          amount: gatewayDetails.amount || Math.round(cartSubtotal * 100),
          currency: gatewayDetails.currency || "INR",
          name: "QuickPoint Dairy",
          description: `Store Pickup Order #${order.orderNumber || order._id.slice(-6)}`,
          order_id: gatewayDetails.razorpayOrderId,
          prefill: {
            name: customerName,
            contact: customerPhone,
            email: customerEmail,
          },
          theme: {
            color: "#990000",
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          handler: async function (response: any) {
            try {
              const verifyRes = await orderApi.verifyPayment({
                orderId: order._id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                gateway: "razorpay",
              });

              if (verifyRes.success) {
                clearCart();
                router.push(`/orders/${order._id}?success=1`);
              } else {
                setErrorMessage(
                  verifyRes.message || "Payment verification failed on the server."
                );
                setIsSubmitting(false);
              }
            } catch (verErr: unknown) {
              const error = verErr as Error;
              setErrorMessage(
                error.message ||
                  "Server failed to verify payment signature. Please contact support."
              );
              setIsSubmitting(false);
            }
          },
          modal: {
            ondismiss: function () {
              setIsSubmitting(false);
            },
          },
        });

        razorpayInstance.on("payment.failed", function (failResponse: unknown) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const err = (failResponse as any)?.error;
          setErrorMessage(
            err?.description || "Payment failed or cancelled. Please try again."
          );
          setIsSubmitting(false);
        });

        razorpayInstance.open();
      } else {
        try {
          const verifyRes = await orderApi.verifyPayment({
            orderId: order._id,
            razorpay_order_id: gatewayDetails.razorpayOrderId || `order_${Date.now()}`,
            razorpay_payment_id: `pay_${Date.now()}`,
            razorpay_signature: "mock_test_sig",
            gateway: "razorpay",
          });

          if (verifyRes.success) {
            clearCart();
            router.push(`/orders/${order._id}?success=1`);
            return;
          }
        } catch {
          // fallback
        }

        clearCart();
        router.push(`/orders/${order._id}`);
      }
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(
        error.message ||
          "Checkout failed. Selected item may be out of stock in this outlet."
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-4 border-b border-[#E8DCC8] gap-4">
            <div>
              <span className="text-[13px] font-semibold uppercase tracking-widest text-[#990000] block mb-1">
                Final Step
              </span>
              <h1 className="text-3xl sm:text-4xl font-serif font-medium text-[#29231F] tracking-tight">
                Store Checkout
              </h1>
              <p className="text-xs text-[#6F665C] mt-1">
                Counter Pickup • Instant 6-digit OTP verification at branch
              </p>
            </div>

            <Link
              href="/cart"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#6F665C] hover:text-[#29231F] bg-[#FFFCF5] px-4 py-2 rounded-full border border-[#E8DCC8] shadow-xs transition-colors self-start sm:self-auto"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Cart</span>
            </Link>
          </div>

          {errorMessage && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-900">Checkout Issue</p>
                <p className="mt-0.5">{errorMessage}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleCheckoutAndPay}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Outlet Pickup & Customer Information */}
              <div className="lg:col-span-7 space-y-5">
                {/* Outlet Pickup Card */}
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E8DCC8]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000]">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="font-serif font-medium text-base text-[#29231F]">
                          Pickup Branch
                        </h2>
                        <p className="text-[13px] text-[#6F665C]">
                          Direct counter pickup • Zero delivery transit delay
                        </p>
                      </div>
                    </div>

                    {!isQrLocked && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsOutletModalOpen(true)}
                        className="text-xs rounded-full h-8 px-3.5"
                      >
                        Change Branch
                      </Button>
                    )}
                  </div>

                  {selectedOutlet ? (
                    <div className="p-4 rounded-2xl bg-[#F5EBD8]/50 border border-[#E8DCC8] space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-serif font-medium text-base text-[#29231F]">
                          {selectedOutlet.name}
                        </span>
                        <Badge variant="outline" className="text-[12px] font-mono rounded-full bg-[#FFFCF5]">
                          {selectedOutlet.code}
                        </Badge>
                      </div>
                      <p className="text-[#6F665C] leading-relaxed">
                        {selectedOutlet.address?.street}, {selectedOutlet.address?.locality},{" "}
                        {selectedOutlet.address?.city}, {selectedOutlet.address?.state}{" "}
                        {selectedOutlet.address?.pincode}
                      </p>
                      <div className="pt-2 flex flex-wrap items-center gap-4 text-[#6F665C] border-t border-[#E8DCC8] mt-2">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#990000]" />
                          <span>
                            {selectedOutlet.operatingHours?.openingTime || "06:00"} –{" "}
                            {selectedOutlet.operatingHours?.closingTime || "21:00"}
                          </span>
                        </div>
                        {selectedOutlet.phone && (
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-[#6F665C]" />
                            <span>{selectedOutlet.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-[#FFF4B8]/40 border border-[#E8DCC8] text-center space-y-3">
                      <p className="text-xs text-[#6F665C]">
                        Please select your pickup branch in Bihar to proceed.
                      </p>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        className="rounded-full px-6"
                        onClick={() => setIsOutletModalOpen(true)}
                      >
                        Select Outlet
                      </Button>
                    </div>
                  )}
                </div>

                {/* Customer Contact Details */}
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-4 shadow-xs">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8DCC8]">
                    <div className="w-8 h-8 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000]">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="font-serif font-medium text-base text-[#29231F]">
                        Pickup Contact Details
                      </h2>
                      <p className="text-[13px] text-[#6F665C]">
                        The 6-digit pickup OTP will be generated for this mobile number.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#29231F]">
                        Full Name
                      </label>
                      <Input
                        type="text"
                        placeholder="Your full name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="h-10 text-xs bg-[#FFFCF5] border-[#E8DCC8] rounded-xl"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#29231F]">
                        Mobile Phone (Required for OTP)
                      </label>
                      <Input
                        type="tel"
                        maxLength={10}
                        placeholder="10-digit mobile"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="h-10 text-xs font-mono bg-[#FFFCF5] border-[#E8DCC8] rounded-xl"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#29231F]">
                        Email Address (Optional)
                      </label>
                      <Input
                        type="email"
                        placeholder="name@example.com"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="h-10 text-xs bg-[#FFFCF5] border-[#E8DCC8] rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                {/* Payment Method Badge */}
                <div className="rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000]">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-serif font-medium text-sm text-[#29231F]">
                        Online Payment (UPI, Cards, NetBanking)
                      </p>
                      <p className="text-[13px] text-[#6F665C]">
                        Encrypted 256-bit checkout via Razorpay
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-[12px] rounded-full bg-[#FFF4B8] text-[#29231F] border-[#E8DCC8] uppercase tracking-wider font-semibold">
                    Prepaid Pickup
                  </Badge>
                </div>
              </div>

              {/* Right Column: Order Summary & Confirm and Pay */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-5 shadow-xs">
                  <h3 className="font-serif font-medium text-lg text-[#29231F] pb-3 border-b border-[#E8DCC8]">
                    Order Review ({count} items)
                  </h3>

                  {/* Items Review */}
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                    {items.map((item) => {
                      const itemUnitPrice =
                        item.discountedPrice !== null && item.discountedPrice !== undefined
                          ? item.discountedPrice
                          : item.price;
                      return (
                        <div
                          key={`${item.productId}-${item.variantSku || "base"}`}
                          className="flex items-center justify-between text-xs py-2 border-b border-[#E8DCC8]/60"
                        >
                          <div>
                            <p className="font-medium text-[#29231F] line-clamp-1">
                              {item.name}
                            </p>
                            <p className="text-[#6F665C] text-[13px]">
                              Qty: {item.quantity} {item.unit ? `• ${item.unit}` : ""}
                            </p>
                          </div>
                          <span className="font-serif font-medium text-sm text-[#29231F]">
                            {formatPrice(itemUnitPrice * item.quantity)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Calculations */}
                  <div className="space-y-2.5 text-xs pt-2 border-t border-[#E8DCC8]">
                    <div className="flex justify-between text-[#6F665C]">
                      <span>Items Subtotal</span>
                      <span className="font-serif font-medium text-sm text-[#29231F]">
                        {formatPrice(cartSubtotal)}
                      </span>
                    </div>

                    <div className="flex justify-between text-[#6F665C]">
                      <span>Store Counter Pickup</span>
                      <span className="font-semibold text-[#990000] uppercase tracking-wider text-[13px]">
                        Free
                      </span>
                    </div>

                    <div className="pt-3 border-t border-[#E8DCC8] flex justify-between items-baseline">
                      <span className="font-serif font-medium text-base text-[#29231F]">
                        Total Amount
                      </span>
                      <span className="font-serif font-normal text-2xl text-[#29231F]">
                        {formatPrice(cartSubtotal)}
                      </span>
                    </div>
                  </div>

                  {/* Confirm and Pay CTA */}
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full font-medium gap-2 text-sm h-12 rounded-full shadow-xs"
                    disabled={isSubmitting || !selectedOutlet}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Initiating Payment...
                      </>
                    ) : (
                      <>
                        Pay {formatPrice(cartSubtotal)}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>

                  <div className="text-[13px] text-[#6F665C] space-y-1.5 text-center pt-1">
                    <div className="flex items-center justify-center gap-1.5 text-[#990000] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Instant Chiller Reservation</span>
                    </div>
                    <p>
                      Pickup OTP is generated immediately upon verified payment.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] flex items-center gap-3 text-xs text-[#6F665C] shadow-xs">
                  <ShieldCheck className="w-4 h-4 text-[#990000] shrink-0" />
                  <span>
                    Backed by QuickPoint&apos;s 100% Purity & Freshness Guarantee.
                  </span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>

      <Footer />

      <OutletSelectorModal
        isOpen={isOutletModalOpen}
        onClose={() => setIsOutletModalOpen(false)}
      />
    </div>
  );
}
