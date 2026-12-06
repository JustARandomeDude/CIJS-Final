const BASE_URL = "https://mindx-mockup-server.vercel.app";
const API_KEY = "6b0ac94e7f79a1075af41f3d";

function getResourceUrl(resourceName, recordId) {
  const resourcePath = `/api/resources/${encodeURIComponent(resourceName)}`;
  const recordPath = recordId ? `/${encodeURIComponent(recordId)}` : "";
  return `${BASE_URL}${resourcePath}${recordPath}?apiKey=${encodeURIComponent(API_KEY)}`;
}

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

async function request(resourceName, { recordId, method = "GET", data } = {}) {
  const response = await fetch(getResourceUrl(resourceName, recordId), {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  const result = await readBody(response);

  if (!response.ok) {
    const detail =
      typeof result === "string" ? result : result?.message || result?.error;
    throw new Error(
      `API ${method} ${resourceName} failed: ${response.status} ${response.statusText}${
        detail ? ` - ${detail}` : ""
      }`,
    );
  }

  return result;
}

function isResourceRecord(value, resourceName) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;

  if (resourceName === "Users") return typeof value.email === "string";

  if (resourceName === "Menu") {
    const hasName = typeof value.name === "string" || typeof value.title === "string";
    const hasMenuFields = ["price", "category", "desc", "history", "ingredients"]
      .some((field) => field in value);
    return hasName && hasMenuFields;
  }

  return "id" in value || "_id" in value;
}

function extractRecords(value, resourceName) {
  if (Array.isArray(value)) {
    return value.flatMap((item) => extractRecords(item, resourceName));
  }

  if (!value || typeof value !== "object") return [];
  if (value.name === resourceName && Array.isArray(value.data)) {
    return value.data.flatMap((item) => extractRecords(item, resourceName));
  }
  if (isResourceRecord(value, resourceName)) return [value];

  return Object.values(value).flatMap((item) =>
    extractRecords(item, resourceName),
  );
}

export async function inspectResource(resourceName) {
  const response = await fetch(getResourceUrl(resourceName));
  return {
    status: response.status,
    statusText: response.statusText,
    ok: response.ok,
    body: await readBody(response),
  };
}

export async function getResourceRecords(resourceName) {
  const response = await request(resourceName);
  return extractRecords(response, resourceName);
}

export function createResourceRecord(resourceName, data) {
  return request(resourceName, { method: "POST", data });
}

export function updateResourceRecord(resourceName, recordId, data) {
  if (!recordId) {
    throw new Error(`Cannot update ${resourceName}: API record ID is missing.`);
  }

  return request(resourceName, { recordId, method: "PUT", data });
}

export function deleteResourceRecord(resourceName, recordId) {
  if (!recordId) {
    throw new Error(`Cannot delete ${resourceName}: API record ID is missing.`);
  }

  return request(resourceName, { recordId, method: "DELETE" });
}
