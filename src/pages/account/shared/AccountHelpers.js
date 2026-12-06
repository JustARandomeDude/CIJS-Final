// Các tab và hàm thuần dùng chung được đặt riêng để các trang không lặp logic.
export const ACCOUNT_TABS = [
  { id: "profile", icon: "♙", label: "Profile Details" },
  { id: "orders", icon: "▣", label: "Order History" },
];

export const STAFF_TABS = [
  ...ACCOUNT_TABS,
  { id: "active", icon: "▤", label: "Active Orders" },
];

export const MANAGER_TABS = [
  ...STAFF_TABS,
  { id: "menu-management", icon: "♜", label: "Menu Management" },
];

// Chọn màu trạng thái đơn hàng nhất quán ở lịch sử và bảng đơn đang xử lý.
export function getOrderStatusStyle(status) {
  if (status === "New") return "bg-blue-50 text-blue-700";
  if (status === "Preparing") return "bg-amber-50 text-amber-700";
  if (status === "Ready") return "bg-emerald-50 text-emerald-700";
  return "bg-stone-100 text-stone-700";
}

// Chuyển ngày API thành chuỗi hiển thị, giữ nguyên giá trị nếu không hợp lệ.
export function formatOrderDate(value) {
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? value : new Date(timestamp).toLocaleString();
}

// Sắp xếp bản sao để không làm thay đổi thứ tự dữ liệu trong state.
export function getNewestOrders(orders) {
  return [...orders].sort(
    (first, second) =>
      Date.parse(second.createdAt) - Date.parse(first.createdAt),
  );
}

// Tính tổng từ giá trên đơn, dùng giá từng món khi đơn cũ không có tổng.
export function formatOrderTotal(order) {
  if (order.total !== undefined && order.total !== null && order.total !== "") {
    const total = Number(order.total);
    if (Number.isFinite(total)) return `$${total.toFixed(2)}`;
  }

  let hasItemPrices = false;
  const totalFromItems = order.items.reduce((total, item) => {
    const rawPrice = item.unitPrice ?? item.price;
    if (rawPrice === undefined || rawPrice === null || rawPrice === "") {
      return total;
    }

    const price = Number(String(rawPrice).replace(/[^0-9.-]/g, ""));
    const quantity = Number(item.quantity);
    if (!Number.isFinite(price) || !Number.isFinite(quantity)) return total;

    hasItemPrices = true;
    return total + price * quantity;
  }, 0);

  return hasItemPrices ? `$${totalFromItems.toFixed(2)}` : "—";
}