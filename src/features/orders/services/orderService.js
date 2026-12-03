// Dịch vụ lưu đơn hàng và cập nhật trạng thái đơn.
export const ORDERS_KEY = "mocOrders";

// Đọc đơn hàng đã lưu; nếu chưa có thì trả về mảng rỗng.
export function getOrders() {
  return JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
}

// Lưu toàn bộ danh sách đơn hàng.
export function saveOrders(orders) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

// Tạo đơn mới từ các món trong giỏ hàng.
export function createOrder(items, total) {
  const orders = getOrders();
  const newOrder = {
    id: `ORD-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toLocaleString(),
    items: items.map(({ dish, quantity }) => ({
      name: dish.title,
      quantity,
      price: dish.price,
    })),
    total,
    status: "New",
  };

  saveOrders([...orders, newOrder]);
  return newOrder;
}

// Xóa một đơn theo mã đơn và trả về danh sách còn lại.
export function removeOrder(orderId) {
  const remainingOrders = getOrders().filter(
    (order) => order.id !== orderId,
  );
  saveOrders(remainingOrders);
  return remainingOrders;
}

// Cập nhật trạng thái của một đơn và trả về danh sách mới.
export function updateOrderStatus(orderId, status) {
  const updatedOrders = getOrders().map((order) => {
    if (order.id === orderId) {
      return { ...order, status };
    }
    return order;
  });

  saveOrders(updatedOrders);
  return updatedOrders;
}
