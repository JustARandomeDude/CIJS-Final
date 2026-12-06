// Giới thiệu câu chuyện nhà hàng, điểm nổi bật và hình ảnh thương hiệu.
import heroImage from '../../assets/heritage.jpg'

function HeritageSection() {
  return (
    <section id="heritage" className="bg-[#f4efe9] px-5 py-16 text-[#2f2a28] sm:py-20 lg:py-24">
      <div className="mx-auto grid max-w-[1280px] items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="order-2 lg:order-1">
          <div className="mb-8 flex items-center gap-4">
            <span className="h-px w-12 bg-[#c75e3c] sm:w-16" />
            <p className="font-sans text-[12px] font-bold tracking-[0.35em] text-[#c75e3c] uppercase">
              Our Heritage
            </p>
          </div>

          <h2 className="max-w-[620px] font-serif text-[44px] leading-[0.95] tracking-[-0.04em] text-[#2d2725] sm:text-[56px] lg:text-[70px]">
            Rooted in tradition,
            <span className="block">served with love.</span>
          </h2>

          <div className="mt-8 max-w-[620px] space-y-6 text-[15px] leading-[1.7] text-[#4d413c] sm:text-[17px]">
            <p>
              <span className="italic text-[#2f2a28]">Mộc</span> (meaning
              'wood') or 'rustic' was born from a desire to share the genuine
              flavors of Vietnamese home cooking. Our broths simmer for 24
              hours, our herbs are hand-picked daily, and our recipes remain
              untouched by modern shortcuts.
            </p>

            <p>
              Every dish we serve is a tribute to the bustling street food
              culture of Vietnam, brought to your table in a warm, inviting
              atmosphere.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-12 gap-y-6 text-left">
            <div>
              <p className="font-serif text-[34px] leading-none text-[#c75e3c] sm:text-[42px]">
                24h
              </p>
              <p className="mt-2 font-sans text-[11px] font-bold tracking-[0.18em] text-[#3b2e2a] uppercase">
                Broth simmer
              </p>
            </div>
            <div>
              <p className="font-serif text-[34px] leading-none text-[#c75e3c] sm:text-[42px]">
                100%
              </p>
              <p className="mt-2 font-sans text-[11px] font-bold tracking-[0.18em] text-[#3b2e2a] uppercase">
                Fresh herbs
              </p>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <div className="relative mx-auto max-w-[640px] overflow-hidden rounded-[34px] bg-[#1d1a19] p-2 shadow-[0_30px_60px_rgba(22,14,11,0.22)]">
            <div className="overflow-hidden rounded-[28px]">
              <img
                alt="Gourmet burger and soda bottles"
                className="h-[440px] w-full object-cover sm:h-[500px] lg:h-[620px]"
                src={heroImage}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeritageSection
