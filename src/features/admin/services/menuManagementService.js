// Chuyển dữ liệu form thành schema Menu API và cung cấp thao tác thêm/sửa món.
import {
  createResourceRecord,
  updateResourceRecord,
} from "../../../api/apiClient.js";
import { getPriceValue } from "../../menu/services/menuService.js";

function toMenuRecord(menuItem) {
  // Đổi tên field giao diện/API và đưa giá về dạng số trước khi lưu.
  return {
    name: menuItem.title,
    category: menuItem.category,
    price: getPriceValue(menuItem.price),
    desc: menuItem.description,
    image: menuItem.image,
    history: menuItem.story,
    ingredients: menuItem.ingredients,
  };
}

export function addMenuItem(menuItem) {
  return createResourceRecord("Menu", toMenuRecord(menuItem));
}

export function updateMenuItem(recordId, menuItem) {
  return updateResourceRecord("Menu", recordId, toMenuRecord(menuItem));
}
