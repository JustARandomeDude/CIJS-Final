// Đổi BASE_URL thành DOMAIN_APP thật của server Mockup API
const BASE_URL = "http://localhost:3000";
const API_KEY = "6b0ac94e7f79a1075af41f3d";
const RESOURCE = "Users";
const url = (path = "") => `${BASE_URL}/api/resources${path}?apiKey=${API_KEY}`;
const show = async (res) => {
  console.log(res.status, res.statusText);
  console.log(JSON.stringify(await res.json().catch(() => ({})), null, 2));
};

// DELETE /api/resources/RESOURCE_NAME/data_id
// Chạy: node 8_delete_data.js DEMO-CUSTOMER-2
const itemId = process.argv[2];
if (!itemId) {
  console.log("Thiếu id. Ví dụ: node 8_delete_data.js DEMO-CUSTOMER-2");
  process.exit(1);
}
(async () => {
  const list = await (await fetch(url("/" + RESOURCE))).json();
  const item = (list.data?.data || []).find((x) => x.id === itemId);
  if (!item) {
    console.log("Không tìm thấy item có id =", itemId);
    process.exit(1);
  }
  await show(await fetch(url("/" + RESOURCE + "/" + item._id), {
    method: "DELETE",
  }));
})();
