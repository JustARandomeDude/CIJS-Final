// Hiển thị banner đầu trang với ảnh nền, thông điệp chính và CTA tới menu.
import heroImage from '../../assets/hero-pho.jpg'
import { Link } from 'react-router'
import { ROUTES } from '../../constants/routes.js'

function HeroSection() {
  return (
    <section className="relative flex min-h-[calc(100svh-60px)] items-center justify-center overflow-hidden px-5 py-16 text-center text-white">
      <img
        alt=""
        className="absolute inset-0 size-full object-cover object-center"
        src={heroImage}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-black/55" />

      <div className="relative z-[1] flex w-full max-w-[900px] flex-col items-center">
        <p className="mb-5 font-sans text-[10px] font-bold tracking-[0.35em] text-[#F2B861] sm:text-[11px]">
          AUTHENTIC VIETNAMESE CUISINE
        </p>
        <h1 className="font-serif text-[clamp(4rem,10vw,9rem)] font-bold leading-[0.88] tracking-[-0.035em]">
          The Soul of
          <span className="mt-1 block italic text-[#F2B861]">Hanoi</span>
        </h1>
        <Link
          className="mt-9 inline-flex items-center gap-3 rounded-[4px] bg-[#C04C28] px-6 py-[14px] font-sans text-[11px] font-bold tracking-[0.14em] transition-colors hover:bg-[#d45b35]"
          to={ROUTES.MENU}
        >
          EXPLORE OUR MENU
          <svg
            aria-hidden="true"
            className="size-4"
            fill="none"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="m9 5 7 7-7 7"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </svg>
        </Link>
      </div>
    </section>
  )
}

export default HeroSection
