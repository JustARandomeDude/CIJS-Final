// Đổi BASE_URL thành DOMAIN_APP thật của server Mockup API
const BASE_URL = "http://localhost:3000";
const API_KEY = "6b0ac94e7f79a1075af41f3d";
const RESOURCE = "Users";
const url = (path = "") => `${BASE_URL}/api/resources${path}?apiKey=${API_KEY}`;
const show = async (res) => {
  console.log(res.status, res.statusText);
  console.log(JSON.stringify(await res.json().catch(() => ({})), null, 2));
};

// POST /api/resources/RESOURCE_NAME (thêm từng item vào Users)
const users = [
  { id: "DEMO-CUSTOMER-1", name: "Demo Customer One", email: "customer1@moc.test", password: "customer123", phone: "", staff: false },
  { id: "DEMO-CUSTOMER-2", name: "Demo Customer Two", email: "customer2@moc.test", password: "customer123", phone: "", staff: false },
  { id: "DEMO-STAFF-1", name: "Demo Staff One", email: "staff1@moc.test", password: "staff123", phone: "", staff: true },
  { id: "DEMO-STAFF-2", name: "Demo Staff Two", email: "staff2@moc.test", password: "staff123", phone: "", staff: true },
];
(async () => {
  for (const u of users) {
    console.log("--- Thêm", u.id);
    await show(await fetch(url("/" + RESOURCE), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(u),
    }));
  }
})();
