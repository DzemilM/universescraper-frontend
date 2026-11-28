<script>
  import { googleLogin } from '../api/auth'

  // "Continue with Google" in our own style. Google's official button (Google Identity
  // Services) sits invisibly on top of it and takes the click, because only that button
  // can hand us the signed token the backend checks. Hidden when VITE_GOOGLE_CLIENT_ID isn't set.
  //
  // onerror: called with a readable message when something goes wrong
  let { onerror } = $props()

  const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  let container = $state();

  function loadGoogleScript() {
    if (window.google?.accounts?.id) {
      return Promise.resolve();
    }
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client?hl=en";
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
        window.google.accounts.id.renderButton(container, {
          type: "standard",
          size: "large",
          text: "continue_with",
          locale: "en",
          width: Math.min(container.offsetWidth, 400), // Google's maximum is 400px
        });
      })
      .catch(() => onerror?.("Couldn't load Google sign-in. Check your connection and try again."));
  });
</script>

{#if CLIENT_ID}
  <div class="google-button">
    <!-- What people see. Clicks and keyboard focus go to Google's button on top. -->
    <div class="btn btn--ghost" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      Continue with Google
    </div>
    <!-- Google's real button, invisible, stretched over ours -->
    <div class="google-button__real" bind:this={container}></div>
  </div>
{/if}
