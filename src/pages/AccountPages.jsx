// Trang hồ sơ, lịch sử đơn và công cụ nhân viên; nghiệp vụ được gọi từ features.
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { NavigationBar } from "../components/navigation/index.js";
import { ROUTES } from "../constants/routes.js";
import { addMenuItem } from "../features/admin/index.js";
import {
  getOrders,
  getUserOrders,
  removeOrder,
  updateOrderStatus,
  OrderDetailsModal,
} from "../features/orders/index.js";
import { updateProfile } from "../features/profile/index.js";
import { useAuth } from "../features/auth/index.js";

// Các mục mà khách hàng và nhân viên nhìn thấy trong menu tài khoản.
const ACCOUNT_TABS = [
  { id: "profile", icon: "♙", label: "Profile Details" },
  { id: "orders", icon: "▣", label: "Order History" },
];

const STAFF_TABS = [
  ...ACCOUNT_TABS,
  { id: "active", icon: "▤", label: "Active Orders" },
];

const MANAGER_TABS = [
  ...STAFF_TABS,
  { id: "menu-management", icon: "♜", label: "Menu Management" },
];

// Menu bên trái cho phép chuyển giữa hồ sơ và các chức năng khác.
function AccountSidebar({
  user,
  tabs,
  activeTab,
  onSelectTab,
  isStaffPage,
}) {
  const introduction = isStaffPage
    ? "Manage restaurant operations"
    : "Manage your preferences";

  return (
    <aside>
      <h1 className="font-serif text-3xl font-normal">My Account</h1>
      <p className="text-xs text-[#918981]">{introduction}</p>

      <nav className="mt-7 grid gap-1" aria-label="Account sections">
        {tabs.map((tab) => (
          <button
            className={`flex items-center gap-3 rounded px-3.5 py-3 text-left text-xs transition-colors ${
              activeTab === tab.id
                ? "bg-[#2a201b] text-white"
                : "text-[#776f67] hover:bg-[#eee7df]"
            }`}
            key={tab.id}
            onClick={() => onSelectTab(tab.id)}
            type="button"
          >
            <span aria-hidden="true">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>

      {(user.role === "staff" || user.role === "manager") && !isStaffPage && (
        <Link
          className="mx-3.5 mt-5 block text-xs text-[#c8542c]"
          to={ROUTES.STAFF}
        >
          Staff dashboard
        </Link>
      )}
    </aside>
  );
}

// Biểu mẫu cho khách hàng hoặc nhân viên sửa thông tin cá nhân.
function ProfileCard({ user, isStaffPage, onProfileUpdate }) {
  const { onLogout } = useAuth();
  const [values, setValues] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
  });
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  function handleChange(event) {
    const fieldName = event.target.name;
    const fieldValue = event.target.value;

    setValues((oldValues) => ({
      ...oldValues,
      [fieldName]: fieldValue,
    }));
    setMessage("");
    setMessageIsError(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    setMessage("");

    try {
      const updatedUser = await updateProfile(user, {
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        phone: values.phone.trim(),
      });
      onProfileUpdate(updatedUser);
      setValues({
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
      });
      setMessage("Your profile has been updated.");
      setMessageIsError(false);
    } catch (error) {
      console.error("Profile update failed:", error);
      setMessage(
        error.message === "An account with that name or email already exists."
          ? error.message
          : "Could not update your profile. Please try again.",
      );
      setMessageIsError(true);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <article className="rounded-xl border border-[#e4d9d0] bg-white p-6 shadow-sm sm:p-9">
      <h2 className="font-serif text-2xl font-normal">Profile Details</h2>
      <p className="text-xs text-[#918981]">
        Update your personal information and contact details.
      </p>

      <form className="mt-7 grid w-full max-w-md gap-2" onSubmit={handleSubmit}>
        <label
          className="mt-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#504842]"
          htmlFor="profileName"
        >
          Full Name
        </label>
        <input
          className="rounded border border-[#e4d9d0] bg-[#fbf7f2] px-3 py-2.5 text-xs outline-none focus:border-[#c8542c]"
          id="profileName"
          name="name"
          onChange={handleChange}
          required
          value={values.name}
        />

        <label
          className="mt-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#504842]"
          htmlFor="profileEmail"
        >
          Email Address
        </label>
        <input
          className="rounded border border-[#e4d9d0] bg-[#fbf7f2] px-3 py-2.5 text-xs outline-none focus:border-[#c8542c]"
          id="profileEmail"
          name="email"
          onChange={handleChange}
          required
          type="email"
          value={values.email}
        />

        <label
          className="mt-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#504842]"
          htmlFor="profilePhone"
        >
          Phone Number
        </label>
        <input
          className="rounded border border-[#e4d9d0] bg-[#fbf7f2] px-3 py-2.5 text-xs outline-none focus:border-[#c8542c]"
          id="profilePhone"
          name="phone"
          onChange={handleChange}
          type="tel"
          value={values.phone}
        />

        <div className="mt-3 flex flex-wrap gap-3">
          <button
            className="w-max rounded bg-[#c8542c] px-5 py-3 text-xs font-semibold tracking-[0.08em] text-white hover:bg-[#a8431f] disabled:cursor-wait disabled:opacity-60"
            disabled={isSaving}
            type="submit"
          >
            {isSaving ? "SAVING..." : "SAVE CHANGES"}
          </button>
          <button
            className="w-max rounded bg-[#1c1a17] px-5 py-3 text-xs font-semibold tracking-[0.08em] text-white hover:bg-black"
            onClick={onLogout}
            type="button"
          >
            SIGN OUT
          </button>
        </div>
        <p className={`min-h-4 text-xs ${messageIsError ? "text-[#a43e2d]" : "text-emerald-600"}`} role={messageIsError ? "alert" : "status"}>
          {message}
        </p>
      </form>

      {isStaffPage && (
        <p className="mt-4 text-xs text-[#918981]">
          Staff tools are available from the dashboard sections.
        </p>
      )}
    </article>
  );
}

// Trả về màu phù hợp với trạng thái của đơn hàng.
function getOrderStatusStyle(status) {
  if (status === "New") return "bg-blue-50 text-blue-700";
  if (status === "Preparing") return "bg-amber-50 text-amber-700";
  if (status === "Ready") return "bg-emerald-50 text-emerald-700";
  return "bg-stone-100 text-stone-700";
}

function formatOrderDate(value) {
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? value : new Date(timestamp).toLocaleString();
}

function getNewestOrders(orders) {
  return [...orders].sort(
    (first, second) =>
      Date.parse(second.createdAt) - Date.parse(first.createdAt),
  );
}

function OrderItems({ items }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasMoreItems = items.length > 3;
  const visibleItems = isExpanded ? items : items.slice(0, 3);

  if (items.length === 0) {
    return <p className="mt-2 text-xs text-[#817970]">No items listed.</p>;
  }

  return (
    <div className="mt-2 grid justify-items-start gap-1 text-xs text-[#817970]">
      {visibleItems.map((item, index) => (
        <p key={`${item.name || item.title || "item"}-${index}`}>
          {item.name || item.title || "Menu item"} × {item.quantity}
        </p>
      ))}
      {hasMoreItems && (
        <button
          aria-expanded={isExpanded}
          className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-[#c8542c] hover:underline"
          onClick={() => setIsExpanded((expanded) => !expanded)}
          type="button"
        >
          {isExpanded ? "Show fewer" : `Show ${items.length - 3} more`}
          <span aria-hidden="true">{isExpanded ? "▴" : "▾"}</span>
        </button>
      )}
    </div>
  );
}

function formatOrderTotal(order) {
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

// Danh sách đơn hàng, dùng được ở trang khách hàng và trang nhân viên.
function OrderList({ orders, onRemove, isBusy }) {
  if (orders.length === 0) {
    return <p className="py-7 text-xs text-[#918981]">No orders yet.</p>;
  }

  const newestFirst = getNewestOrders(orders);

  return (
    <div className="mt-8 grid gap-4">
      {newestFirst.map((order) => (
        <div
          className="flex flex-col justify-between gap-5 rounded-lg border border-[#e4d9d0] p-5 sm:flex-row sm:items-center"
          key={order.id}
        >
          <div className="min-w-0">
            {order.customerName && (
              <p className="mb-1 text-xs text-[#817970]">
                Customer: {order.customerName}
              </p>
            )}
            <div className="flex flex-wrap items-baseline gap-3">
              <strong className="text-sm">{order.id}</strong>
              <span className="text-[11px] text-[#817970]">
                {formatOrderDate(order.createdAt)}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#817970]">
              {order.items
                .map((item) => `${item.quantity}x ${item.name}`)
                .join(", ")}
            </p>
          </div>

          <div className="grid justify-items-start gap-2 sm:justify-items-end">
            <strong className="font-serif text-lg font-normal">
              ${Number(order.total).toFixed(2)}
            </strong>
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] ${getOrderStatusStyle(order.status)}`}
            >
              {order.status}
            </span>

            {onRemove && (
              <button
                className="rounded border border-red-300 bg-red-50 px-3 py-2 text-[10px] font-semibold text-red-700 hover:bg-red-100"
                onClick={() => onRemove(order.recordId)}
                disabled={isBusy}
                type="button"
              >
                Remove Order
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// Khách chỉ xem đơn của mình; staff có thể xem toàn bộ lịch sử.
function OrderHistory({ user, isStaffPage }) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyOrderId, setBusyOrderId] = useState("");
  const [error, setError] = useState("");
  const userId = user.recordId || user.id;

  useEffect(() => {
    let isMounted = true;
    const loadOrders = isStaffPage ? getOrders() : getUserOrders(userId);
    loadOrders
      .then((loadedOrders) => {
        if (isMounted) {
          setOrders(loadedOrders);
          setError("");
        }
      })
      .catch((loadError) => {
        console.error("Loading order history failed:", loadError);
        if (isMounted) {
          setError("Could not load order history. Please try again.");
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isStaffPage, userId]);

  async function handleRemoveOrder(orderId) {
    setBusyOrderId(orderId);
    setError("");
    try {
      await removeOrder(orderId);
      setOrders(
        isStaffPage ? await getOrders() : await getUserOrders(userId),
      );
    } catch (removeError) {
      console.error("Removing order failed:", removeError);
      setError("Could not remove the order. Please try again.");
    } finally {
      setBusyOrderId("");
    }
  }

  return (
    <article className="rounded-xl border border-[#e4d9d0] bg-white p-6 shadow-sm sm:p-9">
      <h2 className="font-serif text-2xl font-normal">Order History</h2>
      <p className="text-xs text-[#918981]">
        View your recent dining and takeout orders.
      </p>
      {isLoading ? (
        <p className="py-7 text-xs text-[#918981]">Loading orders...</p>
      ) : error ? (
        <p className="py-7 text-xs text-[#a43e2d]" role="alert">{error}</p>
      ) : (
        <OrderList
          orders={orders}
          onRemove={isStaffPage ? null : handleRemoveOrder}
          isBusy={Boolean(busyOrderId)}
        />
      )}
    </article>
  );
}

// Màn hình chỉ dành cho staff để xem, cập nhật hoặc xóa đơn đang có.
function ActiveOrders() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [detailsOrderId, setDetailsOrderId] = useState(null);
  const [busyOrderId, setBusyOrderId] = useState("");
  const [error, setError] = useState("");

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

  async function handleUpdateStatus(newStatus) {
    if (!selectedOrderId) return;

    setBusyOrderId(selectedOrderId);
    setError("");
    try {
      await updateOrderStatus(selectedOrderId, newStatus);
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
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

  const displayedOrders = getNewestOrders(orders);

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
        {isLoading ? (
          <p className="py-7 text-xs text-[#918981]">Loading active orders...</p>
        ) : orders.length === 0 && !error ? (
          <p className="py-7 text-xs text-[#918981]">No active orders.</p>
        ) : orders.length > 0 && <div className="mt-8 grid gap-4">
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
        </div>}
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

// Form nhân viên dùng để thêm món mới vào menu.
function MenuManagement() {
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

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

    setIsSubmitting(true);
    setMessage("");
    try {
      await addMenuItem(newMenuItem);
      form.reset();
      setMessage(`${title} was added to the menu.`);
      setMessageIsError(false);
    } catch (error) {
      console.error("Adding menu item failed:", error);
      setMessage("Could not add the menu item. Please try again.");
      setMessageIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <article className="rounded-xl border border-[#e4d9d0] bg-white p-6 shadow-sm sm:p-9">
      <h2 className="flex flex-wrap items-center gap-2 font-serif text-2xl font-normal">
        Add Menu Item
        <span className="rounded bg-[#f7e8e1] px-2 py-1 font-sans text-[9px] font-semibold tracking-[0.08em] text-[#c8542c]">
          MANAGER ONLY
        </span>
      </h2>
      <p className="text-xs text-[#918981]">
        Add a new dish to the restaurant&apos;s menu catalog.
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
            defaultValue=""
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
            placeholder="Rice noodles, Beef broth, Thai basil, Lime"
            required
          />
        </div>

        <button
          className="w-max rounded bg-[#c8542c] px-5 py-3 text-xs font-semibold tracking-[0.08em] text-white hover:bg-[#a8431f] disabled:cursor-wait disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "SAVING..." : "＋ SAVE MENU ITEM"}
        </button>
        <p className={`self-center text-xs ${messageIsError ? "text-[#a43e2d]" : "text-emerald-600"}`} role={messageIsError ? "alert" : "status"}>
          {message}
        </p>
      </form>
    </article>
  );
}

// Bố cục chung cho trang khách hàng và trang nhân viên.
function Dashboard({ user, onProfileUpdate, isStaffPage }) {
  const [activeTab, setActiveTab] = useState("profile");
  const isManager = user.role === "manager";
  const tabs = isStaffPage
    ? isManager
      ? MANAGER_TABS
      : STAFF_TABS
    : ACCOUNT_TABS;

  return (
    <div className="min-h-screen bg-[#f7f3ec] font-sans text-[#2a201b]">
      <NavigationBar />
      <main className="mx-auto grid w-[calc(100%-2rem)] max-w-5xl gap-7 pb-16 pt-9 md:grid-cols-[230px_minmax(0,1fr)] md:gap-10 md:pt-12">
        <AccountSidebar
          user={user}
          tabs={tabs}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          isStaffPage={isStaffPage}
        />
        <section className="min-w-0">
          {activeTab === "profile" && (
            <ProfileCard
              user={user}
              isStaffPage={isStaffPage}
              onProfileUpdate={onProfileUpdate}
            />
          )}
          {activeTab === "orders" && (
            <OrderHistory user={user} isStaffPage={isStaffPage} />
          )}
          {isStaffPage && activeTab === "active" && <ActiveOrders />}
          {isStaffPage && isManager && activeTab === "menu-management" && (
            <MenuManagement />
          )}
        </section>
      </main>
    </div>
  );
}

// Trang thông tin và đơn hàng của khách hàng.
export function AccountPage({ user, onProfileUpdate }) {
  return (
    <Dashboard
      user={user}
      onProfileUpdate={onProfileUpdate}
      isStaffPage={false}
    />
  );
}

// Trang dành cho nhân viên quản lý đơn và món ăn.
export function StaffPage({ user, onProfileUpdate }) {
  return (
    <Dashboard
      user={user}
      onProfileUpdate={onProfileUpdate}
      isStaffPage
    />
  );
}
