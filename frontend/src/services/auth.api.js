const API_URL = "http://localhost:3000";

async function request(path, { method = "GET", body } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    ...(body === undefined
      ? {}
      : {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    // Some successful responses may not contain JSON.
  }

  if (!response.ok) {
    const error = new Error(
      data.message || data.error || `Error ${response.status}`
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

export function login(username, password) {
  return request("/users/login", {
    method: "POST",
    body: { username, password },
  });
}

export function register(username, email, password) {
  return request("/users/register", {
    method: "POST",
    body: { username, email, password },
  });
}

export function getCurrentUser() {
  return request("/users/current");
}

export function logout() {
  return request("/users/logout", { method: "POST" });
}