// Cửa xuất chung giao diện menu và hàm service phục vụ giỏ hàng.
export { MenuPage } from "./components/index.js";
export {
  addCartItem,
  changeCartItem,
  getMenuItems,
  getPriceValue,
  normalizeCategory,
} from "./services/menuService.js";
