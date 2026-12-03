// Bảo vệ trang tài khoản và trang nhân viên khỏi người chưa đăng nhập.
import { Navigate } from "react-router";
import { ROUTES } from "../../../constants/routes.js";

export function ProtectedRoute({ user, staffOnly = false, children }) {
  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (staffOnly && !user.staff) {
    return <Navigate to={ROUTES.ACCOUNT} replace />;
  }

  return children;
}
