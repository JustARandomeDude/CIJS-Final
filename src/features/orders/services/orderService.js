// Order records live in the Order API resource; the cart remains in page state.
import {
  createResourceRecord,
  deleteResourceRecord,
  getResourceRecords,
  updateResourceRecord,
} from "../../../api/apiClient.js";
import { getPriceValue } from "../../menu/services/menuService.js";

const ORDER_RESOURCE = "Order";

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

async function fetchOrders() {
  const records = await getResourceRecords(ORDER_RESOURCE);
  return records.map(normalizeOrder);
}

export function getOrders() {
  return fetchOrders();
}

export async function getUserOrders(userId) {
  if (userId === undefined || userId === null || userId === "") {
    throw new Error("Cannot load order history: user id is missing.");
  }

  const orders = await fetchOrders();
  return orders.filter((order) => order.userId === String(userId));
}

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

export function removeOrder(recordId) {
  return deleteResourceRecord(ORDER_RESOURCE, recordId);
}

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
