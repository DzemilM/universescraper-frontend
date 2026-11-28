import { API_URL } from './config';
import { errorMessage } from './errors';

export async function login(username, password) {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    body: new URLSearchParams({
        username: username,
        password: password
    })
  });

  if (!response.ok) {
    const error = new Error(await errorMessage(response, "Login failed"));
    error.status = response.status; // lets the page spot 403 "Email is not verified"
    throw error;
  }

  return await response.json();
}


export async function signup(username, email, password) {
  const response = await fetch(`${API_URL}/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username: username,
      email: email,
      password: password
    })
  });

  if (!response.ok) {
    throw new Error(await errorMessage(response, "Signup failed"));
  }

  return await response.json();
}

export async function resendVerification(email) {
  const response = await fetch(`${API_URL}/resend-verification`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email: email
    })
  });

  if (!response.ok) {
    throw new Error(await errorMessage(response, "Couldn't resend the email"));
  }

  // Always the same answer on purpose, so nobody can find out which emails have accounts.
  const result = await response.json();
  return result.message;
}

export async function googleLogin(googleToken) {
  const response = await fetch(`${API_URL}/auth/google`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      token: googleToken
    })
  });

  if (!response.ok) {
    throw new Error(await errorMessage(response, "Google sign-in failed"));
  }

  // Same answer as a normal login: { access_token, token_type }
  return await response.json();
}
