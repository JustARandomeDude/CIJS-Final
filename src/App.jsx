// Khai báo context xác thực và ánh xạ URL đến trang phù hợp với từng vai trò.
import { useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import {
  AuthContext,
  ProtectedRoute,
} from "./features/auth/index.js";
import { MenuPage } from "./features/menu/index.js";
import { ROUTES } from "./constants/routes.js";
import { HomePage } from "./pages/HomePage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import { UserAccountPage } from "./pages/user/UserAccountPage.jsx";
import { StaffDashboardPage } from "./pages/staff/StaffDashboardPage.jsx";
import { ManagerDashboardPage } from "./pages/manager/ManagerDashboardPage.jsx";
import { NotFoundPage } from "./pages/NotFoundPage.jsx";

function App() {
  const [user, setUser] = useState(null);

  // Lưu người dùng sau khi form xác thực đăng nhập thành công.
  function handleLogin(nextUser) {
    setUser(nextUser);
  }

  // Xóa phiên đăng nhập hiện tại khi người dùng sign out.
  function handleLogout() {
    setUser(null);
  }

  // Đồng bộ hồ sơ mới vào state gốc để các trang dùng cùng thông tin.
  function handleProfileUpdate(nextUser) {
    setUser(nextUser);
  }

  // Cấp phiên người dùng cho toàn ứng dụng để navigation và các trang có thể đọc.
  return (
    <AuthContext.Provider value={{ user, onLogout: handleLogout }}>
      {/* Khai báo route chính; các route tài khoản được bảo vệ theo phiên và role. */}
      <Routes>
        <Route path={ROUTES.HOME} element={<HomePage user={user} />} />
        <Route path={ROUTES.MENU} element={<MenuPage />} />
        <Route
          path={ROUTES.LOGIN}
          element={<AuthPage onLogin={handleLogin} />}
        />
        <Route
          path={ROUTES.SIGNUP}
          element={<AuthPage onLogin={handleLogin} />}
        />
        <Route
          path={ROUTES.ACCOUNT}
          element={
            <ProtectedRoute user={user}>
              <UserAccountPage
                user={user}
                onProfileUpdate={handleProfileUpdate}
              />
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.STAFF}
          element={
            <ProtectedRoute user={user} staffOnly>
              {user?.role === "manager" ? (
                <ManagerDashboardPage
                  user={user}
                  onProfileUpdate={handleProfileUpdate}
                />
              ) : (
                <StaffDashboardPage
                  user={user}
                  onProfileUpdate={handleProfileUpdate}
                />
              )}
            </ProtectedRoute>
          }
        />
        {/* Redirect URL HTML cũ sang SPA route tương ứng. */}
        <Route
          path="/pages/menu/menu.html"
          element={<Navigate to={ROUTES.MENU} replace />}
        />
        <Route
          path="/pages/auth/auth.html"
          element={<Navigate to={ROUTES.LOGIN} replace />}
        />
        <Route
          path="/pages/account/account.html"
          element={<Navigate to={ROUTES.ACCOUNT} replace />}
        />
        <Route
          path="/pages/account/staff.html"
          element={<Navigate to={ROUTES.STAFF} replace />}
        />
        <Route path="*" element={<NotFoundPage user={user} />} />
      </Routes>
    </AuthContext.Provider>
  );
}

export default App;
