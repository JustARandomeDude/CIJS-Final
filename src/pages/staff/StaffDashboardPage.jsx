// Trang staff hiển thị hồ sơ, lịch sử đơn tổng quát và Active Orders.
import { useState } from "react";
import { ActiveOrders } from "./ActiveOrders.jsx";
import { AccountDashboard } from "../account/shared/AccountDashboard.jsx";
import {
  OrderHistory,
  ProfileCard,
} from "../account/shared/AccountShared.jsx";
import { STAFF_TABS } from "../account/shared/AccountHelpers.js";

// Staff được dùng hồ sơ, lịch sử đơn tổng quát và bảng Active Orders.
export function StaffDashboardPage({ user, onProfileUpdate }) {
  // Chọn section hiện tại; các tab và nội dung được giới hạn theo quyền staff.
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <AccountDashboard
      user={user}
      tabs={STAFF_TABS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      isStaffPage
    >
      {activeTab === "profile" && (
        <ProfileCard
          user={user}
          isStaffPage
          onProfileUpdate={onProfileUpdate}
        />
      )}
      {activeTab === "orders" && (
        <OrderHistory user={user} isStaffPage />
      )}
      {activeTab === "active" && <ActiveOrders />}
    </AccountDashboard>
  );
}