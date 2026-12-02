const API_URL = import.meta.env.DEV
  ? "http://localhost:5001/api"
  : "/api";

export async function apiRequest(endpoint, method = "GET", body) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    ...(body !== undefined && {
      body: JSON.stringify(body),
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

export function getProfile() {
  return apiRequest("/profile");
}

export function updateProfile(profile) {
  return apiRequest("/profile", "PUT", profile);
}