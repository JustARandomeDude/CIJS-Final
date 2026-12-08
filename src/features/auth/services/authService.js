// Đọc/ghi resource Users để xác thực và tạo tài khoản trong demo.
import {
  createResourceRecord,
  getResourceRecords,
} from "../../../api/apiClient.js";

const USERS_RESOURCE = "Users";

// Chỉ đưa thông tin cần cho giao diện ra ngoài, đồng thời chuẩn hóa role cũ.
function makePublicUser(user) {
  const validRoles = ["customer", "staff", "manager"];
  let role = "customer";
  // Nếu role không hợp lệ, dùng quy tắc cũ để tránh thay đổi quyền người dùng.
  if (validRoles.includes(user.role)) {
    role = user.role;
  } else if (user.staff) {
    role = "staff";
  }

  return {
    id: String(user.id ?? user._id),
    recordId: user._id ? String(user._id) : null,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role,
  };
}

// Tìm tài khoản theo email không phân biệt hoa thường rồi kiểm tra mật khẩu.
export async function login(email, password) {
  const users = await getResourceRecords(USERS_RESOURCE);
  const user = users.find(
    (savedUser) =>
      String(savedUser.email || "").toLowerCase() ===
        email.trim().toLowerCase() &&
      savedUser.password === password,
  );

  if (!user) return null;

  return makePublicUser(user);
}

// Kiểm tra trùng tên/email, tạo customer và tải lại record để trả id API chuẩn.
export async function signup(name, email, password) {
  const users = await getResourceRecords(USERS_RESOURCE);
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  const accountExists = users.some(
    (user) =>
      String(user.email || "").toLowerCase() === cleanEmail ||
      String(user.name || "").toLowerCase() === cleanName.toLowerCase(),
  );

  if (accountExists) return null;

  const newUser = {
    id: `USR-${Date.now().toString(36)}`,
    name: cleanName,
    email: cleanEmail,
    password,
    phone: "",
    role: "customer",
  };
  await createResourceRecord(USERS_RESOURCE, newUser);

  const createdUser = (await getResourceRecords(USERS_RESOURCE)).find(
    (user) => String(user.email || "").toLowerCase() === cleanEmail,
  );
  if (!createdUser) {
    throw new Error("The new account could not be loaded from Users.");
  }

  return makePublicUser(createdUser);
}
