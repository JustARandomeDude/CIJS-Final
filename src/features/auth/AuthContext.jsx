// Chia sẻ người dùng hiện tại và thao tác đăng xuất trong toàn ứng dụng.
import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

// Lấy context xác thực và báo lỗi ngay nếu component được dùng ngoài Provider.
export function useAuth() {
  const auth = useContext(AuthContext);

  if (!auth) {
    throw new Error("useAuth must be used inside AuthContext.Provider.");
  }

  return auth;
}
