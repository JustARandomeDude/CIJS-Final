// Chứa sidebar, form hồ sơ và các khối hiển thị/quản lý lịch sử đơn dùng chung.
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ROUTES } from "../../../constants/routes.js";
import { getUserOrders, removeOrder } from "../../../features/orders/index.js";
import { updateProfile } from "../../../features/profile/index.js";
import { useAuth } from "../../../features/auth/index.js";
import {
  formatOrderDate,
  getNewestOrders,
  getOrderStatusStyle,
} from "./AccountHelpers.js";

// Menu bên trái cho phép chuyển giữa hồ sơ và các chức năng khác.
export function AccountSidebar({
  user,
  tabs,
  activeTab,
  onSelectTab,
  isStaffPage,
}) {
  let introduction = "Manage your preferences";
  if (isStaffPage) {
    introduction = "Manage restaurant operations";
  }

  const canOpenStaffDashboard =
    (user.role === "staff" || user.role === "manager") && !isStaffPage;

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

      {canOpenStaffDashboard && (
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
export function ProfileCard({ user, isStaffPage, onProfileUpdate }) {
  const { onLogout } = useAuth();
  const [values, setValues] = useState({
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
  });
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Đồng bộ từng input vào state và xóa trạng thái thông báo cũ khi người dùng sửa.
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

  // Validate qua HTML form, cập nhật profile API rồi truyền user mới về App.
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

      // API có thể trả về lý do cụ thể; chỉ hiển thị nguyên văn lỗi đã biết.
      if (
        error.message === "An account with that name or email already exists."
      ) {
        setMessage(error.message);
      } else {
        setMessage("Could not update your profile. Please try again.");
      }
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

export function OrderItems({ items }) {
  const [isExpanded, setIsExpanded] = useState(false);
  // Thu gọn danh sách dài để tiết kiệm chỗ; nút mở rộng hiển thị toàn bộ món.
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

// Danh sách đơn hàng, dùng được ở trang khách hàng và trang nhân viên.
export function OrderList({ orders, onRemove, isBusy }) {
  if (orders.length === 0) {
    return <p className="py-7 text-xs text-[#918981]">No orders yet.</p>;
  }

  // Hiển thị bản sao đã sắp xếp mới nhất trước; nút xóa chỉ có khi được truyền callback.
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

// Mỗi tài khoản chỉ xem lịch sử đơn gắn với chính user đó.
export function OrderHistory({ user, isStaffPage }) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyOrderId, setBusyOrderId] = useState("");
  const [error, setError] = useState("");
  const userId = user.recordId || user.id;

  // Tải đơn theo id của user; danh sách toàn bộ đơn chỉ có ở Active Orders.
  useEffect(() => {
    let isMounted = true;
    getUserOrders(userId)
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
  }, [userId]);

  // Xóa đơn rồi tải lại lịch sử của user để giao diện khớp với API.
  async function handleRemoveOrder(orderId) {
    setBusyOrderId(orderId);
    setError("");
    try {
      await removeOrder(orderId);
      setOrders(await getUserOrders(userId));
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
