// Pop-up chỉ đọc để nhân viên xem đầy đủ thông tin giao hàng và món trong đơn.
import { useEffect } from "react";

// Hiển thị thông tin đã lưu của một đơn và hỗ trợ đóng bằng phím Escape.
export function OrderDetailsModal({ order, onClose }) {
  // Đăng ký thao tác đóng popup bằng bàn phím.
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!order) return null;

  // Chuẩn hóa danh sách món để popup không lỗi khi dữ liệu API thiếu items.
  const items = Array.isArray(order.items) ? order.items : [];
  // Chuyển tổng API thành số; phần hiển thị kiểm tra hợp lệ trước khi format tiền.
  const total = Number(order.total);

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="orderDetailsTitle">
      <button className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} type="button" aria-label="Close order details" />
      <div className="relative z-[1] flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#e2d9ce] bg-[#fffdf9] shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#ebe4db] px-5 py-4 sm:px-7">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#c8542c]">Mộc Restaurant</span>
            <h2 className="font-serif text-2xl font-normal text-[#403a34]" id="orderDetailsTitle">Order Details</h2>
          </div>
          <button className="grid size-9 place-items-center rounded-full text-2xl text-[#817970] hover:bg-[#f4efe8]" onClick={onClose} type="button" aria-label="Close order details">×</button>
        </div>

        <div className="flex-1 overflow-y-auto md:grid md:grid-cols-[minmax(0,7fr)_minmax(320px,5fr)]">
          <div className="space-y-7 p-5 sm:p-8">
            <section>
              <h3 className="mb-4 flex items-center gap-2 font-serif text-lg">
                <span className="grid size-6 place-items-center rounded-full bg-[#c8542c] text-xs font-sans font-bold text-white">1</span>
                Delivery Details
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#403a34]">Full Name
                  <input readOnly value={order.customerName || ""} className="mt-2 w-full rounded border border-[#ded8cf] bg-[#f8f5f0] px-3 py-3 text-sm font-normal normal-case tracking-normal text-[#403a34]" />
                </label>
                <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#403a34]">Phone Number
                  <input readOnly value={order.phone || ""} className="mt-2 w-full rounded border border-[#ded8cf] bg-[#f8f5f0] px-3 py-3 text-sm font-normal normal-case tracking-normal text-[#403a34]" />
                </label>
              </div>
              <label className="mt-4 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#403a34]">Delivery Address
                <input readOnly value={order.address || ""} className="mt-2 w-full rounded border border-[#ded8cf] bg-[#f8f5f0] px-3 py-3 text-sm font-normal normal-case tracking-normal text-[#403a34]" />
              </label>
              <label className="mt-4 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#403a34]">Order Notes
                <textarea readOnly rows="2" value={order.notes || ""} className="mt-2 w-full resize-none rounded border border-[#ded8cf] bg-[#f8f5f0] px-3 py-3 text-sm font-normal normal-case tracking-normal text-[#403a34]" />
              </label>
            </section>

            <section>
              <h3 className="mb-4 flex items-center gap-2 font-serif text-lg">
                <span className="grid size-6 place-items-center rounded-full bg-[#c8542c] text-xs font-sans font-bold text-white">2</span>
                Payment Method
              </h3>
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
              <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {items.map((item, index) => {
                  // Giá dòng = đơn giá × số lượng; key dự phòng khi API thiếu id món.
                  const unitPrice = Number(item.unitPrice ?? item.price ?? 0);
                  const quantity = Number(item.quantity || 0);
                  return (
                    <div className="grid grid-cols-[52px_1fr_auto] items-center gap-3 border-b border-[#ebe4db] py-2" key={item.menuItemId || item.id || `${item.name}-${index}`}>
                      {item.image && <img className="size-[52px] rounded object-cover" src={item.image} alt={item.name || "Dish"} />}
                      <div>
                        <p className="font-serif text-sm text-[#403a34]">{item.name}</p>
                        <p className="mt-1 text-[11px] text-[#817970]">${unitPrice.toFixed(2)} × {quantity}</p>
                      </div>
                      <strong className="text-sm">${(unitPrice * quantity).toFixed(2)}</strong>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 flex justify-between border-t border-[#ebe4db] pt-4 font-serif text-xl">
                <span>Total</span>
                <strong className="font-normal text-[#c8542c]">${Number.isFinite(total) ? total.toFixed(2) : "0.00"}</strong>
              </div>
            </div>
            <button className="mt-7 w-full rounded bg-[#c8542c] px-4 py-4 text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-[#a8431f]" onClick={onClose} type="button">
              Close
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
