// Pop-up thanh toán dùng chung dữ liệu giỏ hàng và thu thập thông tin giao hàng.
import { useEffect, useState } from "react";

// Trả về đường dẫn hình ảnh an toàn để tránh render rỗng.
function imageSource(dish) {
  return dish.image || "";
}

// Đổi chuỗi giá có ký hiệu tiền tệ thành số để tính thành tiền từng dòng.
function lineTotal(dish, quantity) {
  const price = Number(dish.price.replace(/[^0-9.]/g, ""));
  return price * quantity;
}

// Hiển thị form checkout và màn hình xác nhận sau khi API tạo đơn thành công.
export function CheckoutModal({ cartItems, total, onClose, onSubmit }) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [submittedOrder, setSubmittedOrder] = useState(null);

  // Cho phép đóng popup bằng phím Escape trong khi chưa gửi đơn.
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape" && !isSubmitting) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSubmitting, onClose]);

  // Gửi thông tin giao hàng và tạo đơn, đồng thời hiển thị kết quả xác nhận.
  async function submitOrder(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setCheckoutError("");

    try {
      const createdOrder = await onSubmit({
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        notes: notes.trim(),
      });

      // Lưu thông tin xác nhận và tính tổng số phần món từ số lượng từng dòng giỏ.
      setSubmittedOrder({
        orderId: createdOrder?.orderNumber || createdOrder?.id || createdOrder?._id,
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
        total,
      });
    } catch (error) {
      console.error("Placing order failed:", error);
      setCheckoutError("Could not place your order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="checkoutTitle">
      <button className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} type="button" aria-label="Close checkout" />
      <div className="relative z-[1] flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#e2d9ce] bg-[#fffdf9] shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#ebe4db] px-5 py-4 sm:px-7">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#c8542c]">Mộc Restaurant</span>
            <h2 className="font-serif text-2xl font-normal text-[#403a34]" id="checkoutTitle">
              {submittedOrder ? "Order Confirmed" : "Checkout & Payment"}
            </h2>
          </div>
          <button className="grid size-9 place-items-center rounded-full text-2xl text-[#817970] hover:bg-[#f4efe8]" onClick={onClose} type="button" aria-label="Close checkout">×</button>
        </div>

        {submittedOrder ? (
          <div className="flex-1 overflow-y-auto px-6 py-8 text-center sm:px-10">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#edf5ef] text-3xl text-[#4f7b5f]">✓</div>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#c8542c]">
              Order {submittedOrder.orderId ? `#${submittedOrder.orderId}` : ""}
            </p>
            <h3 className="mt-2 font-serif text-3xl">Thank you, {submittedOrder.fullName}!</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#817970]">
              Your order of {submittedOrder.itemCount} {submittedOrder.itemCount === 1 ? "dish" : "dishes"} has been received.
            </p>
            <div className="mx-auto mt-6 max-w-md space-y-3 border border-[#ebe4db] bg-white p-5 text-left text-sm">
              <div className="flex justify-between gap-4 border-b border-[#ebe4db] pb-3"><span className="text-[#817970]">Total</span><strong className="text-[#c8542c]">${submittedOrder.total.toFixed(2)}</strong></div>
              <div className="flex justify-between gap-4 border-b border-[#ebe4db] pb-3"><span className="text-[#817970]">Payment</span><strong>Cash on Delivery</strong></div>
              <div className="flex justify-between gap-4 border-b border-[#ebe4db] pb-3"><span className="text-[#817970]">Phone</span><strong>{submittedOrder.phone}</strong></div>
              <div className="flex justify-between gap-4"><span className="shrink-0 text-[#817970]">Address</span><strong className="text-right">{submittedOrder.address}</strong></div>
            </div>
            <button className="mt-7 rounded bg-[#c8542c] px-10 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-white" onClick={onClose} type="button">Done</button>
          </div>
        ) : (
          <form className="flex-1 overflow-y-auto md:grid md:grid-cols-[minmax(0,7fr)_minmax(320px,5fr)]" onSubmit={submitOrder}>
            <div className="space-y-7 p-5 sm:p-8">
              <section>
                <h3 className="mb-4 flex items-center gap-2 font-serif text-lg"><span className="grid size-6 place-items-center rounded-full bg-[#c8542c] text-xs font-sans font-bold text-white">1</span>Delivery Details</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#403a34]">Full Name *
                    <input required value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-2 w-full rounded border border-[#ded8cf] bg-white px-3 py-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#c8542c]" placeholder="Nguyen Van A" />
                  </label>
                  <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#403a34]">Phone Number *
                    <input required type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-2 w-full rounded border border-[#ded8cf] bg-white px-3 py-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#c8542c]" placeholder="(555) 123-4567" />
                  </label>
                </div>
                <label className="mt-4 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#403a34]">Delivery Address *
                  <input required value={address} onChange={(event) => setAddress(event.target.value)} className="mt-2 w-full rounded border border-[#ded8cf] bg-white px-3 py-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#c8542c]" placeholder="Street address, apartment, district, city" />
                </label>
                <label className="mt-4 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#403a34]">Order Notes (Optional)
                  <textarea rows="2" value={notes} onChange={(event) => setNotes(event.target.value)} className="mt-2 w-full resize-none rounded border border-[#ded8cf] bg-white px-3 py-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#c8542c]" placeholder="Extra herbs, less spicy, gate code..." />
                </label>
              </section>

              <section>
                <h3 className="mb-4 flex items-center gap-2 font-serif text-lg"><span className="grid size-6 place-items-center rounded-full bg-[#c8542c] text-xs font-sans font-bold text-white">2</span>Payment Method</h3>
                <div className="flex items-start gap-3 rounded-lg border border-[#c8542c] bg-[#fff8f4] p-4">
                  <input checked readOnly type="radio" className="mt-1 accent-[#c8542c]" />
                  <div>
                    <strong className="block text-sm">Cash on Delivery</strong>
                    <span className="mt-1 block text-xs text-[#817970]">Pay with cash upon receiving your order</span>
                  </div>
                </div>
              </section>
            </div>

            <aside className="flex flex-col justify-between border-t border-[#ebe4db] bg-[#faf7f2] p-5 sm:p-8 md:border-l md:border-t-0">
              <div>
                <h3 className="mb-5 font-serif text-lg text-[#403a34]">Order Summary</h3>
                {/* Tóm tắt từng món; thành tiền mỗi dòng là đơn giá nhân số lượng. */}
                <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                  {cartItems.map(({ id, dish, quantity }) => (
                    <div className="grid grid-cols-[52px_1fr_auto] items-center gap-3 border-b border-[#ebe4db] py-2" key={id}>
                      {imageSource(dish) && <img className="size-[52px] rounded object-cover" src={imageSource(dish)} alt={dish.title} />}
                      <div>
                        <p className="font-serif text-sm text-[#403a34]">{dish.title}</p>
                        <p className="mt-1 text-[11px] text-[#817970]">{dish.price} × {quantity}</p>
                      </div>
                      <strong className="text-sm">${lineTotal(dish, quantity).toFixed(2)}</strong>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex justify-between border-t border-[#ebe4db] pt-4 font-serif text-xl">
                  <span>Total</span>
                  <strong className="font-normal text-[#c8542c]">${total.toFixed(2)}</strong>
                </div>
              </div>
              <div className="mt-7">
                {checkoutError && <p className="mb-3 text-xs text-[#a43e2d]" role="alert">{checkoutError}</p>}
                <button disabled={isSubmitting || cartItems.length === 0} className="w-full rounded bg-[#c8542c] px-4 py-4 text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-[#a8431f] disabled:cursor-wait disabled:opacity-60" type="submit">
                  {isSubmitting ? "Placing Order..." : `Confirm Order • $${total.toFixed(2)}`}
                </button>
                <p className="mt-3 text-center text-[10px] text-[#817970]">By placing your order, you agree to Mộc&apos;s delivery terms.</p>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
