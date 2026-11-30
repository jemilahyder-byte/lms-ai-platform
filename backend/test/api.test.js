const test = require("node:test");
const assert = require("node:assert/strict");

const base = "http://127.0.0.1:4000/api";

async function request(path, options = {}) {
  return fetch(base + path, {
    ...options,
    signal: AbortSignal.timeout(10000),
  });
}

test("Profile requires login", async () => {
  const response = await request("/auth/me");
  assert.equal(response.status, 401);
  await response.text();
});

test("Notifications require login", async () => {
  const response = await request("/notifications");
  assert.equal(response.status, 401);
  await response.text();
});

test("Invalid token is rejected", async () => {
  const response = await request("/auth/me", {
    headers: {
      Authorization: "Bearer invalid-token",
    },
  });
  assert.equal(response.status, 401);
  await response.text();
});

test("Empty registration is rejected", async () => {
  const response = await request("/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({}),
  });
  assert.equal(response.status, 400);
  await response.text();
});