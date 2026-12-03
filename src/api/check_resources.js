import { inspectResource } from "./apiClient.js";

const RESOURCES = ["Users", "Menu"];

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

// Print both resource responses in the browser console when the app starts.
Promise.all(RESOURCES.map(printResource));
