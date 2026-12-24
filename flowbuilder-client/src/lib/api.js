const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// Calls the backend with the stored token. Throws ApiError on any failure;
// a 401 also clears the session, and callers redirect to /login.
export async function api(path, { method = "GET", body } = {}) {
  const token = localStorage.getItem("token");
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach the server. Is the backend running?", 0);
  }

  const data = await response.json().catch(() => null);
  if (response.status === 401) localStorage.clear();
  if (!response.ok || !data?.success) {
    throw new ApiError(data?.message || "Something went wrong on the server.", response.status);
  }
  return data;
}
