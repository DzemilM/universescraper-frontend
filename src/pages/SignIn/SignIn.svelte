<script>
  import Brand from '../../lib/components/Brand.svelte'
  import ThemeToggle from '../../lib/components/ThemeToggle.svelte'
  import AuthVisual from './AuthVisual.svelte'
  import ResendVerification from '../../lib/components/ResendVerification.svelte'
  import GoogleButton from '../../lib/components/GoogleButton.svelte'
  import './SignIn.css'

  import { validatePassword } from '../../lib/validation';
  import { login } from '../../lib/api/auth';
  import { hasValidToken } from '../../lib/token';

  if (hasValidToken()) {
      window.location.href = "/scraper";
  }
  
  const savedUsername = localStorage.getItem("username");
  let username = $state(savedUsername === null ? "" : savedUsername);
  let password = $state("");
  let isPasswordVisible = $state(false);
  let usernameError = $state("");
  let passwordError = $state("");
  // "/login?expired=1" = the scraper sent you here because your login ran out
  const isExpired = new URLSearchParams(window.location.search).has("expired");
  let formError = $state(isExpired ? "Your session ended, please sign in again." : "");
  let needsVerification = $state(false); // true after a 403 → show the Resend email box
  let isCapsLockOn = $state(false);
  let usernameInput;
  let passwordInput;
  let isLoading = $state(false);
  let rememberMe = $state(savedUsername !== null);

  // Only "is it filled in": the backend decides if the username is right.
  function checkUsername(){
    if (username.trim().length === 0) usernameError = "Username is required";
    else if (username.includes("@")) usernameError = "Use your username here, not your email";
    else usernameError = "";
  }

  function checkPassword(){
    passwordError = validatePassword(password);
  }

  async function handleSubmit(event){
    event.preventDefault();
    checkUsername();
    checkPassword();
    if(usernameError.length > 0){
      usernameInput.focus();
      return;
    } else if(passwordError.length > 0){
      passwordInput.focus();
      return;
    }

    formError = "";
    isLoading = true;

    try {
      const result = await login(username.trim(), password);
      if (!result.access_token) {
        throw new Error("Login response did not include an access token");
      }
      localStorage.setItem("accessToken", result.access_token);
      if(rememberMe){
        localStorage.setItem("username", username);
      } else {
        localStorage.removeItem("username");
      }
      
      window.location.href = "/scraper";

    } catch (error) {
      needsVerification = error.status === 403;
      formError = needsVerification
        ? "Your email isn't verified yet. Open the link we sent when you signed up, then sign in again."
        : error.message;
    } finally {
      isLoading = false;
    }
  }

</script>

<main class="auth">
  <AuthVisual />

  <section class="auth__panel">
    <header class="auth__top">
      <Brand class="auth__mobile-brand" />
      <ThemeToggle />
    </header>

    <div class="form-wrap">
      <h1>Welcome back</h1>
      <p class="subtitle">Sign in to your workspace.</p>

      <!-- Form-level error (e.g. wrong password) -->
      <div class="form-alert" role="alert" hidden={!formError}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4.5M12 16h.01" />
        </svg>
        <span>{formError}</span>
      </div>

      {#if needsVerification}
        <ResendVerification />
      {/if}

      <form novalidate onsubmit={handleSubmit}>
        <div class="field" class:is-invalid={usernameError.length > 0}>
          <label for="username">Username (not email)</label>
          <div class="field__control">
            <input
              id="username"
              name="username"
              type="text"
              autocomplete="username"
              autocapitalize="none"
              spellcheck="false"
              placeholder="your_username"
              aria-describedby="username-error"
              bind:value={username}
              aria-invalid={usernameError.length > 0}
              oninput={()=>{
                if(usernameError.length > 0){
                  checkUsername();
                }
              }}
              bind:this={usernameInput}
            />
          </div>
          <p class="field__error" id="username-error" aria-live="polite">{usernameError}</p>
        </div>

        <div class="field field--password" 
             class:is-invalid={passwordError.length > 0}>
          <div class="field__row">
            <label for="password">Password</label>
            <a class="link link--muted" href="/forgot-password">Forgot password?</a>
          </div>
          <div class="field__control">
            <input
              id="password"
              name="password"
              type={isPasswordVisible ? "text" : "password"}
              autocomplete="current-password"
              placeholder="••••••••"
              aria-describedby="password-error caps-hint"
              bind:value={password}
              aria-invalid={passwordError.length > 0}
              onblur={()=>{
                isCapsLockOn = false;
                // Only warn about something typed; an empty box is checked when you press Sign in
                if (password.length > 0) {
                  checkPassword();
                }
              }}
              oninput={()=>{
                if(passwordError.length > 0){
                  checkPassword();
                }
              }}
              onkeyup={(event)=>{
                isCapsLockOn = event.getModifierState("CapsLock");
              }}
              bind:this={passwordInput}
            />
            <button 
            class="field__toggle" 
            type="button" 
            aria-label={`${isPasswordVisible ? "Hide" : "Show"} password`} 
            aria-pressed={isPasswordVisible} 
            onclick={()=>isPasswordVisible = !isPasswordVisible}>
              <svg class="icon-show" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <svg class="icon-hide" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19" />
                <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                <path d="m2 2 20 20" />
              </svg>
            </button>
          </div>
          <p class="field__hint" id="caps-hint" hidden={!isCapsLockOn}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 4 4 12h4v6h8v-6h4z" />
            </svg>
            Caps Lock is on
          </p>
          <p class="field__error" id="password-error" aria-live="polite">{passwordError}</p>
        </div>

        <label class="check">
          <input bind:checked={rememberMe} type="checkbox" name="remember" />
          <span class="check__box">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          Remember me
        </label>

        <button class="btn btn--primary" class:is-loading={isLoading} type="submit" disabled={isLoading}>
          <span class="btn__label">
            Sign in
            <svg class="btn__arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
          <span class="btn__spinner" aria-hidden="true"></span>
        </button>
      </form>

      <div class="divider">or</div>

      <GoogleButton onerror={(message) => formError = message} />

      <p class="switch">
        New to UniverseScrape? <a class="link" href="/signup">Create an account</a>
      </p>
    </div>

    <footer class="auth__footer">
      <span>© 2026 UniverseScrape</span>
      <a href="/terms">Terms</a>
      <a href="/privacy">Privacy</a>
    </footer>
  </section>
</main>
