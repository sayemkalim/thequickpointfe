"use client";

import React, { useState } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { useOutlets } from "@/hooks/useDairyData";
import {
  Phone,
  Mail,
  MapPin,
  Send,
  Building2,
  CheckCircle2,
} from "lucide-react";

export default function ContactPage() {
  const { data: outlets } = useOutlets();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    outlet: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Header */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-[#990000] uppercase tracking-widest block">
              Get In Touch
            </span>
            <h1 className="font-serif font-medium text-3xl sm:text-5xl text-[#29231F] tracking-tight leading-tight">
              Contact & Outlets
            </h1>
            <p className="text-xs sm:text-sm text-[#6F665C] max-w-xl leading-relaxed">
              Questions regarding dairy pickup or bulk orders? Reach out to our team.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Contact Info & Branches */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-7 space-y-5 shadow-xs">
                <h2 className="font-serif font-medium text-lg text-[#29231F] pb-3 border-b border-[#E8DCC8]">
                  Customer Support
                </h2>

                <div className="space-y-4 text-xs">
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-xs uppercase tracking-wider text-[#29231F]">Direct Line</p>
                      <p className="font-serif font-medium text-sm text-[#29231F] mt-0.5">+91 94310 98765</p>
                      <p className="text-[11px] text-[#6F665C]">Daily: 06:00 AM – 09:00 PM</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-xs uppercase tracking-wider text-[#29231F]">Email Support</p>
                      <p className="font-serif font-medium text-sm text-[#29231F] mt-0.5">support@quickpointdairy.in</p>
                      <p className="text-[11px] text-[#6F665C]">Inquiries resolved within 24 hours</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-xs uppercase tracking-wider text-[#29231F]">Head Office</p>
                      <p className="text-[#6F665C] mt-0.5 leading-relaxed">
                        Fraser Road, Dak Bungalow, Patna, Bihar — 800001
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Outlet Network Preview */}
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-7 space-y-4 shadow-xs">
                <div className="flex items-center gap-2 pb-3 border-b border-[#E8DCC8]">
                  <Building2 className="w-4 h-4 text-[#990000]" />
                  <h3 className="font-serif font-medium text-base text-[#29231F]">
                    Bihar Branch Network
                  </h3>
                </div>

                <div className="space-y-2.5 text-xs">
                  {outlets && outlets.length > 0 ? (
                    outlets.slice(0, 4).map((outlet) => (
                      <div
                        key={outlet._id}
                        className="p-3.5 rounded-2xl bg-[#F5EBD8]/50 border border-[#E8DCC8]"
                      >
                        <p className="font-serif font-medium text-sm text-[#29231F]">{outlet.name}</p>
                        <p className="text-[#6F665C] text-[11px] mt-0.5">
                          {outlet.address?.street}, {outlet.address?.city}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="space-y-2 text-[#6F665C]">
                      <div className="p-3.5 rounded-2xl bg-[#F5EBD8]/50 border border-[#E8DCC8]">
                        <p className="font-serif font-medium text-sm text-[#29231F]">Patna — Bailey Road</p>
                        <p className="text-[11px] text-[#6F665C]">Near Saguna More, Bailey Road, Patna</p>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#F5EBD8]/50 border border-[#E8DCC8]">
                        <p className="font-serif font-medium text-sm text-[#29231F]">Patna — Kankarbagh</p>
                        <p className="text-[11px] text-[#6F665C]">Main Road, Kankarbagh, Patna</p>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#F5EBD8]/50 border border-[#E8DCC8]">
                        <p className="font-serif font-medium text-sm text-[#29231F]">Muzaffarpur & Gaya</p>
                        <p className="text-[11px] text-[#6F665C]">Regional cold storage fulfillment centers</p>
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
                  <h2 className="font-serif font-medium text-2xl text-[#29231F]">
                    Send us a Message
                  </h2>
                  <p className="text-xs text-[#6F665C]">
                    Leave your inquiry and our support representative will get back to you promptly.
                  </p>
                </div>

                {submitted ? (
                  <div className="p-8 text-center space-y-3 rounded-2xl bg-[#FFF4B8]/40 border border-[#E8DCC8]">
                    <div className="w-12 h-12 rounded-full bg-[#FFFCF5] border border-[#E8DCC8] flex items-center justify-center mx-auto text-emerald-600">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h3 className="font-serif font-medium text-xl text-[#29231F]">Message Received</h3>
                    <p className="text-xs text-[#6F665C] max-w-sm mx-auto leading-relaxed">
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
                        <label className="text-xs font-semibold uppercase tracking-wider text-[#29231F]">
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
                        <label className="text-xs font-semibold uppercase tracking-wider text-[#29231F]">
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
                        <label className="text-xs font-semibold uppercase tracking-wider text-[#29231F]">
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
                        <label className="text-xs font-semibold uppercase tracking-wider text-[#29231F]">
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
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#29231F]">
                        Your Message
                      </label>
                      <textarea
                        required
                        rows={5}
                        placeholder="Inquire about dairy availability, batch purity, bulk booking, or franchise..."
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full p-3 bg-[#FFFCF5] border border-[#E8DCC8] rounded-2xl text-xs text-[#29231F] outline-none focus:border-[#990000] transition-colors leading-relaxed"
                      />
                    </div>

                    <div className="pt-2">
                      <Button
                        type="submit"
                        variant="primary"
                        size="default"
                        className="rounded-full px-8 py-3.5 text-xs font-medium gap-2 shadow-xs"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Inquiry</span>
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
