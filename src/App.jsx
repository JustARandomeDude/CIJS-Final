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
import { AccountPage, StaffPage } from "./pages/AccountPages.jsx";

function App() {
  const [user, setUser] = useState(null);

  function handleLogin(nextUser) {
    setUser(nextUser);
  }

  function handleLogout() {
    setUser(null);
  }

  function handleProfileUpdate(nextUser) {
    setUser(nextUser);
  }

  return (
    <AuthContext.Provider value={{ user, onLogout: handleLogout }}>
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
              <AccountPage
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
              <StaffPage
                user={user}
                onProfileUpdate={handleProfileUpdate}
              />
            </ProtectedRoute>
          }
        />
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
        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
    </AuthContext.Provider>
  );
}

export default App;
