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
  return postJson("/signup", { username: username, email: email, password: password }, "Signup failed");
}

// Always the same answer on purpose, so nobody can find out which emails have accounts.
export async function resendVerification(email) {
  const result = await postJson("/resend-verification", { email: email }, "Couldn't resend the email");
  return result.message;
}

// Same answer as a normal login: { access_token, token_type }
export async function googleLogin(googleToken) {
  return postJson("/auth/google", { token: googleToken }, "Google sign-in failed");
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
