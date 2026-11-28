// The backend address comes from VITE_API_URL: set it in .env locally (see .env.example)
// and in the hosting provider's settings when deployed.
export const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error("VITE_API_URL is not set. Copy .env.example to .env and fill it in.");
}
