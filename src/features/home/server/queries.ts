import "server-only";
import { unstable_cache } from "next/cache";
import { eq } from "drizzle-orm";
import { db, heroBanner } from "@/shared/lib/db";
import { assertAdmin } from "@/features/auth/server/session";
import { getActiveCategories } from "@/features/categories/server/queries";
import {
  getBestsellers,
  getFeaturedProducts,
  getLatestProducts,
  getProductsByCategorySlugs,
} from "@/features/products/server/queries";
import { getActiveTestimonials } from "@/features/testimonials/server/queries";
import { HERO_BANNER_ID, HERO_CACHE_TAG, HOME_LIMITS, HOME_UNIVERSES } from "../constants";
import type { HeroBannerContent, HeroBannerData } from "../types";
import { toHeroBannerData } from "../utils";

export const getHeroBannerContent = unstable_cache(
  async (): Promise<HeroBannerContent | null> => {
    const hero = await db.query.heroBanner.findFirst({ where: eq(heroBanner.id, HERO_BANNER_ID) });
    if (!hero?.isActive) return null;
    return {
      id: hero.id,
      layout: hero.layout,
      eyebrow: hero.eyebrow,
      title: hero.title,
      title_highlight: hero.titleHighlight,
      title_suffix: hero.titleSuffix,
      description: hero.description,
      button_text: hero.buttonText,
      button_link: hero.buttonLink,
      media_type: hero.mediaType,
      media_url: hero.mediaUrl,
      media_position: hero.mediaPosition,
    };
  },
  ["hero-banner-content"],
  { revalidate: 120, tags: [HERO_CACHE_TAG] }
);

export async function getHomePageData() {
  const [heroBanner, categories, latest, featured, bestsellers, testimonials, universeProducts] = await Promise.all([
    getHeroBannerContent(),
    getActiveCategories(),
    getLatestProducts(HOME_LIMITS.latest),
    getFeaturedProducts(HOME_LIMITS.featured),
    getBestsellers(HOME_LIMITS.bestsellers),
    getActiveTestimonials(HOME_LIMITS.testimonials),
    Promise.all(
      HOME_UNIVERSES.map((universe) => getProductsByCategorySlugs([...universe.categorySlugs], HOME_LIMITS.universe))
    ),
  ]);
  const universes = HOME_UNIVERSES.map((universe, index) => ({ ...universe, products: universeProducts[index] }));
  return {
    heroBanner,
    universes,
    categories: categories.filter((category) => !category.parentId).slice(0, HOME_LIMITS.categories),
    latest,
    featured,
    bestsellers,
    testimonials,
  };
}

export async function getHeroBanner(): Promise<HeroBannerData | null> {
  await assertAdmin();
  const hero = await db.query.heroBanner.findFirst({ where: eq(heroBanner.id, HERO_BANNER_ID) });
  return hero ? toHeroBannerData(hero) : null;
}
