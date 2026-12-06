// Lắp ghép trang chủ gồm navigation, hero, câu chuyện, món nổi bật và footer.
import { Link } from "react-router";
import { NavigationBar } from "../components/navigation/index.js";
import HeroSection from "../components/hero/HeroSection.jsx";
import HeritageSection from "../components/heritage/HeritageSection.jsx";
import SignatureDishesSection from "../components/signature-dishes/SignatureDishesSection.jsx";
import { ROUTES } from "../constants/routes.js";

export function HomePage({ user }) {
  // Nội dung từng section được tách component; footer giữ thông tin địa điểm và link nhanh.
  return (
    <div className="font-sans">
      <main className="min-h-screen bg-[#2A1F1A]">
        <NavigationBar />
        <HeroSection />
        <HeritageSection />
        <SignatureDishesSection />
      </main>
      <footer id="visit" className="bg-[#16130f] px-6 pb-8 pt-16 text-[#f2efe9] sm:px-[8vw] sm:pt-20">
        <div className="grid gap-10 pb-12 md:grid-cols-[1.4fr_1fr_1fr] md:gap-14 md:pb-16">
          <div>
            <div className="mb-5 font-serif text-2xl font-semibold tracking-[0.18em]">MỘC</div>
            <p className="max-w-[340px] text-sm leading-7 text-[#b7b1a6]">
              Bringing the authentic taste of Vietnam to your neighborhood. Join
              us for a meal that warms the soul and delights the senses.
            </p>
          </div>
          <div>
            <span className="mb-5 block text-xs font-semibold uppercase tracking-[0.16em] text-[#c8542c]">Location</span>
            <div className="mb-4 flex gap-3 text-sm leading-6 text-[#e5e1d8]">
              <span className="text-[#c8542c]" aria-hidden="true">⌖</span>
              <span>123 Culinary Avenue<br />Food District, FD 90210</span>
            </div>
            <div className="flex gap-3 text-sm text-[#e5e1d8]">
              <span className="text-[#c8542c]" aria-hidden="true">☎</span>
              <span>(555) 123-4567</span>
            </div>
          </div>
          <div>
            <span className="mb-5 block text-xs font-semibold uppercase tracking-[0.16em] text-[#c8542c]">Hours</span>
            <div className="flex gap-3 text-sm leading-6 text-[#e5e1d8]">
              <span className="text-[#c8542c]" aria-hidden="true">◷</span>
              <span>Mon–Thu: 11am – 9pm<br />Fri–Sat: 11am – 10pm<br />Sunday: 12pm – 8pm</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-center text-sm text-[#9c968b] sm:flex-row sm:text-left">
          <span>© 2026 Mộc Restaurant. All rights reserved. :) </span>
          <div className="flex gap-6">
            <Link className="hover:text-white" to={ROUTES.MENU}>Menu</Link>
            <Link className="hover:text-white" to={user ? (user.role === "staff" || user.role === "manager" ? ROUTES.STAFF : ROUTES.ACCOUNT) : ROUTES.LOGIN}>
              {user ? "My account" : "Sign in"}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
