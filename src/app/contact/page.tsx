"use client";

import React, { useState } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { useOutlets } from "@/hooks/useDairyData";
import { contactApi } from "@/lib/api/endpoints";
import {
  Phone,
  Mail,
  MapPin,
  Send,
  Building2,
  CheckCircle2,
  Loader2,
} from "lucide-react";

export default function ContactPage() {
  const { data: outlets } = useOutlets();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    outlet: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanName = formData.name.trim();
    const cleanPhone = formData.phone.replace(/\D/g, "");
    const cleanEmail = formData.email.trim();
    const cleanMessage = formData.message.trim();

    if (!cleanName || cleanPhone.length < 10 || !cleanMessage) {
      setErrorMsg("Please enter your name, valid 10-digit mobile number, and message.");
      return;
    }

    const composedSubject = `[Mobile: ${cleanPhone}${
      formData.outlet.trim() ? ` | Branch: ${formData.outlet.trim()}` : ""
    }] ${cleanMessage}`;

    setSubmitting(true);
    try {
      const res = await contactApi.submit({
        name: cleanName,
        email: cleanEmail || `${cleanPhone}@customer.thequickpoint.com`,
        subject: composedSubject,
      });
      if (!res?.success) {
        throw new Error(res?.message || "Failed to send inquiry.");
      }
      setSubmitted(true);
      setFormData({
        name: "",
        phone: "",
        email: "",
        outlet: "",
        message: "",
      });
    } catch (err: any) {
      setErrorMsg(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to send message right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
      <Header />

      <main className="grow py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Header */}
          <div className="space-y-2">
            <span className="text-[13px] font-semibold text-[#990000] uppercase tracking-widest block">
              Get In Touch
            </span>
            <h1 className="font-sans font-bold text-3xl sm:text-5xl text-black tracking-tight leading-tight">
              Contact & Stores
            </h1>
            <p className="text-xs sm:text-sm text-[#1A1A1A] max-w-xl leading-relaxed">
              Questions regarding dairy pickup or bulk orders? Reach out to our team.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Contact Info & Branches */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-7 space-y-5 shadow-xs">
                <h2 className="font-sans font-bold text-lg text-black pb-3 border-b border-[#E8DCC8]">
                  Customer Support
                </h2>

                <div className="space-y-4 text-xs">
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-xs uppercase tracking-wider text-black">Direct Line</p>
                      <p className="font-sans font-bold text-sm text-black mt-0.5">+91 94707 70350</p>
                      <p className="text-[13px] text-[#1A1A1A]">Daily: 06:00 AM – 09:00 PM</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-xs uppercase tracking-wider text-black">Email Support</p>
                      <p className="font-sans font-bold text-sm text-black mt-0.5">thequickpointbarbigha@gmail.com</p>
                      <p className="text-[13px] text-[#1A1A1A]">Inquiries resolved within 24 hours</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-xs uppercase tracking-wider text-black">Head Office</p>
                      <p className="text-[#1A1A1A] mt-0.5 leading-relaxed">
                        Behind HDFC Bank Barbigha, Dist.- Sheikhpura (Bihar) 811101
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Outlet Network Preview */}
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-7 space-y-4 shadow-xs">
                <div className="flex items-center gap-2 pb-3 border-b border-[#E8DCC8]">
                  <Building2 className="w-4 h-4 text-[#990000]" />
                  <h3 className="font-sans font-bold text-base text-black">
                    Bihar Branch Network
                  </h3>
                </div>

                <div className="space-y-2.5 text-xs">
                  {outlets && outlets.length > 0 ? (
                    outlets.slice(0, 4).map((outlet) => (
                      <div
                        key={outlet._id}
                        className="p-3.5 rounded-2xl bg-[#F6EBD9]/50 border border-[#E8DCC8]"
                      >
                        <p className="font-sans font-bold text-sm text-black">{outlet.name}</p>
                        <p className="text-[#1A1A1A] text-[13px] mt-0.5">
                          {outlet.address?.street}, {outlet.address?.city}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="space-y-2 text-[#1A1A1A]">
                      <div className="p-3.5 rounded-2xl bg-[#F6EBD9]/50 border border-[#E8DCC8]">
                        <p className="font-sans font-bold text-sm text-black">Patna — Bailey Road</p>
                        <p className="text-[13px] text-[#1A1A1A]">Near Saguna More, Bailey Road, Patna</p>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#F6EBD9]/50 border border-[#E8DCC8]">
                        <p className="font-sans font-bold text-sm text-black">Patna — Kankarbagh</p>
                        <p className="text-[13px] text-[#1A1A1A]">Main Road, Kankarbagh, Patna</p>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#F6EBD9]/50 border border-[#E8DCC8]">
                        <p className="font-sans font-bold text-sm text-black">Muzaffarpur & Gaya</p>
                        <p className="text-[13px] text-[#1A1A1A]">Regional cold storage fulfillment centers</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Message Form */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-7 sm:p-9 shadow-xs space-y-6">
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-2xl text-black">
                    Send us a Message
                  </h2>
                  <p className="text-xs text-[#1A1A1A]">
                    Leave your inquiry and our support representative will get back to you promptly.
                  </p>
                </div>

                {submitted ? (
                  <div className="p-8 text-center space-y-3 rounded-2xl bg-[#FFF4B8]/40 border border-[#E8DCC8]">
                    <div className="w-12 h-12 rounded-full bg-[#FFFCF5] border border-[#E8DCC8] flex items-center justify-center mx-auto text-emerald-600">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h3 className="font-sans font-bold text-xl text-black">Message Received</h3>
                    <p className="text-xs text-[#1A1A1A] max-w-sm mx-auto leading-relaxed">
                      Thank you for contacting QuickPoint Dairy. Our team will review your note and call or email you shortly.
                    </p>
                    <div className="pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSubmitted(false)}
                        className="rounded-full px-6 text-xs"
                      >
                        Send Another Note
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-black">
                          Your Name
                        </label>
                        <Input
                          type="text"
                          required
                          placeholder="Your full name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="bg-[#FFFCF5] border-[#E8DCC8] rounded-xl text-xs h-10"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-black">
                          Mobile Number
                        </label>
                        <Input
                          type="tel"
                          required
                          placeholder="10-digit mobile"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="bg-[#FFFCF5] border-[#E8DCC8] rounded-xl text-xs h-10 font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-black">
                          Email Address
                        </label>
                        <Input
                          type="email"
                          placeholder="name@example.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="bg-[#FFFCF5] border-[#E8DCC8] rounded-xl text-xs h-10"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider text-black">
                          Preferred Branch (Optional)
                        </label>
                        <Input
                          type="text"
                          placeholder="e.g. Bailey Road, Patna"
                          value={formData.outlet}
                          onChange={(e) => setFormData({ ...formData, outlet: e.target.value })}
                          className="bg-[#FFFCF5] border-[#E8DCC8] rounded-xl text-xs h-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-black">
                        Your Message
                      </label>
                      <textarea
                        required
                        rows={5}
                        placeholder="Inquire about dairy availability, batch purity, bulk booking, or franchise..."
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full p-3 bg-[#FFFCF5] border border-[#E8DCC8] rounded-2xl text-xs text-black outline-none focus:border-[#990000] transition-colors leading-relaxed"
                      />
                    </div>

                    {errorMsg && (
                      <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                        {errorMsg}
                      </p>
                    )}

                    <div className="pt-2">
                      <Button
                        type="submit"
                        variant="primary"
                        size="default"
                        disabled={submitting}
                        className="rounded-full px-8 py-3.5 text-xs font-medium gap-2 shadow-xs"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>Send Inquiry</span>
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
