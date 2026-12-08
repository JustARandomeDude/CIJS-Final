// Tập trung gửi request đến API, kiểm tra phản hồi và chuẩn hóa bản ghi resource.
const BASE_URL = "https://mindx-mockup-server.vercel.app";
const API_KEY = "6b0ac94e7f79a1075af41f3d";

// Mã hóa tên resource và id trước khi ghép thành URL API.
function getResourceUrl(resourceName, recordId) {
  const resourcePath = `/api/resources/${encodeURIComponent(resourceName)}`;
  const recordPath = recordId ? `/${encodeURIComponent(recordId)}` : "";
  return `${BASE_URL}${resourcePath}${recordPath}?apiKey=${encodeURIComponent(API_KEY)}`;
}

// Đọc response một lần; ưu tiên JSON nhưng vẫn giữ nguyên text khi server trả nội dung khác.
async function readBody(response) {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch (error) {
    if (error instanceof SyntaxError) return text;
    throw error;
  }
}

// Hàm request chung thiết lập method/body, kiểm tra HTTP status và báo lỗi có ngữ cảnh.
async function request(resourceName, { recordId, method = "GET", data } = {}) {
  const response = await fetch(getResourceUrl(resourceName, recordId), {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  const result = await readBody(response);

  if (!response.ok) {
    let detail = result;
    if (typeof result !== "string") {
      detail = result?.message || result?.error;
    }

    throw new Error(
      `API ${method} ${resourceName} failed: ${response.status} ${response.statusText}${
        detail ? ` - ${detail}` : ""
      }`,
    );
  }

  return result;
}

// Nhận diện record theo quy ước cấu trúc riêng của Users, Menu và resource khác.
function isResourceRecord(value, resourceName) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;

  if (resourceName === "Users") return typeof value.email === "string";

  if (resourceName === "Menu") {
    const hasName = typeof value.name === "string" || typeof value.title === "string";
    let hasMenuFields = false;
    const menuFields = ["price", "category", "desc", "history", "ingredients"];
    for (const field of menuFields) {
      if (field in value) {
        hasMenuFields = true;
        break;
      }
    }

    return hasName && hasMenuFields;
  }

  return "id" in value || "_id" in value;
}

// Tách record lồng nhau trong các định dạng response phổ biến của API.
function extractRecords(value, resourceName) {
  if (Array.isArray(value)) {
    const records = [];
    for (const item of value) {
      records.push(...extractRecords(item, resourceName));
    }
    return records;
  }

  if (!value || typeof value !== "object") return [];
  if (value.name === resourceName && Array.isArray(value.data)) {
    const records = [];
    for (const item of value.data) {
      records.push(...extractRecords(item, resourceName));
    }
    return records;
  }
  if (isResourceRecord(value, resourceName)) return [value];

  const records = [];
  for (const item of Object.values(value)) {
    records.push(...extractRecords(item, resourceName));
  }
  return records;
}

// Kiểm tra resource thô mà không biến lỗi HTTP thành kết quả thành công.
export async function inspectResource(resourceName) {
  const response = await fetch(getResourceUrl(resourceName));
  return {
    status: response.status,
    statusText: response.statusText,
    ok: response.ok,
    body: await readBody(response),
  };
}

// Lấy record đã chuẩn hóa từ nhiều cấu trúc response.
export async function getResourceRecords(resourceName) {
  const response = await request(resourceName);
  return extractRecords(response, resourceName);
}

// Tạo record mới bằng POST.
export function createResourceRecord(resourceName, data) {
  return request(resourceName, { method: "POST", data });
}

// Cập nhật record bằng PUT và dừng sớm nếu thiếu id.
export function updateResourceRecord(resourceName, recordId, data) {
  if (!recordId) {
    throw new Error(`Cannot update ${resourceName}: API record ID is missing.`);
  }

  return request(resourceName, { recordId, method: "PUT", data });
}

// Xóa record bằng DELETE và yêu cầu có id xác định.
export function deleteResourceRecord(resourceName, recordId) {
  if (!recordId) {
    throw new Error(`Cannot delete ${resourceName}: API record ID is missing.`);
  }

  return request(resourceName, { recordId, method: "DELETE" });
}
