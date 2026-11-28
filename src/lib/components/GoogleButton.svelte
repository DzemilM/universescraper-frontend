<script>
  import { googleLogin } from '../api/auth'

  // Google's official sign-in button (Google Identity Services).
  // Google hands us a signed token for the chosen account; the backend checks it
  // and answers like a normal login. Hidden when VITE_GOOGLE_CLIENT_ID isn't set.
  //
  // text: "signin_with" | "signup_with" | "continue_with" (Google's own wording)
  // onerror: called with a readable message when something goes wrong
  let { text = "continue_with", onerror } = $props()

  const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  let container = $state();

  function loadGoogleScript() {
    if (window.google?.accounts?.id) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client?hl=en"; // hl=en: English button text, like the rest of the site
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async function handleCredential(response) {
    try {
      const result = await googleLogin(response.credential);
      localStorage.setItem("accessToken", result.access_token);
      window.location.href = "/scraper";
    } catch (error) {
      onerror?.(error.message);
    }
  }

  $effect(() => {
    if (!CLIENT_ID || !container) return;

    loadGoogleScript()
      .then(() => {
        window.google.accounts.id.initialize({ client_id: CLIENT_ID, callback: handleCredential });
        // shortcut: the button keeps the theme it was drawn with, until the page is reloaded
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        window.google.accounts.id.renderButton(container, {
          type: "standard",
          theme: isDark ? "filled_black" : "outline",
          size: "large",
          shape: "rectangular",
          text,
          locale: "en",
          width: Math.min(container.offsetWidth, 400), // Google's maximum is 400px
        });
      })
      .catch(() => onerror?.("Couldn't load Google sign-in. Check your connection and try again."));
  });
</script>

{#if CLIENT_ID}
  <div class="google-button" bind:this={container}></div>
{/if}
