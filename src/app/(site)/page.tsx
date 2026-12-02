import { CollectionsSection } from "@/features/home/components/CollectionsSection";
import { BestSellersSection } from "@/features/home/components/BestSellersSection";
import { FeaturedProductsSection } from "@/features/home/components/FeaturedProductsSection";
import { HeroSection } from "@/features/home/components/HeroSection";
import { NewArrivalsSection } from "@/features/home/components/NewArrivalsSection";
import { UniverseSection } from "@/features/home/components/UniverseSection";
import { getHomePageData } from "@/features/home/server/queries";
import { TestimonialsSection } from "@/features/testimonials/components/TestimonialsSection";

export default async function HomePage() {
  const { heroBanner, categories, latest, featured, universes, bestsellers, testimonials } = await getHomePageData();

  return (
    <>
      <HeroSection data={heroBanner} />
      <CollectionsSection categories={categories} />
      <NewArrivalsSection products={latest} />
      <FeaturedProductsSection products={featured} />
      {universes.map((universe, index) => (
        <UniverseSection key={universe.key} universe={universe} tone={index % 2 === 0 ? "white" : "tint"} />
      ))}
      <BestSellersSection products={bestsellers} />
      <TestimonialsSection testimonials={testimonials} />
    </>
  );
}
