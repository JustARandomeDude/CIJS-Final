// Chuẩn hóa dữ liệu món từ API và cung cấp thao tác thuần cho giỏ hàng/giá.
import { getResourceRecords } from "../../../api/apiClient.js";

export async function getMenuItems() {
  // Chuẩn hóa alias, id, giá và nguyên liệu để các màn hình dùng cùng một shape.
  const menuItems = await getResourceRecords("Menu");
  return menuItems.map((dish) => {
    const id = dish.id ?? dish._id;
    if (id === undefined || id === null) {
      throw new Error("A menu item is missing its id.");
    }

    const title = dish.title || dish.name;
    if (!title) {
      throw new Error("A menu item is missing its name.");
    }

    if (dish.price === undefined || dish.price === null || dish.price === "") {
      throw new Error(`Menu item "${title}" is missing its price.`);
    }
    const priceValue = getPriceValue(dish.price);
    if (!Number.isFinite(priceValue)) {
      throw new Error(`Menu item "${title}" has an invalid price.`);
    }

    let ingredients = [];
    // API có thể trả nguyên liệu dạng mảng hoặc chuỗi cách nhau bằng dấu phẩy.
    if (Array.isArray(dish.ingredients)) {
      ingredients = dish.ingredients;
    } else if (typeof dish.ingredients === "string") {
      ingredients = dish.ingredients
        .split(",")
        .map((ingredient) => ingredient.trim())
        .filter(Boolean);
    }

    return {
      ...dish,
      id: String(id),
      title,
      description: dish.description || dish.desc || "",
      story: dish.story || dish.history || "",
      price: `$${priceValue.toFixed(2)}`,
      ingredients,
    };
  });
}

// Chuẩn hóa tên danh mục để so sánh được dấu tiếng Việt.
export function normalizeCategory(category) {
  const normalized = category
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (normalized.includes("pho")) return "pho";
  if (normalized.includes("banh-mi")) return "banh-mi";
  if (normalized.includes("appetizer")) return "appetizers";
  if (normalized.includes("beverage")) return "beverages";
  if (normalized.includes("rice") || normalized.includes("noodle")) {
    return "rice-noodles";
  }
  return normalized;
}

// Add an item to the in-memory cart; increase its quantity if already present.
export function addCartItem(cart, dish) {
  const existingItem = cart.find((item) => String(item.id) === dish.id);

  if (existingItem) {
    return cart.map((item) => {
      if (String(item.id) === dish.id) {
        return { ...item, id: dish.id, quantity: item.quantity + 1 };
      }
      return item;
    });
  }

  return [...cart, { id: dish.id, quantity: 1 }];
}

// Change quantity in the in-memory cart; remove items at zero.
export function changeCartItem(cart, id, amount) {
  return cart
    .map((item) => {
      if (String(item.id) === id) {
        return { ...item, quantity: item.quantity + amount };
      }
      return item;
    })
    .filter((item) => item.quantity > 0);
}

// Chuyển giá dạng "$12.00" thành số để tính tổng.
export function getPriceValue(price) {
  return Number(String(price).replace(/[^0-9.]/g, ""));
}
