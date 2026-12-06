// Trang manager bao gồm công cụ staff và chức năng quản lý menu.
import { useState } from "react";
import { ActiveOrders } from "../staff/ActiveOrders.jsx";
import { AccountDashboard } from "../account/shared/AccountDashboard.jsx";
import {
  OrderHistory,
  ProfileCard,
} from "../account/shared/AccountShared.jsx";
import { MANAGER_TABS } from "../account/shared/AccountHelpers.js";
import { MenuManagement } from "./MenuManagement.jsx";

// Manager có đầy đủ công cụ staff cùng tab riêng để quản lý menu.
export function ManagerDashboardPage({ user, onProfileUpdate }) {
  // Theo dõi section được chọn để chỉ render nội dung đang cần xem.
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <AccountDashboard
      user={user}
      tabs={MANAGER_TABS}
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
      {activeTab === "menu-management" && <MenuManagement />}
    </AccountDashboard>
  );
}