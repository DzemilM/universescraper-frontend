import { API_URL } from './config';

export async function login(email, password) {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    body: new URLSearchParams({
        username: email,
        password: password
    })
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || "Login failed");
  }

  return result;
}


export async function signup(email, password) {
  const response = await fetch(`${API_URL}/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username: email,
      password: password
    })
  });

  const result = await response.json();

  if (!response.ok) {
    const message = Array.isArray(result.detail) ? result.detail[0].msg : result.detail;
    throw new Error(message || "Signup failed");
  }

  return result;
}