"use client";

import { motion } from "motion/react";
import { useIsMobile } from "@/hooks/use-mobile";
import HeaderText from "@/components/HeaderText";
import essential from "../../../public/essential.webp";
import advanced from "../../../public/advanced.webp";
import CoverCard from "@/components/CoverCard";
import PromoCountdown, { useCountdown } from "@/components/PromoCountdown";

// Update promo pricing and deadline here, or set `enabled: false` to disable.
const COVER_ART_PROMO = {
  enabled: true,
  label: "Limited time offer",
  endsAt: "2026-12-31T23:59:59+01:00",
  prices: {
    essential: { original: "500+", discounted: "350+" },
    advanced: { original: "1000+", discounted: "650+" },
  },
} as const;

const CoverArtPage = () => {
  const isMobile = useIsMobile();
  const countdown = useCountdown(
    COVER_ART_PROMO.endsAt,
    COVER_ART_PROMO.enabled,
  );
  const isPromoActive = COVER_ART_PROMO.enabled && !countdown.isExpired;

  return (
    <section className="padded-container pt-40 pb-36 space-y-12 md:space-y-16 md:pt-44 md:pb-40 lg:space-y-20 2xl:pt-52 2xl:space-y-24 2xl:pb-48">
      <div className="max-w-2xl mx-auto space-y-6 min-[580px]:px-7 md:px-3 lg:px-0 2xl:max-w-3xl 2xl:space-y-7">
        <HeaderText title="Choose Your Grade!" />
        <motion.p
          initial={{
            y: 40,
            opacity: 0,
          }}
          whileInView={{
            y: 0,
            opacity: 1,
          }}
          transition={{
            type: "spring",
            stiffness: 90,
            damping: 18,
            duration: 0.8,
            delay: 0.25,
          }}
          viewport={{ amount: 0.3, once: true }}
          className="mx-auto max-w-xl text-center text-base font-light text-foreground/75 sm:text-lg md:text-xl"
        >
          Choose Essential for a focused illustration, or Advanced for greater
          detail and richer motion.
        </motion.p>
        {COVER_ART_PROMO.enabled && (
          <PromoCountdown countdown={countdown} label={COVER_ART_PROMO.label} />
        )}
      </div>

      <div className="max-w-4xl mx-auto grid gap-10 grid-cols-1 justify-items-center md:grid-cols-2 md:gap-7 lg:gap-12 2xl:max-w-6xl">
        <CoverCard
          text="Essential"
          priceTag={
            isPromoActive
              ? COVER_ART_PROMO.prices.essential.discounted
              : COVER_ART_PROMO.prices.essential.original
          }
          originalPrice={
            isPromoActive
              ? COVER_ART_PROMO.prices.essential.original
              : undefined
          }
          priceLabel={isPromoActive ? "Limited rate" : "Starting at"}
          href="/cover-art/essential"
          viewDelay={isMobile ? 0.5 : 0.2}
          src={essential}
          features={[
            "Custom illustration",
            "2 drafts",
            "1 revision",
            "Streaming-optimized export",
            "Simplified graphics motion (15–30 sec)",
          ]}
        />
        <CoverCard
          text="Advanced"
          priceTag={
            isPromoActive
              ? COVER_ART_PROMO.prices.advanced.discounted
              : COVER_ART_PROMO.prices.advanced.original
          }
          originalPrice={
            isPromoActive ? COVER_ART_PROMO.prices.advanced.original : undefined
          }
          priceLabel={isPromoActive ? "Limited rate" : "Starting at"}
          href="/cover-art/advanced"
          viewDelay={isMobile ? 0.3 : 0.4}
          src={advanced}
          features={[
            "Custom highly detailed illustration",
            "2 drafts",
            "2 revisions",
            "Streaming-optimized exports",
            "Defined motion video (30–45 sec)",
            "Social media banner",
            "Commercial usage license",
          ]}
        />
      </div>
    </section>
  );
};

export default CoverArtPage;
