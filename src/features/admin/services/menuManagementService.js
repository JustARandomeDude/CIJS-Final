// Create menu items in the Menu API resource.
import { createResourceRecord } from "../../../api/apiClient.js";
import { getPriceValue } from "../../menu/services/menuService.js";

export function addMenuItem(menuItem) {
  return createResourceRecord("Menu", {
    name: menuItem.title,
    category: menuItem.category,
    price: getPriceValue(menuItem.price),
    desc: menuItem.description,
    image: menuItem.image,
    history: menuItem.story,
    ingredients: menuItem.ingredients,
  });
}
