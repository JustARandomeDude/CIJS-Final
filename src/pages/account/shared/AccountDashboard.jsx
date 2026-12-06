// Tạo khung chung cho navigation, sidebar tab và nội dung từng trang tài khoản.
import { NavigationBar } from "../../../components/navigation/index.js";
import { AccountSidebar } from "./AccountShared.jsx";

// Khung trang tài khoản dùng chung; từng vai trò quyết định nội dung tab.
export function AccountDashboard({
  user,
  tabs,
  activeTab,
  onSelectTab,
  isStaffPage = false,
  children,
}) {
  return (
    <div className="min-h-screen bg-[#f7f3ec] font-sans text-[#2a201b]">
      <NavigationBar />
      <main className="mx-auto grid w-[calc(100%-2rem)] max-w-5xl gap-7 pb-16 pt-9 md:grid-cols-[230px_minmax(0,1fr)] md:gap-10 md:pt-12">
        <AccountSidebar
          user={user}
          tabs={tabs}
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          isStaffPage={isStaffPage}
        />
        <section className="min-w-0">{children}</section>
      </main>
    </div>
  );
}