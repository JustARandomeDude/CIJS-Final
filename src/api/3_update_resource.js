// Đổi BASE_URL thành DOMAIN_APP thật của server Mockup API
const BASE_URL = "http://localhost:3000";
const API_KEY = "6b0ac94e7f79a1075af41f3d";
const RESOURCE = "Users";
const url = (path = "") => `${BASE_URL}/api/resources${path}?apiKey=${API_KEY}`;
const show = async (res) => {
  console.log(res.status, res.statusText);
  console.log(JSON.stringify(await res.json().catch(() => ({})), null, 2));
};

// PUT /api/resources/RESOURCE_NAME (chỉ đổi tên, tên mới phải duy nhất)
// Chạy: node 3_update_resource.js TenMoi
const newName = process.argv[2];
if (!newName) {
  console.log("Thiếu tên mới. Ví dụ: node 3_update_resource.js Accounts");
  process.exit(1);
}
(async () => {
  await show(await fetch(url("/" + RESOURCE), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: newName }),
  }));
})();
