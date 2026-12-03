// Đổi BASE_URL thành DOMAIN_APP thật của server Mockup API
const BASE_URL = "http://localhost:3000";
const API_KEY = "6b0ac94e7f79a1075af41f3d";
const RESOURCE = "Users";
const url = (path = "") => `${BASE_URL}/api/resources${path}?apiKey=${API_KEY}`;
const show = async (res) => {
  console.log(res.status, res.statusText);
  console.log(JSON.stringify(await res.json().catch(() => ({})), null, 2));
};

// DELETE /api/resources/RESOURCE_NAME (mất toàn bộ dữ liệu liên quan!)
// Chạy: node 4_delete_resource.js --yes
if (!process.argv.includes("--yes")) {
  console.log("Xóa resource sẽ mất hết dữ liệu. Thêm --yes để xác nhận.");
  process.exit(1);
}
(async () => {
  await show(await fetch(url("/" + RESOURCE), { method: "DELETE" }));
})();
