import { API_URL } from './config';
import { errorMessage } from './errors';

export async function scrape(url, format, token) {
  const address = `${API_URL}/scrape?url=${encodeURIComponent(url)}&output=${format}`;
  const response = await fetch(address, {
    headers: {
      "Authorization": `Bearer ${token}`
    }
  });

  if (!response.ok) {
    
    if(response.status === 401) {
      localStorage.removeItem("accessToken");
      window.location.href = "/login?expired=1";
    }

    const error = new Error(await errorMessage(response, "Scrape failed"));
    error.status = response.status;
    throw error;
  }

  const type = response.headers.get("content-type");
  
  if(type.includes("json")) {
    return await response.json();
  } else {
    return await response.text();
  }
}
