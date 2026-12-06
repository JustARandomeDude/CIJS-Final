// Đọc, chuẩn hóa và ghi đơn hàng vào API; giỏ vẫn được quản lý ở giao diện.
import {
  createResourceRecord,
  deleteResourceRecord,
  getResourceRecords,
  updateResourceRecord,
} from "../../../api/apiClient.js";
import { getPriceValue } from "../../menu/services/menuService.js";

const ORDER_RESOURCE = "Order";

// Chuẩn hóa dữ liệu API để dùng thống nhất id, userId và danh sách món.
function normalizeOrder(order) {
  const recordId = order._id ?? order.id;
  if (recordId === undefined || recordId === null) {
    throw new Error("An order record is missing its API id.");
  }

  return {
    ...order,
    id: String(order.orderNumber ?? order.id ?? order._id),
    recordId: String(recordId),
    userId: order.userId === undefined ? "" : String(order.userId),
    items: Array.isArray(order.items) ? order.items : [],
  };
}

// Tải toàn bộ đơn từ API Order.
async function fetchOrders() {
  const records = await getResourceRecords(ORDER_RESOURCE);
  return records.map(normalizeOrder);
}

// Cung cấp danh sách đơn cho các màn hình lịch sử và quản trị.
export function getOrders() {
  return fetchOrders();
}

// Lọc đơn theo người dùng hiện tại để hiển thị lịch sử cá nhân.
export async function getUserOrders(userId) {
  if (userId === undefined || userId === null || userId === "") {
    throw new Error("Cannot load order history: user id is missing.");
  }

  const orders = await fetchOrders();
  return orders.filter((order) => order.userId === String(userId));
}

// Tạo bản ghi đơn mới và lưu thông tin khách hàng, địa chỉ cùng danh sách món.
export function createOrder(user, items, total, checkoutDetails = {}) {
  const userId = user.recordId || user.id;
  if (!userId) {
    throw new Error("Cannot create an order: user id is missing.");
  }

  return createResourceRecord(ORDER_RESOURCE, {
    orderNumber: `ORD-${Date.now()}`,
    userId: String(userId),
    customerName: checkoutDetails.fullName || user.name || "",
    phone: checkoutDetails.phone || "",
    address: checkoutDetails.address || "",
    notes: checkoutDetails.notes || "",
    createdAt: new Date().toISOString(),
    // Lưu giá đơn vị theo từng dòng để giữ được tổng chính xác khi giá menu đổi sau này.
    items: items.map(({ dish, quantity }) => ({
      menuItemId: dish.id,
      name: dish.title,
      quantity,
      unitPrice: getPriceValue(dish.price),
      image: dish.image || "",
    })),
    total: Number(total),
    status: "New",
  });
}

// Xóa bản ghi đơn khỏi API Order.
export function removeOrder(recordId) {
  return deleteResourceRecord(ORDER_RESOURCE, recordId);
}

// Cập nhật trạng thái mà không làm mất các trường dữ liệu khác của đơn.
export async function updateOrderStatus(recordId, status) {
  const orders = await getResourceRecords(ORDER_RESOURCE);
  const order = orders.find(
    (record) => String(record._id ?? record.id) === String(recordId),
  );
  if (!order) {
    throw new Error(`Cannot update order: record ${recordId} was not found.`);
  }

  const orderData = { ...order, status };
  delete orderData._id;
  delete orderData.id;
  await updateResourceRecord(ORDER_RESOURCE, recordId, orderData);
}
