// Hiển thị danh sách món đặc trưng.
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

function SignatureDishesSection() {
  return (
    <section id="dishes" className="bg-[#f4efe9] px-[clamp(20px,5vw,96px)] py-[clamp(72px,8vw,128px)] text-[#2f2a28]">
      <div className="mx-auto w-full max-w-[1720px]">
        <div className="mb-14 grid justify-items-center text-center">
          <p className="text-center font-sans text-[12px] font-bold tracking-[0.35em] text-[#c75e3c] uppercase">
            Our Classics
          </p>

          <h2 className="mt-3 w-full font-serif text-[clamp(48px,5vw,88px)] leading-[1.08] tracking-[-0.04em] text-[#2d2725]">
            Signature Dishes
          </h2>
        </div>

        <div
          aria-label="Signature dishes"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        >
          {dishes.map((dish) => (
            <article
              aria-label={dish.name}
              className="overflow-hidden rounded-[22px] border border-[#ddd1c5] bg-[#f7f1ea] shadow-[0_16px_36px_rgba(32,20,15,0.08)]"
              key={dish.id}
            >
              <img
                alt={dish.name}
                className="h-[240px] w-full object-cover"
                loading="lazy"
                src={dish.image}
              />

              <div className="space-y-4 p-5">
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
