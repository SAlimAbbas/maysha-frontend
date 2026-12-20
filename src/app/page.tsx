import Hero from "@/components/home/Hero";
import WhatMakesUsSpecial from "@/components/home/WhatMakesUsSpecial";
import MoreWaysToCare from "@/components/home/MoreWaysToCare";
import Bestsellers from "@/components/home/Bestsellers";
import RoutineSection from "@/components/home/RoutineSection";
import CommitmentTrustStrip from "@/components/home/CommitmentTrustStrip";
import CustomerReviewsSection from "@/components/home/CustomerReviewsSection";
import MayshaShortsSection from "@/components/home/MayshaShortsSection";
import HomeJournalSection from "@/components/home/HomeJournalSection";
import TrademarkSection from "@/components/home/TrademarkSection";
import NewsletterStrip from "@/components/home/NewsletterStrip";
import DistributorBanner from "@/components/home/DistributorBanner";
import { apiServerFetch } from "@/lib/api";
import { Banner, Product, Review, VideoShort } from "@/types";

export const revalidate = 60; // 60s ISR

export default async function HomePage() {
  // Fetch homepage datasets in parallel with server caching
  const [bannersRes, bestsellersRes, newProductsRes, shortsRes, reviewsRes] =
    await Promise.allSettled([
      apiServerFetch<Banner[]>("banners", {
        revalidate: 300,
        tags: ["banners"],
      }),
      apiServerFetch<Product[]>("products/bestsellers", {
        revalidate: 60,
        tags: ["products"],
      }),
      apiServerFetch<Product[]>("products/new", {
        revalidate: 60,
        tags: ["products"],
      }),
      apiServerFetch<VideoShort[]>("shorts", {
        revalidate: 60,
        tags: ["shorts"],
      }),
      apiServerFetch<Review[]>("reviews?featured=1&per_page=9", {
        revalidate: 60,
        tags: ["reviews"],
      }),
    ]);

  const banners = bannersRes.status === "fulfilled" ? bannersRes.value : [];
  const bestsellers =
    bestsellersRes.status === "fulfilled" && Array.isArray(bestsellersRes.value)
      ? bestsellersRes.value.filter((p) => {
          const b = (p.badge || "").toLowerCase();
          return (
            b.includes("bestseller") ||
            b.includes("best seller") ||
            Boolean(p.isFeatured)
          );
        })
      : [];
  const newProducts =
    newProductsRes.status === "fulfilled" && Array.isArray(newProductsRes.value)
      ? newProductsRes.value
      : [];
  const shorts =
    shortsRes.status === "fulfilled" && Array.isArray(shortsRes.value)
      ? shortsRes.value
      : [];
  const featuredReviews =
    reviewsRes.status === "fulfilled" && Array.isArray(reviewsRes.value)
      ? reviewsRes.value
      : [];

  return (
    <div className="flex flex-col">
      {/* 1. Hero Dynamic Carousel Banners */}
      <Hero initialBanners={banners} />

      {/* 2. What Makes Us Special (6 Pillars) */}
      <WhatMakesUsSpecial />

      {/* 3. More Ways to Care (New Formulations with Cloudinary/Local images) */}
      <MoreWaysToCare products={newProducts} />

      {/* 4. Your Skincare Routine (5-Step Diagram) */}
      <RoutineSection />

      {/* 5. Best Sellers Products Grid */}
      <Bestsellers products={bestsellers} />

      {/* 6. Maysha Shorts (Vertical Client Video Feedbacks Carousel) */}
      <MayshaShortsSection shorts={shorts} />

      {/* 7. Customer Reviews Showcase (Admin + Verified Reviews) */}
      <CustomerReviewsSection reviews={featuredReviews} />

      {/* 8. Our Commitment Trust Strip */}
      <CommitmentTrustStrip />

      {/* 9. From the Journal (Skincare Tips, Insights & More) */}
      <HomeJournalSection />

      {/* 10. Registered Trademark Trust & Certificate Section */}
      <TrademarkSection />

      {/* 11. Interested in becoming a Distributor Banner (Google Form) */}
      <DistributorBanner />

      {/* 12. Better Skin. A Kinder Planet. Newsletter Signup Strip */}
      <NewsletterStrip />
    </div>
  );
}
