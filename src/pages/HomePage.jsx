// Lắp ghép trang chủ gồm navigation, hero, câu chuyện và món nổi bật.
import { NavigationBar } from "../components/navigation/index.js";
import HeroSection from "../components/hero/HeroSection.jsx";
import HeritageSection from "../components/heritage/HeritageSection.jsx";
import SignatureDishesSection from "../components/signature-dishes/SignatureDishesSection.jsx";
import { SiteFooter } from "../components/footer/SiteFooter.jsx";

export function HomePage({ user }) {
  return (
    <div className="font-sans">
      <main className="min-h-screen bg-[#2A1F1A]">
        <NavigationBar />
        <HeroSection />
        <HeritageSection />
        <SignatureDishesSection />
      </main>
      <SiteFooter user={user} />
    </div>
  );
}
