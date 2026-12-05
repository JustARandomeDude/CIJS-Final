// Demo authentication backed by the Users resource.
import {
  createResourceRecord,
  getResourceRecords,
} from "../../../api/apiClient.js";

const USERS_RESOURCE = "Users";

function makePublicUser(user) {
  const validRoles = ["customer", "staff", "manager"];
  const role = validRoles.includes(user.role)
    ? user.role
    : user.staff
      ? "staff"
      : "customer";

  return {
    id: String(user.id ?? user._id),
    recordId: user._id ? String(user._id) : null,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role,
  };
}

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
