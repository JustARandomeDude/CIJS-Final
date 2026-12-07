// Trang hiển thị khi URL không khớp với bất kỳ route nào.
import { Link } from "react-router";
import { NavigationBar } from "../components/navigation/index.js";
import { SiteFooter } from "../components/footer/SiteFooter.jsx";
import { ROUTES } from "../constants/routes.js";

export function NotFoundPage({ user }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#2A1F1A] font-sans text-[#f2efe9]">
      <NavigationBar />
      <main className="flex flex-1 items-center justify-center px-6 py-24 text-center">
        <div>
          <p className="mb-4 font-serif text-7xl font-semibold text-[#c8542c]">404</p>
          <h1 className="mb-3 font-serif text-3xl font-semibold">Page not found</h1>
          <p className="mb-8 text-sm leading-6 text-[#b7b1a6]">
            Sorry, we couldn’t find the page you’re looking for.
          </p>
          <Link
            className="inline-block rounded-[4px] bg-[#C04C28] px-6 py-3 text-xs font-bold tracking-[0.1em] transition-colors hover:bg-[#d45b35]"
            to={ROUTES.HOME}
          >
            BACK TO HOME
          </Link>
        </div>
      </main>
      <SiteFooter user={user} />
    </div>
  );
}
