// Cho manager xem danh sách món, chuyển sang form thêm/sửa và đồng bộ Menu API.
import { useEffect, useState } from "react";
import {
  addMenuItem,
  deleteMenuItem,
  updateMenuItem,
} from "../../features/admin/index.js";
import { getMenuItems } from "../../features/menu/services/menuService.js";

// Form này dùng chung cho thêm mới và chỉnh sửa; item có giá trị thì điền dữ liệu sẵn.
function MenuItemForm({ item, onCancel, onSaved, onDeleted }) {
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  let submitLabel = "＋ SAVE MENU ITEM";
  if (isSubmitting) {
    submitLabel = "SAVING...";
  } else if (item) {
    submitLabel = "▣ UPDATE MENU ITEM";
  }

  // Đọc các field của form, chuẩn hóa giá và tách nguyên liệu thành mảng trước khi lưu.
  async function handleSubmit(event) {
    event.preventDefault();
    // chuẩn hóa dữ liệu từ form
    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get("menuItemName")).trim();
    const newMenuItem = {
      title,
      category: String(formData.get("menuItemCategory")),
      price: `$${Number(formData.get("menuItemPrice")).toFixed(2)}`,
      image: String(formData.get("menuItemImage")).trim(),
      description: String(formData.get("menuItemDescription")).trim(),
      story: String(formData.get("menuItemStory")).trim(),
      ingredients: String(formData.get("menuItemIngredients"))
        .split(",")
        .map((ingredient) => ingredient.trim())
        .filter((ingredient) => ingredient.length > 0),
    };
    // Gọi API thêm hoặc cập nhật, hiển thị thông báo lỗi nếu thất bại.
    setIsSubmitting(true);
    setMessage("");
    try {
      if (item) {
        await updateMenuItem(item.id, newMenuItem);
      } else {
        await addMenuItem(newMenuItem);
        form.reset();
      }
      onSaved(title);
      setMessageIsError(false);
    } catch (error) {
      console.error("Saving menu item failed:", error);
      setMessage("Could not save the menu item. Please try again.");
      setMessageIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  }
  // Không làm gì nếu không có món đang sửa hoặc người dùng từ chối xác nhận.
  async function handleDelete() {
    if (!item || !window.confirm(`Delete "${item.title}" from the menu?`)) {
      return;
    }

    setIsDeleting(true);
    setMessage("");
    try {
      await deleteMenuItem(item.id);
      onDeleted(item.title);
    } catch (error) {
      console.error("Deleting menu item failed:", error);
      setMessage("Could not delete the menu item. Please try again.");
      setMessageIsError(true);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <article className="rounded-xl border border-[#e4d9d0] bg-white p-6 shadow-sm sm:p-9">
      <button
        className="mb-4 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#776f67] hover:text-[#c8542c]"
        onClick={onCancel}
        type="button"
      >
        ← Back to menu list
      </button>
      <h2 className="flex flex-wrap items-center gap-2 font-serif text-2xl font-normal">
        {item ? "Edit Menu Item" : "Add Menu Item"}
        <span className="rounded bg-[#f7e8e1] px-2 py-1 font-sans text-[9px] font-semibold tracking-[0.08em] text-[#c8542c]">
          MANAGER ONLY
        </span>
      </h2>
      <p className="text-xs text-[#918981]">
        {item
          ? "Update the dish details, story, and ingredients."
          : "Add a new dish to the restaurant's menu catalog."}
      </p>

      <form className="mt-7 grid gap-5 md:grid-cols-2" onSubmit={handleSubmit}>
        <div className="grid gap-2">
          <label className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#504842]" htmlFor="menuItemName">
            Item Name
          </label>
          <input
            className="rounded border border-[#e4d9d0] bg-[#fbf7f2] px-3 py-3 text-xs outline-none focus:border-[#c8542c]"
            id="menuItemName"
            name="menuItemName"
            defaultValue={item?.title || ""}
            placeholder="e.g., Bún Chả"
            required
          />
        </div>

        <div className="grid gap-2">
          <label className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#504842]" htmlFor="menuItemPrice">
            Price ($)
          </label>
          <input
            className="rounded border border-[#e4d9d0] bg-[#fbf7f2] px-3 py-3 text-xs outline-none focus:border-[#c8542c]"
            id="menuItemPrice"
            name="menuItemPrice"
            min="0"
            defaultValue={item ? Number(item.price.replace(/[^0-9.]/g, "")) : ""}
            placeholder="e.g., 14.50"
            required
            step="0.01"
            type="number"
          />
        </div>

        <div className="grid gap-2">
          <label className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#504842]" htmlFor="menuItemCategory">
            Category
          </label>
          <select
            className="rounded border border-[#e4d9d0] bg-[#fbf7f2] px-3 py-3 text-xs outline-none focus:border-[#c8542c]"
            id="menuItemCategory"
            name="menuItemCategory"
            required
            defaultValue={item?.category || ""}
          >
            <option value="" disabled>Select category...</option>
            <option value="Phở">Phở</option>
            <option value="Bánh Mì">Bánh Mì</option>
            <option value="Appetizers">Appetizers</option>
            <option value="Rice & Noodles">Rice</option>
            <option value="Beverages">Drinks</option>
          </select>
        </div>

        <div className="grid gap-2">
          <label className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#504842]" htmlFor="menuItemImage">
            Image URL
          </label>
          <input
            className="rounded border border-[#e4d9d0] bg-[#fbf7f2] px-3 py-3 text-xs outline-none focus:border-[#c8542c]"
            id="menuItemImage"
            name="menuItemImage"
            defaultValue={item?.image || ""}
            placeholder="https://example.com/image.jpg"
            type="url"
          />
        </div>

        <div className="grid gap-2 md:col-span-2">
          <label className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#504842]" htmlFor="menuItemDescription">
            Short Description
          </label>
          <textarea
            className="min-h-20 resize-y rounded border border-[#e4d9d0] bg-[#fbf7f2] px-3 py-3 text-xs outline-none focus:border-[#c8542c]"
            id="menuItemDescription"
            name="menuItemDescription"
            defaultValue={item?.description || ""}
            required
          />
        </div>

        <div className="grid gap-2 md:col-span-2">
          <label className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#504842]" htmlFor="menuItemStory">
            Detailed History / Story
          </label>
          <textarea
            className="min-h-20 resize-y rounded border border-[#e4d9d0] bg-[#fbf7f2] px-3 py-3 text-xs outline-none focus:border-[#c8542c]"
            id="menuItemStory"
            name="menuItemStory"
            defaultValue={item?.story || ""}
            required
          />
        </div>

        <div className="grid gap-2 md:col-span-2">
          <label className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#504842]" htmlFor="menuItemIngredients">
            Ingredients (Comma Separated)
          </label>
          <input
            className="rounded border border-[#e4d9d0] bg-[#fbf7f2] px-3 py-3 text-xs outline-none focus:border-[#c8542c]"
            id="menuItemIngredients"
            name="menuItemIngredients"
            defaultValue={(item?.ingredients || []).join(", ")}
            placeholder="Rice noodles, Beef broth, Thai basil, Lime"
            required
          />
        </div>

        <div className="flex flex-wrap gap-3 md:col-span-2">
          <button
            className="w-max rounded bg-[#c8542c] px-5 py-3 text-xs font-semibold tracking-[0.08em] text-white hover:bg-[#a8431f] disabled:cursor-wait disabled:opacity-60"
            disabled={isSubmitting || isDeleting}
            type="submit"
          >
            {submitLabel}
          </button>
          <button
            className="w-max rounded border border-[#e4d9d0] px-5 py-3 text-xs font-semibold tracking-[0.08em] text-[#504842] hover:bg-[#fbf7f2] disabled:cursor-wait disabled:opacity-60"
            disabled={isSubmitting || isDeleting}
            onClick={onCancel}
            type="button"
          >
            CANCEL
          </button>
          {item && (
            <button
              className="w-max rounded border border-red-300 bg-red-50 px-5 py-3 text-xs font-semibold tracking-[0.08em] text-red-700 hover:bg-red-100 disabled:cursor-wait disabled:opacity-60"
              disabled={isSubmitting || isDeleting}
              onClick={handleDelete}
              type="button"
            >
              {isDeleting ? "DELETING..." : "DELETE MENU ITEM"}
            </button>
          )}
        </div>
        <p className={`self-center text-xs md:col-span-2 ${messageIsError ? "text-[#a43e2d]" : "text-emerald-600"}`} role={messageIsError ? "alert" : "status"}>
          {message}
        </p>
      </form>
    </article>
  );
}

// Hiển thị danh sách món và chuyển sang biểu mẫu thêm/chỉnh sửa.
export function MenuManagement() {
  // State này quyết định đang tải dữ liệu, báo lỗi hay hiển thị form/list.
  const [dishes, setDishes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [message, setMessage] = useState("");
  const [editingItem, setEditingItem] = useState(null);
  const [isAdding, setIsAdding] = useState(false);

  // Lấy danh sách hiện tại từ API khi mở tab quản lý menu.
  useEffect(() => {
    let isMounted = true;
    getMenuItems()
      .then((items) => {
        if (isMounted) setDishes(items);
      })
      .catch((error) => {
        console.error("Could not load menu items for management:", error);
        if (isMounted) setListError("Could not load menu items. Please try again later.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Đóng form sau khi lưu và tải lại menu để phản ánh thay đổi trên server.
  async function handleSaved(title) {
    setEditingItem(null);
    setIsAdding(false);
    setMessage(`${title} was saved to the menu.`);
    setListError("");
    try {
      setDishes(await getMenuItems());
    } catch (error) {
      console.error("Could not refresh menu items after saving:", error);
      setListError("The item was saved, but the menu list could not be refreshed.");
    }
  }

  async function handleDeleted(title) {
    setEditingItem(null);
    setIsAdding(false);
    setMessage(`${title} was deleted from the menu.`);
    setListError("");
    try {
      setDishes(await getMenuItems());
    } catch (error) {
      console.error("Could not refresh menu items after deleting:", error);
      setListError("The item was deleted, but the menu list could not be refreshed.");
    }
  }

  // Chỉ một chế độ được render: form thêm, form sửa hoặc bảng danh sách.
  if (isAdding || editingItem) {
    return (
      <MenuItemForm
        key={editingItem?.id || "new"}
        item={editingItem}
        onCancel={() => {
          setEditingItem(null);
          setIsAdding(false);
        }}
        onDeleted={handleDeleted}
        onSaved={handleSaved}
      />
    );
  }

  return (
    <article className="rounded-xl border border-[#e4d9d0] bg-white p-6 shadow-sm sm:p-9">
      <h2 className="flex flex-wrap items-center gap-2 font-serif text-2xl font-normal">
        Menu Management
        <span className="rounded bg-[#f7e8e1] px-2 py-1 font-sans text-[9px] font-semibold tracking-[0.08em] text-[#c8542c]">
          MANAGER ONLY
        </span>
      </h2>
      <p className="mt-1 text-xs text-[#918981]">
        View and manage all dishes in the restaurant&apos;s menu catalog.
      </p>

      <div className="mt-7 overflow-x-auto rounded-lg border border-[#e4d9d0]">
        <table className="w-full min-w-[620px] border-collapse text-left">
          <thead className="bg-[#f3ece6] text-[10px] font-semibold uppercase tracking-[0.08em] text-[#665d55]">
            <tr>
              <th className="px-4 py-3">Dish Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e9e1d8] text-xs">
            {isLoading && (
              <tr><td className="px-4 py-6 text-center text-[#918981]" colSpan="4">Loading menu...</td></tr>
            )}
            {!isLoading && !listError && dishes.map((dish) => (
              <tr className="hover:bg-[#fdfaf7]" key={dish.id}>
                <td className="max-w-[360px] px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {dish.image ? (
                      <img className="size-10 shrink-0 rounded border border-[#e9e1d8] object-cover" src={dish.image} alt="" />
                    ) : (
                      <span className="grid size-10 shrink-0 place-items-center rounded bg-[#f3ece6] text-lg" aria-hidden="true">🍜</span>
                    )}
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[#2a201b]">{dish.title}</div>
                      <p className="mt-1 truncate text-[10px] text-[#918981]">{dish.description}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-[#f0e5dc] px-2.5 py-1 text-[10px] text-[#51463e]">{dish.category}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-serif text-sm">{dish.price}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#c8542c] hover:text-[#a8431f]"
                    onClick={() => setEditingItem(dish)}
                    type="button"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
            {!isLoading && !listError && !dishes.length && (
              <tr><td className="px-4 py-6 text-center text-[#918981]" colSpan="4">No menu items yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {listError && <p className="mt-4 text-xs text-[#a43e2d]" role="alert">{listError}</p>}
      {message && <p className="mt-4 text-xs text-emerald-700" role="status">{message}</p>}
      <button
        className="mt-6 rounded bg-[#c8542c] px-5 py-3 text-[10px] font-semibold tracking-[0.08em] text-white hover:bg-[#a8431f]"
        onClick={() => setIsAdding(true)}
        type="button"
      >
        ＋ ADD MENU ITEM
      </button>
    </article>
  );
}

