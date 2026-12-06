// Trang tài khoản của customer, chỉ gồm hồ sơ cá nhân và các đơn của họ.
import { useState } from "react";
import { AccountDashboard } from "../account/shared/AccountDashboard.jsx";
import {
  OrderHistory,
  ProfileCard,
} from "../account/shared/AccountShared.jsx";
import { ACCOUNT_TABS } from "../account/shared/AccountHelpers.js";

// User chỉ có hồ sơ cá nhân và lịch sử các đơn của chính mình.
export function UserAccountPage({ user, onProfileUpdate }) {
  // Tab mặc định là hồ sơ; sidebar đổi nội dung mà không rời trang.
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <AccountDashboard
      user={user}
      tabs={ACCOUNT_TABS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {activeTab === "profile" && (
        <ProfileCard
          user={user}
          isStaffPage={false}
          onProfileUpdate={onProfileUpdate}
        />
      )}
      {activeTab === "orders" && (
        <OrderHistory user={user} isStaffPage={false} />
      )}
    </AccountDashboard>
  );
}