"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/ui/button";
import {
  ShieldCheck,
  HeartHandshake,
  MapPin,
  ArrowRight,
  Milk,
  Flame,
  PackageCheck,
  Snowflake,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
      <Header />

      <main className="grow py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="space-y-4">
            <span className="text-[13px] font-bold text-[#990000] uppercase tracking-widest block text-center sm:text-left">
              About Us
            </span>
            <div className="space-y-1.5 text-center sm:text-left">
              <h1 className="font-sans font-bold text-3xl sm:text-5xl text-black tracking-tight leading-tight">
                विश्वास, पारदर्शिता और परंपरा
              </h1>
              <p className="text-lg sm:text-2xl font-serif font-bold text-[#800000]">
                यही है &apos;द क्विक पॉइंट&apos; की नींव
              </p>
            </div>

            <div className="space-y-3.5 text-sm sm:text-base text-[#2E2822] leading-relaxed max-w-3xl pt-2">
              <p className="text-justify [text-align:justify] [text-justify:inter-word] [text-align-last:left]">
                आज के इस दौर में जब हर चीज़ मशीनों की तेज़ रफ़्तार और मिलावट की भेंट चढ़ रही है, &apos;द क्विक पॉइंट&apos; आपके लिए लेकर आया है वही पुराना, शुद्ध और असली देसी स्वाद - जिसमें गाँव की मिट्टी का अपनापन और माँ के हाथों जैसा प्यार घुला है।
              </p>
              <p className="text-justify [text-align:justify] [text-justify:inter-word] [text-align-last:left]">
                &apos;द क्विक पॉइंट&apos; के डेयरी उत्पादों की शुरुआत एक बेहद सरल सोच के साथ हुई, शहरों और घरों तक फिर से वही असली, शुद्ध और सोंधा स्वाद पहुँचाना, जो कभी हर गाँव के आँगन की पहचान हुआ करता था।
              </p>
              <p className="text-justify [text-align:justify] [text-justify:inter-word] [text-align-last:left]">
                आज बाज़ार में पैकेटबंद और मशीनों से बनी चीज़ों की भीड़ में असली स्वाद कहीं खो सा गया है। बिहार के बरबीघा (शेखपुरा) की धरती से जुड़ी हमारी यह पहल इस दूरी को मिटाने का एक छोटा सा प्रयास है। हमारे लिए डेयरी उत्पाद बनाना केवल एक व्यवसाय नहीं, बल्कि अपनी जड़ों से जुड़े रहने और ग्रामीण परिवारों को आगे बढ़ाने का ज़रिया है।
              </p>
              <p className="font-medium text-black text-justify [text-align:justify] [text-justify:inter-word] [text-align-last:left]">
                हमारा विश्वास है कि जब कोई चीज़ पूरे धैर्य, स्वच्छता और सच्चे मन से बनाई जाती है, तो उसका स्वाद और असर दोनों अलग होते हैं। हमारा हर उत्पाद इसी विश्वास, पारदर्शिता और परंपरा को आगे बढ़ाने का हमारा वादा है।
              </p>
            </div>
          </div>

          {/* Hero Banner Image */}
          <div className="relative aspect-16/9 rounded-3xl overflow-hidden border border-[#E8DCC8] bg-[#FFFCF5] p-3 shadow-xs">
            <div className="relative w-full h-full rounded-2xl overflow-hidden">
              <Image
                src="/images/hero-dairy.jpg"
                alt="QuickPoint Dairy Farm"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>

          {/* Pillars: Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-7 sm:p-8 space-y-3.5 shadow-xs hover:border-[#990000]/50 transition-colors">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center shadow-xs">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h2 className="font-sans font-bold text-xl text-black leading-snug">
                1. पशुपालकों से सीधा और पारदर्शी जुड़ाव
              </h2>
              <p className="text-sm text-[#3E332A] leading-relaxed text-justify [text-align:justify] [text-justify:inter-word] [text-align-last:left]">
                अच्छा स्वाद हमेशा अच्छे स्रोत से शुरू होता है। हम सीधे स्थानीय गाँवों के उन किसानों व पशुपालकों से ताज़ा दूध लेते हैं जो अपने पशुओं को प्राकृतिक चारा खिलाते हैं और बिना किसी केमिकल या हार्मोन के उनकी देखभाल करते हैं। शुद्धता की सही परख के साथ उन्हें मिलता है अपनी मेहनत का पूरा और पारदर्शी मूल्य।
              </p>
            </div>

            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-7 sm:p-8 space-y-3.5 shadow-xs hover:border-[#990000]/50 transition-colors">
              <div className="w-11 h-11 rounded-2xl bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center shadow-xs">
                <Flame className="w-5 h-5" />
              </div>
              <h2 className="font-sans font-bold text-xl text-black leading-snug">
                2. देसी हुनर और हर दिन की शुद्ध ताज़गी
              </h2>
              <p className="text-sm text-[#3E332A] leading-relaxed text-justify [text-align:justify] [text-justify:inter-word] [text-align-last:left]">
                गाँव से आए इस शुद्ध दूध को असली स्वाद देने का काम हमारी कुशल गृहिणियों के हाथों में होता है। बिना किसी मशीन या गैस के, लकड़ी की धीमी आँच पर पकाकर और मिट्टी के मटके व कुल्हड़ में जमाकर हम हर दिन ताज़ा, गाढ़ा दही और बिना मिलावट वाला नरम मलाई पनीर तैयार करते हैं।
              </p>
            </div>
          </div>

          {/* 3 Core Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
            <div className="rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-4 sm:p-5 space-y-2 shadow-xs hover:border-[#990000]/40 transition-colors">
              <div className="w-10 h-10 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center mx-auto shadow-xs">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-sans font-bold text-sm sm:text-base text-black text-center">
                1. मिलावट-मुक्त ताज़गी
              </h3>
              <p className="text-xs sm:text-[13px] text-[#3E332A] leading-snug sm:leading-normal text-justify [text-align:justify] [text-justify:inter-word] [text-align-last:left]">
                किसी भी केमिकल या मिलावट के बिना तैयार हर उत्पाद आप तक पहुँचाता है केवल शुद्ध और प्राकृतिक स्वाद।
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-4 sm:p-5 space-y-2 shadow-xs hover:border-[#990000]/40 transition-colors">
              <div className="w-10 h-10 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center mx-auto shadow-xs">
                <PackageCheck className="w-5 h-5" />
              </div>
              <h3 className="font-sans font-bold text-sm sm:text-base text-black text-center">
                2. स्वच्छ और सुरक्षित पैकिंग
              </h3>
              <p className="text-xs sm:text-[13px] text-[#3E332A] leading-snug sm:leading-normal text-justify [text-align:justify] [text-justify:inter-word] [text-align-last:left]">
                पूरी साफ़-सफ़ाई के साथ मिट्टी के मटकों और कुल्हड़ को सुरक्षित रूप से पैक किया जाता है।
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-4 sm:p-5 space-y-2 shadow-xs hover:border-[#990000]/40 transition-colors">
              <div className="w-10 h-10 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center mx-auto shadow-xs">
                <Snowflake className="w-5 h-5" />
              </div>
              <h3 className="font-sans font-bold text-sm sm:text-base text-black text-center">
                3. शीत सुरक्षित भंडारण
              </h3>
              <p className="text-xs sm:text-[13px] text-[#3E332A] leading-snug sm:leading-normal text-justify [text-align:justify] [text-justify:inter-word] [text-align-last:left]">
                उत्पादों की ताज़गी और बनावट को बनाए रखने के लिए इन्हें सही तापमान पर सुरक्षित रखा जाता है।
              </p>
            </div>
          </div>

          {/* CTA Box */}
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 sm:p-12 text-center space-y-4 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
              <Milk className="w-6 h-6" />
            </div>
            <h3 className="font-sans font-bold text-2xl sm:text-3xl text-black">
              असली स्वाद, अब आपके पास
            </h3>
            <p className="text-sm sm:text-base text-[#443322] max-w-md mx-auto leading-relaxed">
              चाहे घर बैठे वेबसाइट से बुक करें या
              <br />
              नज़दीकी &apos;द क्विक पॉइंट&apos; दुकान पर आएं
            </p>
            <div className="pt-2">
              <Link href="/shop">
                <Button variant="primary" size="default" className="gap-2 font-medium rounded-full px-8 py-3.5 shadow-xs">
                  Browse Products
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
