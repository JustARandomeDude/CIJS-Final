// Giao diện menu, lọc món và giỏ hàng; xử lý dữ liệu nằm trong các service.
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { NavigationBar } from "../components/navigation/index.js";
import { ROUTES } from "../constants/routes.js";
import { useAuth } from "../features/auth/index.js";
import {
  addCartItem,
  changeCartItem,
  getMenuItems,
  getPriceValue,
  normalizeCategory,
} from "../features/menu/services/menuService.js";
import { createOrder } from "../features/orders/index.js";
import { CheckoutModal } from "../features/menu/components/CheckoutModal.jsx";

const categories = [
  ["all", "All"],
  ["appetizers", "Appetizers"],
  ["pho", "Phở"],
  ["banh-mi", "Bánh Mì"],
  ["rice-noodles", "Rice & Noodles"],
  ["beverages", "Beverages"],
];

// Trang menu khách gồm bộ lọc, xem chi tiết món và luồng đặt hàng.
// Lấy nguồn ảnh món ăn từ dữ liệu API.
function imageSource(dish) {
  return dish.image || "";
}

// Cung cấp bộ lọc danh mục và tìm kiếm món ăn.
function MenuControls({ category, onCategoryChange, search, onSearch }) {
  return (
    <section className="bg-[#f7f3ee] px-5 pt-4 sm:px-8">
      <div className="py-9 text-center sm:py-12">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#b86346]">Discover</span>
        <h1 className="mt-1 font-serif text-5xl font-normal sm:text-6xl">Our Menu</h1>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 pb-8 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-2.5" role="group" aria-label="Menu categories">
          {categories.map(([id, label]) => (
            <button
              className={`rounded-full border px-4 py-2.5 text-[11px] uppercase tracking-[0.04em] transition-colors ${
                category === id
                  ? "border-[#29231e] bg-[#29231e] text-white"
                  : "border-[#ded8cf] text-[#6e6961] hover:border-[#b9b1a6]"
              }`}
              key={id}
              onClick={() => onCategoryChange(id)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
        <label className="flex h-10 w-full items-center gap-2 rounded-full border border-[#ded8cf] bg-white px-3 text-[#9b968f] lg:w-64">
          <span className="rotate-[-18deg] text-lg" aria-hidden="true">⌕</span>
          <input
            className="w-full border-0 bg-transparent text-xs text-[#1c1a17] outline-none placeholder:text-[#99948c]"
            aria-label="Search dishes"
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search dishes..."
            type="search"
            value={search}
          />
        </label>
      </div>
    </section>
  );
}

// Hiển thị chi tiết món và cho phép thêm món vào giỏ.
function DishModal({ dish, onClose, onAdd }) {
  if (!dish) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <button className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} type="button" aria-label="Close dish details" />
      <div className="relative z-[1] grid max-h-[calc(100vh-2rem)] w-full max-w-4xl overflow-hidden rounded-xl bg-white shadow-2xl md:grid-cols-2">
        <button className="absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-full bg-[#faf7f1]/90 text-2xl text-[#403a34]" onClick={onClose} type="button" aria-label="Close dialog">×</button>
        <div className="min-h-56 bg-[#d9d2c4] md:min-h-[520px]">
          {imageSource(dish) && <img className="h-full w-full object-cover" src={imageSource(dish)} alt={dish.title} />}
        </div>
        <div className="overflow-y-auto p-6 sm:p-9">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#b45535]">{dish.category}</span>
          <div className="mt-2 flex items-baseline justify-between gap-5">
            <h2 className="font-serif text-3xl font-normal" id="modalTitle">{dish.title}</h2>
            <span className="shrink-0 font-serif text-2xl text-[#b45535]">{dish.price}</span>
          </div>
          <p className="mt-2 text-sm leading-6 text-[#6f6a63]">{dish.description}</p>
          <div className="mt-7">
            <div className="mb-3 flex items-center gap-2"><span className="h-px w-4 bg-[#b45535]" /><h3 className="text-xs font-semibold uppercase tracking-[0.1em]">The Story</h3></div>
            <p className="text-xs leading-6 text-[#9b968f]">{dish.story}</p>
          </div>
          <div className="mt-7">
            <div className="mb-3 flex items-center gap-2"><span className="h-px w-4 bg-[#b45535]" /><h3 className="text-xs font-semibold uppercase tracking-[0.1em]">Ingredients</h3></div>
            <div className="flex flex-wrap gap-2">
              {(dish.ingredients || []).map((ingredient) => <span className="rounded bg-[#f0ebe4] px-3 py-2 text-[11px] text-[#777169]" key={ingredient}>{ingredient}</span>)}
            </div>
          </div>
          <button className="mt-7 w-full rounded bg-[#c8542c] px-4 py-3.5 text-xs font-semibold tracking-[0.1em] text-white hover:bg-[#a8431f]" onClick={() => onAdd(dish)} type="button">
            🛒 &nbsp; ADD TO CART
          </button>
        </div>
      </div>
    </div>
  );
}

// Quản lý giỏ hàng và điều hướng sang popup thanh toán.
function MenuCart({
  cart,
  itemsById,
  onClose,
  onChangeQuantity,
  onCheckout,
  onCheckoutRequest,
}) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const cartItems = cart
    .map((item) => ({ ...item, dish: itemsById[item.id] }))
    .filter((item) => item.dish);
  const total = cartItems.reduce(
    (sum, item) => sum + getPriceValue(item.dish.price) * item.quantity,
    0,
  );

  // Kết nối form checkout với luồng lưu đơn của trang menu.
  async function submitOrder(checkoutDetails) {
    await onCheckout(cartItems, total, checkoutDetails);
  }

  return (
    <>
      <div className="fixed inset-0 z-[110] bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <aside className="fixed inset-y-0 right-0 z-[111] flex w-full max-w-[360px] flex-col bg-[#fffdf9] shadow-2xl" aria-label="Your order">
        <div className="flex items-center justify-between border-b border-[#ebe4db] px-5 py-4">
          <h2 className="font-serif text-lg font-normal"><span aria-hidden="true">🛒</span> Your Order</h2>
          <button className="text-2xl text-[#817970]" onClick={onClose} type="button" aria-label="Close cart">×</button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {cartItems.length === 0 ? <p className="py-12 text-center text-sm text-[#918981]">Your cart is empty.</p> : cartItems.map(({ id, dish, quantity }) => (
            <div className="mb-3 grid grid-cols-[60px_1fr_auto] items-center gap-3 rounded-md border border-[#e9e1d8] bg-white p-2.5" key={id}>
              {imageSource(dish) && <img className="size-[60px] rounded object-cover" src={imageSource(dish)} alt="" />}
              <div>
                <div className="font-serif text-sm text-[#403a34]">{dish.title}</div>
                <div className="mt-1 text-[11px] text-[#817970]">{dish.price} × {quantity}</div>
                <div className="mt-1 flex items-center gap-2 text-xs text-[#817970]">
                  <button className="grid size-5 place-items-center rounded-full border border-[#e9e1d8] hover:bg-[#f7f3ee]" onClick={() => onChangeQuantity(id, -1)} type="button" aria-label={`Remove one ${dish.title}`}>−</button>
                  <span>{quantity}</span>
                  <button className="grid size-5 place-items-center rounded-full border border-[#e9e1d8] hover:bg-[#f7f3ee]" onClick={() => onChangeQuantity(id, 1)} type="button" aria-label={`Add one ${dish.title}`}>+</button>
                </div>
              </div>
              <strong className="self-start text-xs text-[#403a34]">${(getPriceValue(dish.price) * quantity).toFixed(2)}</strong>
            </div>
          ))}
        </div>
        <div className="border-t border-[#ebe4db] bg-white p-5">
          <div className="mb-4 flex justify-between font-serif text-base text-[#403a34]"><span>Total</span><strong className="font-normal">${total.toFixed(2)}</strong></div>
          <button className="w-full rounded bg-[#c8542c] px-4 py-3 text-xs font-semibold tracking-[0.1em] text-white hover:bg-[#a8431f] disabled:cursor-not-allowed disabled:opacity-50" disabled={!cartItems.length} onClick={() => {
            if (onCheckoutRequest()) setCheckoutOpen(true);
          }} type="button">
            CHECKOUT
          </button>
        </div>
      </aside>
      {checkoutOpen && (
        <CheckoutModal
          cartItems={cartItems}
          total={total}
          onClose={() => {
            setCheckoutOpen(false);
            onClose();
          }}
          onSubmit={submitOrder}
        />
      )}
    </>
  );
}

// Điều phối tải menu, giỏ hàng, xác thực và tạo đơn.
export function MenuPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dishes, setDishes] = useState([]);
  const [isLoadingMenu, setIsLoadingMenu] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedDish, setSelectedDish] = useState(null);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [message, setMessage] = useState("");
  // Tạo lookup id -> món để giỏ lấy được dữ liệu hiển thị mà chỉ lưu id/số lượng.
  const itemsById = useMemo(
    () => Object.fromEntries(dishes.map((dish) => [dish.id, dish])),
    [dishes],
  );
  // Áp dụng đồng thời điều kiện danh mục và chuỗi tìm kiếm trên tên/mô tả/danh mục.
  const query = search.trim().toLowerCase();
  const filteredDishes = dishes.filter((dish) => {
    const matchesCategory = category === "all" || normalizeCategory(dish.category) === category;
    const matchesSearch = `${dish.title} ${dish.description} ${dish.category}`.toLowerCase().includes(query);
    if (matchesCategory && matchesSearch) {
      return true;
    }
    return false;
  });
  // Tính tổng số món trong giỏ để hiển thị badge và nút mở giỏ.
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Tải danh sách món từ API khi trang menu được mở.
  useEffect(() => {
    let isMounted = true;
    getMenuItems()
      .then((items) => {
        if (isMounted) setDishes(items);
      })
      .catch((error) => {
        console.error("Could not load menu from the Menu resource:", error);
        if (isMounted) setMenuError("Could not load the menu. Please try again later.");
      })
      .finally(() => {
        if (isMounted) setIsLoadingMenu(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Đóng popup chi tiết hoặc giỏ hàng bằng phím Escape.
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setSelectedDish(null);
        setCartOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Kiểm tra đăng nhập rồi thêm món vào giỏ và mở giỏ hàng.
  function addToCart(dish) {
    if (!user) {
      navigate(ROUTES.LOGIN, { state: { redirectTo: ROUTES.MENU } });
      return;
    }

    setCart((currentCart) => addCartItem(currentCart, dish));
    setSelectedDish(null);
    setMessage(`${dish.title} added to cart.`);
    setCartOpen(true);
  }

  // Cập nhật số lượng món trong giỏ.
  function changeQuantity(id, difference) {
    setCart(changeCartItem(cart, id, difference));
  }

  // Gửi đơn kèm thông tin giao hàng lên API và xóa giỏ sau khi thành công.
  async function placeOrder(items, total, checkoutDetails) {
    if (!user) {
      navigate(ROUTES.LOGIN, { state: { redirectTo: ROUTES.MENU } });
      return;
    }

    await createOrder(user, items, total, checkoutDetails);
    setCart([]);
    setMessage("Your order has been placed.");
  }

  // Yêu cầu đăng nhập trước khi cho khách mở checkout.
  function openCheckout() {
    if (!user) {
      navigate(ROUTES.LOGIN, { state: { redirectTo: ROUTES.MENU } });
      return false;
    }

    return true;
  }

  return (
    <div className="min-h-screen bg-[#f7f3ee] font-sans">
      <NavigationBar />
      <MenuControls
        category={category}
        onCategoryChange={setCategory}
        search={search}
        onSearch={setSearch}
      />
      <main className="px-5 py-7 sm:px-8 sm:pb-20">
        <section className="mx-auto grid max-w-7xl grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-4" aria-live="polite">
          {isLoadingMenu && <p className="col-span-full py-8 text-center text-sm text-[#7a756c]">Loading menu...</p>}
          {menuError && <p className="col-span-full py-8 text-center text-sm text-[#a43e2d]" role="alert">{menuError}</p>}
          {!isLoadingMenu && !menuError && filteredDishes.map((dish) => (
            <article className="min-w-0 overflow-hidden rounded-xl border border-[#e5e0d8] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg" key={dish.id}>
              <button className="w-full cursor-pointer bg-transparent p-0 text-left text-inherit" onClick={() => setSelectedDish(dish)} type="button">
                <div className="relative aspect-[1.72/1] overflow-hidden bg-[#ddd5cb]">
                  {imageSource(dish) && <img className="size-full object-cover" src={imageSource(dish)} alt={dish.title} />}
                  <span className="absolute right-3 top-3 min-w-12 rounded-full bg-[#f9f6f1]/95 px-3 py-1.5 text-center font-serif text-sm">{dish.price}</span>
                </div>
                <div className="p-5">
                  <h2 className="font-serif text-xl font-medium">{dish.title}</h2>
                  <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.1em] text-[#ac5e43]">{dish.category}</span>
                  <p className="mt-3.5 text-xs leading-6 text-[#8c8780]">{dish.description}</p>
                </div>
              </button>
            </article>
          ))}
        </section>
        {!isLoadingMenu && !menuError && !filteredDishes.length && <p className="mx-auto mt-8 max-w-7xl text-center text-sm text-[#7a756c]">No dishes match your search.</p>}
        <p className="mt-4 min-h-5 text-center text-xs text-[#4f7b5f]" role="status">{message}</p>
      </main>
      {selectedDish && (
        <DishModal dish={selectedDish} onClose={() => setSelectedDish(null)} onAdd={addToCart} />
      )}
      {cartCount > 0 && (
        <button className="fixed bottom-5 right-5 z-[105] grid size-14 place-items-center rounded-full bg-[#261d18] text-xl text-white shadow-xl" onClick={() => setCartOpen(true)} type="button" aria-label="Open cart">
          <span aria-hidden="true">🛒</span><span className="absolute -right-1.5 -top-1.5 grid min-w-6 place-items-center rounded-full bg-[#c8542c] px-1.5 py-1 text-[11px] font-semibold text-white">{cartCount}</span>
        </button>
      )}
      {cartOpen && (
        <MenuCart
          cart={cart}
          itemsById={itemsById}
          onClose={() => setCartOpen(false)}
          onChangeQuantity={changeQuantity}
          onCheckout={placeOrder}
          onCheckoutRequest={openCheckout}
        />
      )}
    </div>
  );
}
