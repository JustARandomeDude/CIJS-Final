// Bảo vệ trang tài khoản và trang nhân viên khỏi người chưa đăng nhập.
import { Navigate } from "react-router";
import { ROUTES } from "../../../constants/routes.js";

export function ProtectedRoute({ user, staffOnly = false, children }) {
  // Chưa đăng nhập thì chuyển sang login trước khi render nội dung được bảo vệ.
  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  // Chặn customer khỏi các trang chỉ dành cho staff/manager.
  if (staffOnly && user.role !== "staff" && user.role !== "manager") {
    return <Navigate to={ROUTES.ACCOUNT} replace />;
  }

  return children;
}
