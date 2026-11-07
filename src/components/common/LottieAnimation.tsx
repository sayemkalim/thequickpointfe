"use client";

import React, { useEffect, useRef } from "react";
import type { AnimationItem } from "lottie-web";

interface LottieAnimationProps {
  animationData?: any;
  src?: string;
  loop?: boolean;
  autoplay?: boolean;
  className?: string;
}

export default function LottieAnimation({
  animationData,
  src,
  loop = true,
  autoplay = true,
  className = "w-28 h-28",
}: LottieAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);

  useEffect(() => {
    let isCancelled = false;

    const initLottie = async () => {
      try {
        const lottieModule = await import("lottie-web");
        const lottie = lottieModule.default || lottieModule;

        if (isCancelled || !containerRef.current) return;

        if (animRef.current) {
          animRef.current.destroy();
        }

        const animConfig: any = {
          container: containerRef.current,
          renderer: "svg",
          loop,
          autoplay,
          rendererSettings: {
            preserveAspectRatio: "xMidYMid meet",
          },
        };

        if (animationData) {
          animConfig.animationData = animationData;
        } else if (src) {
          animConfig.path = src;
        }

        animRef.current = lottie.loadAnimation(animConfig);
      } catch (err) {
        console.error("Failed to load Lottie animation:", err);
      }
    };

    initLottie();

    return () => {
      isCancelled = true;
      if (animRef.current) {
        animRef.current.destroy();
        animRef.current = null;
      }
    };
  }, [animationData, src, loop, autoplay]);

  return <div ref={containerRef} className={className} />;
}

