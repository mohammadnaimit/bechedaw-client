import CategoryStrip from "@/components/home/category-strip";
import CtaBand from "@/components/home/cta-band";
import FeaturedListings from "@/components/home/featured-listings";
import Hero from "@/components/home/hero";
import HowItWorks from "@/components/home/how-it-works";
import Testimonials from "@/components/home/testimonials";
import WhyChoose from "@/components/home/why-choose";

/**
 * Home page. Sections follow the assignment document:
 * hero (Start Selling / Explore Listings) → featured listings → categories
 * → How Bechedaw.com Works → Why Choose Bechedaw.com → testimonials → CTA.
 */
export default function HomePage() {
  return (
    <div>
      <Hero />
      <FeaturedListings />
      <CategoryStrip />
      <HowItWorks />
      <WhyChoose />
      <Testimonials />
      <CtaBand />
    </div>
  );
}
