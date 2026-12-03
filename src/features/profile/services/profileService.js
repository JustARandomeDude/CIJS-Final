// Update a profile in the Users API resource.
import {
  getResourceRecords,
  updateResourceRecord,
} from "../../../api/apiClient.js";

export async function updateProfile(user, newValues) {
  const users = await getResourceRecords("Users");
  const duplicate = users.some((savedUser) => {
    const isCurrentUser =
      String(savedUser._id || savedUser.id) ===
      String(user.recordId || user.id);
    return (
      !isCurrentUser &&
      (String(savedUser.email || "").toLowerCase() ===
        String(newValues.email || "").trim().toLowerCase() ||
        String(savedUser.name || "").toLowerCase() ===
          String(newValues.name || "").trim().toLowerCase())
    );
  });

  if (duplicate) {
    throw new Error("An account with that name or email already exists.");
  }

  await updateResourceRecord("Users", user.recordId, newValues);
  const updatedUser = { ...user, ...newValues };
  return updatedUser;
}
