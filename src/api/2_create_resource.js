// Đổi BASE_URL thành DOMAIN_APP thật của server Mockup API
const BASE_URL = "http://localhost:3000";
const API_KEY = "6b0ac94e7f79a1075af41f3d";
const RESOURCE = "Users";
const url = (path = "") => `${BASE_URL}/api/resources${path}?apiKey=${API_KEY}`;
const show = async (res) => {
  console.log(res.status, res.statusText);
  console.log(JSON.stringify(await res.json().catch(() => ({})), null, 2));
};

// POST /api/resources (name bắt buộc và duy nhất)
(async () => {
  await show(await fetch(url(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: RESOURCE }),
  }));
})();
