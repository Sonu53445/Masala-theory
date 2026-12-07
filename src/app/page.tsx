import Header from "@/components/Header";
import ParallaxSpices from "@/components/ParallaxSpices";
import Hero from "@/components/Hero";
import SignatureDishes from "@/components/SignatureDishes";
import MenuSection from "@/components/MenuSection";
import RatingsReviewsSection from "@/components/RatingsReviewsSection";
import AboutRestaurantSection from "@/components/AboutRestaurantSection";
import GallerySection from "@/components/GallerySection";
import OrderSection from "@/components/OrderSection";
import BookingSection from "@/components/BookingSection";
import OffersSignup from "@/components/OffersSignup";
import ContactFooter from "@/components/ContactFooter";
import CartDrawer from "@/components/CartDrawer";
import MobileBottomBar from "@/components/MobileBottomBar";
import MasalaChatWidget from "@/components/MasalaChatWidget";

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-cream pb-20 text-espresso md:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-terracotta focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-cream"
      >
        Skip to content
      </a>

      <Header />
      <ParallaxSpices />

      <main id="main-content">
        <Hero />
        <SignatureDishes />
        <MenuSection />
        <RatingsReviewsSection />
        <AboutRestaurantSection />
        <GallerySection />
        <OrderSection />
        <BookingSection />
        <OffersSignup />
      </main>

      <ContactFooter />
      <CartDrawer />
      <MasalaChatWidget />
      <MobileBottomBar />
    </div>
  );
}
