// Kiểm tra thông tin trùng và cập nhật hồ sơ người dùng trong Users resource.
import {
  getResourceRecords,
  updateResourceRecord,
} from "../../../api/apiClient.js";

export async function updateProfile(user, newValues) {
  const users = await getResourceRecords("Users");
  // Bỏ qua chính record đang sửa rồi so trùng email/tên không phân biệt hoa thường.
  const duplicate = users.some((savedUser) => {
    const savedId = String(savedUser._id || savedUser.id);
    const currentId = String(user.recordId || user.id);
    if (savedId === currentId) {
      return false;
    }

    const savedEmail = String(savedUser.email || "").toLowerCase();
    const newEmail = String(newValues.email || "").trim().toLowerCase();
    const savedName = String(savedUser.name || "").toLowerCase();
    const newName = String(newValues.name || "").trim().toLowerCase();
    if (savedEmail === newEmail) {
      return true;
    }
    if (savedName === newName) {
      return true;
    }
    return false;
  });

  if (duplicate) {
    throw new Error("An account with that name or email already exists.");
  }

  // Ghi các trường mới lên API và trả về user đã được ghép để đồng bộ state ứng dụng.
  await updateResourceRecord("Users", user.recordId, newValues);
  const updatedUser = { ...user, ...newValues };
  return updatedUser;
}
