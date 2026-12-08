// Bảng đơn dành cho staff, có xem chi tiết, cập nhật trạng thái và xóa đơn.
import { useEffect, useState } from "react";
import { OrderDetailsModal, getOrders, removeOrder, updateOrderStatus } from "../../features/orders/index.js";
import {
  formatOrderDate,
  formatOrderTotal,
  getNewestOrders,
  getOrderStatusStyle,
} from "../account/shared/AccountHelpers.js";
import { OrderItems } from "../account/shared/AccountShared.jsx";

export function ActiveOrders() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [detailsOrderId, setDetailsOrderId] = useState(null);
  const [busyOrderId, setBusyOrderId] = useState("");
  const [error, setError] = useState("");

  // Tải đơn một lần khi tab mở và tránh setState nếu component đã đóng.

  useEffect(() => {
    let isMounted = true;
    getOrders()
      .then((loadedOrders) => {
        if (isMounted) setOrders(loadedOrders);
      })
      .catch((loadError) => {
        console.error("Loading active orders failed:", loadError);
        if (isMounted) {
          setError("Could not load active orders. Please try again.");
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Cập nhật trạng thái đơn đã chọn và đồng bộ lại giao diện.
  async function handleUpdateStatus(newStatus) {
    if (!selectedOrderId) return;

    setBusyOrderId(selectedOrderId);
    setError("");
    try {
      await updateOrderStatus(selectedOrderId, newStatus);
      setOrders((currentOrders) =>
        currentOrders.map((order) =>// map các order 
          order.recordId === selectedOrderId
            ? { ...order, status: newStatus }
            : order,
        ),
      );
      setSelectedOrderId(null);
    } catch (updateError) {
      console.error("Updating order status failed:", updateError);
      setError("Could not update the order status. Please try again.");
    } finally {
      setBusyOrderId("");
    }
  }

  // Xóa một đơn khỏi API và loại bỏ dòng tương ứng khỏi danh sách.
  async function handleRemoveOrder(orderId) {
    setBusyOrderId(orderId);
    setError("");
    try {
      await removeOrder(orderId);
      setOrders((currentOrders) =>
        currentOrders.filter((order) => order.recordId !== orderId),
      );
    } catch (removeError) {
      console.error("Removing order failed:", removeError);
      setError("Could not remove the order. Please try again.");
    } finally {
      setBusyOrderId("");
    }
  }

  // Tạo danh sách mới nhất trước để render mà không thay đổi thứ tự trong state.
  const displayedOrders = getNewestOrders(orders);
  let ordersContent;

  // Tách ba trạng thái hiển thị để phần JSX chính chỉ lo việc vẽ.
  if (isLoading) {
    ordersContent = (
      <p className="py-7 text-xs text-[#918981]">Loading active orders...</p>
    );
  } else if (orders.length === 0 && !error) {
    ordersContent = (
      <p className="py-7 text-xs text-[#918981]">No active orders.</p>
    );
  } else if (orders.length > 0) {
    ordersContent = (
      <div className="mt-8 grid gap-4">
        {displayedOrders.map((order) => (
          <div
            className="flex flex-col justify-between gap-5 rounded-lg border border-[#2a201b] p-5 sm:flex-row sm:items-center"
            key={order.recordId}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[11px] text-[#918981]">
                  {formatOrderDate(order.createdAt)}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] ${getOrderStatusStyle(order.status)}`}
                >
                  {order.status || "Unknown"}
                </span>
              </div>
              <OrderItems items={order.items} />
              {order.customerName && (
                <p className="mt-1 text-xs text-[#817970]">
                  Customer: {order.customerName}
                </p>
              )}
            </div>

            <div className="grid justify-items-start gap-3 sm:justify-items-end">
              <strong className="font-serif text-lg font-normal">
                {formatOrderTotal(order)}
              </strong>
              <div className="flex flex-wrap gap-2">
                <button
                  className="rounded border border-[#c8542c] bg-white px-3 py-2 text-[10px] font-semibold text-[#c8542c] hover:bg-[#fff3ed] disabled:cursor-wait disabled:opacity-60"
                  disabled={Boolean(busyOrderId)}
                  onClick={() => setDetailsOrderId(order.recordId)}
                  type="button"
                >
                  VIEW DETAILS
                </button>
                <button
                  className="rounded bg-[#2a201b] px-3 py-2 text-[10px] font-semibold tracking-[0.05em] text-white hover:bg-[#c8542c] disabled:cursor-wait disabled:opacity-60"
                  disabled={Boolean(busyOrderId)}
                  onClick={() => setSelectedOrderId(order.recordId)}
                  type="button"
                >
                  SET STATUS
                </button>
                <button
                  className="rounded border border-red-300 bg-red-50 px-3 py-2 text-[10px] font-semibold text-red-700 hover:bg-red-100 disabled:cursor-wait disabled:opacity-60"
                  disabled={Boolean(busyOrderId)}
                  onClick={() => handleRemoveOrder(order.recordId)}
                  type="button"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      <article className="rounded-xl border border-[#e4d9d0] bg-white p-6 shadow-sm sm:p-9">
        <h2 className="flex flex-wrap items-center gap-2 font-serif text-2xl font-normal">
          Active Orders
          <span className="rounded bg-[#f7e8e1] px-2 py-1 font-sans text-[9px] font-semibold tracking-[0.08em] text-[#c8542c]">
            STAFF ONLY
          </span>
        </h2>
        <p className="text-xs text-[#918981]">
          View incoming orders and update statuses.
        </p>

        {error && <p className="mt-5 text-xs text-[#a43e2d]" role="alert">{error}</p>}
        {ordersContent}
      </article>

      {selectedOrderId && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="statusTitle"
        >
          <button
            className="absolute inset-0 bg-black/60"
            onClick={() => setSelectedOrderId(null)}
            type="button"
            aria-label="Close status dialog"
          />
          <div className="relative z-[1] w-full max-w-sm rounded-xl bg-white p-8 shadow-2xl">
            <button
              className="absolute right-4 top-3 text-2xl text-[#918981]"
              onClick={() => setSelectedOrderId(null)}
              type="button"
              aria-label="Close dialog"
            >
              ×
            </button>
            <span className="rounded bg-[#f7e8e1] px-2 py-1 text-[9px] font-semibold tracking-[0.08em] text-[#c8542c]">
              ORDER STATUS
            </span>
            <h2 className="mt-3 font-serif text-2xl font-normal" id="statusTitle">
              Update Order
            </h2>
            <div className="mt-6 grid gap-2">
              {["New", "Preparing", "Ready", "Completed"].map((status) => (
                <button
                  className={`rounded border border-[#e4d9d0] px-3 py-3 text-left text-xs font-semibold uppercase tracking-[0.05em] transition-colors hover:brightness-95 ${getOrderStatusStyle(status)}`}
                  disabled={Boolean(busyOrderId)}
                  key={status}
                  onClick={() => handleUpdateStatus(status)}
                  type="button"
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {detailsOrderId && (
        <OrderDetailsModal
          order={orders.find((order) => order.recordId === detailsOrderId)}
          onClose={() => setDetailsOrderId(null)}
        />
      )}
    </>
  );
}

// Biểu mẫu dùng chung để thêm món mới hoặc cập nhật món hiện có.
