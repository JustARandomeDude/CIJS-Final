// Hiển thị carousel món đặc trưng; số thẻ thay đổi theo kích thước màn hình.
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '../../constants/routes.js'
import banhMiImage from '../../assets/dish-banh-mi.jpg'
import chaGioImage from '../../assets/dish-cha-gio.jpg'
import goiCuonImage from '../../assets/dish-goi-cuon.jpg'
import phoBoImage from '../../assets/dish-pho-bo.jpg'
import phoGaImage from '../../assets/dish-pho-ga.jpg'

const dishes = [
  {
    id: 1,
    name: 'Phở Bò',
    category: 'Phở',
    price: 16,
    desc: '24-hour beef bone broth, fresh rice noodles, thinly sliced brisket, rare flank.',
    image: phoBoImage,
  },
  {
    id: 2,
    name: 'Phở Gà',
    category: 'Phở',
    price: 15,
    desc: 'Aromatic chicken broth, pulled chicken, rice noodles, fresh herbs.',
    image: phoGaImage,
  },
  {
    id: 3,
    name: 'Bánh Mì Đặc Biệt',
    category: 'Bánh Mì',
    price: 12,
    desc: 'Baguette with house-made pâté, roasted pork belly, pickled daikon, cucumber.',
    image: banhMiImage,
  },
  {
    id: 4,
    name: 'Gỏi Cuốn',
    category: 'Appetizers',
    price: 10,
    desc: 'Summer rolls packed with poached shrimp, pork, rice vermicelli, served with peanut sauce.',
    image: goiCuonImage,
  },
  {
    id: 5,
    name: 'Chả Giò',
    category: 'Appetizers',
    price: 11,
    desc: 'Crispy fried spring rolls filled with pork, mushroom, and glass noodles.',
    image: chaGioImage,
  },
]

// Chọn lát cắt vừa viewport; chỉ số đầu tiên luôn bị chặn trong phạm vi danh sách.
function SignatureDishesSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [visibleCount, setVisibleCount] = useState(4)
  const maxIndex = dishes.length - visibleCount
  // Món sẽ hiển thị là nhóm liên tục bắt đầu từ activeIndex.
  const visibleDishes = dishes.slice(activeIndex, activeIndex + visibleCount)

  // Tính số món vừa màn hình và thu index hiện tại lại nếu cửa sổ bị thu nhỏ.
  useEffect(() => {
    const updateVisibleCount = () => {
      const count = window.innerWidth >= 768 ? 4 : window.innerWidth >= 640 ? 2 : 1
      setVisibleCount(count)
      setActiveIndex((index) => Math.min(index, dishes.length - count))
    } 

    updateVisibleCount()
    window.addEventListener('resize', updateVisibleCount)
    return () => window.removeEventListener('resize', updateVisibleCount)
  }, [])

  // Chặn index để nút điều hướng không cuộn ra ngoài danh sách món.
  const showDish = (index) => setActiveIndex(Math.max(0, Math.min(maxIndex, index)))

  return (
    <section id="dishes" className="bg-[#f4efe9] px-5 py-[clamp(72px,8vw,112px)] text-[#2f2a28]">
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="mb-14 grid justify-items-center text-center max-sm:mb-9">
          <p className="text-center font-sans text-[12px] font-bold tracking-[0.35em] text-[#c75e3c] uppercase">
            Our Classics
          </p>

          <h2 className="mt-3 w-full font-serif text-[clamp(42px,5vw,72px)] leading-[1.08] tracking-[-0.04em] text-[#2d2725]">
            Signature Dishes
          </h2>
        </div>

        <div className="flex w-full items-center justify-center gap-4 max-sm:gap-2">
          <button
            disabled={activeIndex === 0}
            aria-label="Previous dishes"
            className="hidden h-12 w-12 items-center justify-center rounded-full bg-[#2b2827] text-2xl text-[#f4efe9] shadow-lg transition-opacity hover:opacity-90 disabled:opacity-40 sm:flex"
            onClick={() => showDish(activeIndex - 1)}
            type="button"
          >
            ‹
          </button>

          <div
            aria-label="Signature dishes"
            aria-roledescription="carousel"
            className="grid min-w-0 w-full max-w-[1080px] flex-[1_1_1080px] grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4"
          >
            {visibleDishes.map((dish) => (
              <article
                aria-label={dish.name}
                className="overflow-hidden rounded-[22px] border border-[#ddd1c5] bg-[#f7f1ea] shadow-[0_16px_36px_rgba(32,20,15,0.08)]"
                key={dish.id}
              >
                {dish.image ? (
                  <img
                    alt={dish.name}
                    className="h-[220px] w-full object-cover md:h-[180px]"
                    loading="lazy"
                    src={dish.image}
                  />
                ) : (
                  <div aria-hidden="true" className="h-[220px] w-full bg-[#e8dfd5] md:h-[180px]" />
                )}

                <div className="space-y-4 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-serif text-xl text-[#2d2725]">{dish.name}</p>
                      <p className="mt-1 font-sans text-sm text-[#766861]">{dish.category}</p>
                    </div>
                    <p className="font-sans text-lg font-bold text-[#b86443]">${dish.price}</p>
                  </div>

                  <p className="font-sans leading-relaxed text-[#5e534d]">{dish.desc}</p>
                </div>
              </article>
            ))}
          </div>

          <button
            disabled={activeIndex === maxIndex}
            aria-label="Next dishes"
            className="hidden h-12 w-12 items-center justify-center rounded-full bg-[#2b2827] text-2xl text-[#f4efe9] shadow-lg transition-opacity hover:opacity-90 disabled:opacity-40 sm:flex"
            onClick={() => showDish(activeIndex + 1)}
            type="button"
          >
            ›
          </button>
        </div>

        <div className="mt-10 flex items-center justify-center gap-3">
          {Array.from({ length: maxIndex + 1 }, (_, index) => (
            <button
              aria-current={index === activeIndex ? 'true' : undefined}
              aria-label={`Show dishes starting at ${dishes[index].name}`}
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                index === activeIndex ? 'bg-[#b86443]' : 'bg-[#d9d0c7]'
              }`}
              key={index}
              onClick={() => showDish(index)}
              type="button"
            />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            className="border border-[#3e312d] bg-transparent px-7 py-3 font-sans text-[12px] font-bold tracking-[0.28em] text-[#2d2725] uppercase transition-colors hover:bg-[#efe4d9]"
            to={ROUTES.MENU}
          >
            View Full Menu
          </Link>
        </div>
      </div>
    </section>
  )
}

export default SignatureDishesSection
