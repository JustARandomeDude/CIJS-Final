import { inspectResource } from "./apiClient.js";

// Dùng để kiểm tra nhanh response của các resource trong console khi khởi chạy.
const RESOURCES = ["Users", "Menu"];

// In status/body của một resource và ghi riêng lỗi request để tiện debug API.
async function printResource(resourceName) {
  console.group(`API resource: ${resourceName}`);
  try {
    const result = await inspectResource(resourceName);
    console.log("HTTP status:", result.status, result.statusText);
    console.log("Response body:", JSON.stringify(result.body, null, 2));
    if (!result.ok) {
      console.error(`Request for "${resourceName}" failed.`);
    }
  } catch (error) {
    console.error(`Could not fetch "${resourceName}":`, error);
  } finally {
    console.groupEnd();
  }
}

// Kiểm tra song song Users và Menu mà không chặn quá trình render ứng dụng.
Promise.all(RESOURCES.map(printResource));
