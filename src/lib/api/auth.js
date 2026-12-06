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

// POST a JSON body to the backend and return its JSON answer, or throw a readable error.
async function postJson(path, body, fallback) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(await errorMessage(response, fallback));
  }

  return await response.json();
}

// Confirms the email from the link in the verification email. Doesn't log in, on purpose.
export async function verifyEmail(token) {
  return postJson("/verify", { token: token }, "Invalid or expired verification link");
}

// Always the same answer, so nobody can find out which emails are registered.
export async function forgotPassword(email) {
  const result = await postJson("/forgot-password", { email: email }, "Couldn't send the reset link");
  return result.message;
}

// token comes from the link in the reset email; it works once, for 30 minutes.
export async function resetPassword(token, newPassword) {
  return postJson("/reset-password", { token: token, new_password: newPassword }, "Invalid or expired reset link");
}
