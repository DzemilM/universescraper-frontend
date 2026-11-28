<script>
  import Brand from '../../lib/components/Brand.svelte'
  import ThemeToggle from '../../lib/components/ThemeToggle.svelte'
  import AuthVisual from '../SignIn/AuthVisual.svelte'
  import ResendVerification from '../../lib/components/ResendVerification.svelte'
  import GoogleButton from '../../lib/components/GoogleButton.svelte'
  import '../SignIn/SignIn.css'
  import { signup } from '../../lib/api/auth'
  import { validateEmail, validatePassword, validateUsername } from '../../lib/validation'

  let username = $state("");
  let usernameError = $state("");
  let email = $state("");
  let password = $state("");
  let confirmPassword = $state("");
  let emailError = $state("");
  let passwordError = $state("");
  let confirmPasswordError = $state("");
  let formError = $state("");
  let isLoading = $state(false);
  let sentTo = $state(""); // the email the verification link went to; shows the "Check your inbox" screen
  let isPasswordVisible = $state(false);
  let isConfirmPasswordVisible = $state(false);

  async function handleSubmit(event) {
    event.preventDefault();

    formError = "";

    usernameError = validateUsername(username);
    emailError = validateEmail(email);
    passwordError = validatePassword(password);
    confirmPasswordError = password === confirmPassword
      ? ""
      : "Passwords do not match";

    if (usernameError || emailError || passwordError || confirmPasswordError) {
      return;
    }

    isLoading = true;

    try {
      // No login token anymore: the account stays locked until the email link is opened.
      await signup(username.trim(), email.trim(), password);
      sentTo = email.trim();
    } catch (error) {
      formError = error.message;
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
      {#if sentTo}
      <div role="status">
        <h1>Check your inbox</h1>
        <p class="subtitle">
          We sent a link to <strong>{sentTo}</strong>. Open it to verify your account, then sign in.
        </p>
      </div>
      <a class="btn btn--primary" href="/login">
        <span class="btn__label">Go to sign in</span>
      </a>
      <ResendVerification email={sentTo} />
      {:else}
      <h1>Create your account</h1>
      <p class="subtitle">Start building your scraping workspace.</p>

      {#if formError}
        <div class="form-alert" role="alert">
          {formError}
        </div>
      {/if}

      <form onsubmit={handleSubmit}>
        <div class="field" class:is-invalid={usernameError}>
          <label for="username">Username</label>
          <div class="field__control">
            <input
              id="username"
              name="username"
              type="text"
              autocomplete="username"
              autocapitalize="none"
              spellcheck="false"
              placeholder="e.g. jane_doe"
              bind:value={username}
              aria-invalid={usernameError.length > 0}
              aria-describedby="username-hint"
            />
          </div>
          <p class="field__hint" id="username-hint">3–30 letters, numbers or _. You'll use it to sign in.</p>
          <p class="field__error" aria-live="polite">{usernameError}</p>
        </div>

        <div class="field" class:is-invalid={emailError}>
          <label for="email">Email</label>
          <div class="field__control">
            <input
              id="email"
              name="email"
              type="email"
              autocomplete="email"
              placeholder="you@company.com"
              bind:value={email}
              aria-invalid={emailError.length > 0}
            />
          </div>
          <p class="field__error" aria-live="polite">{emailError}</p>
        </div>

        <div class="field field--password" class:is-invalid={passwordError}>
          <label for="password">Password</label>
          <div class="field__control">
            <input
              id="password"
              name="password"
              type={isPasswordVisible ? "text" : "password"}
              autocomplete="new-password"
              placeholder="At least 8 characters"
              bind:value={password}
              aria-invalid={passwordError.length > 0}
            />
            <button
              class="field__toggle"
              type="button"
              aria-label={`${isPasswordVisible ? "Hide" : "Show"} password`}
              aria-pressed={isPasswordVisible}
              onclick={() => isPasswordVisible = !isPasswordVisible}
            >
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
          <p class="field__error" aria-live="polite">{passwordError}</p>
        </div>

        <div class="field field--password" class:is-invalid={confirmPasswordError}>
          <label for="confirm-password">Confirm password</label>
          <div class="field__control">
            <input
              id="confirm-password"
              name="confirm-password"
              type={isConfirmPasswordVisible ? "text" : "password"}
              autocomplete="new-password"
              placeholder="Repeat your password"
              bind:value={confirmPassword}
              aria-invalid={confirmPasswordError.length > 0}
            />
            <button
              class="field__toggle"
              type="button"
              aria-label={`${isConfirmPasswordVisible ? "Hide" : "Show"} password`}
              aria-pressed={isConfirmPasswordVisible}
              onclick={() => isConfirmPasswordVisible = !isConfirmPasswordVisible}
            >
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
          <p class="field__error" aria-live="polite">{confirmPasswordError}</p>
        </div>

        <button
          class="btn btn--primary"
          class:is-loading={isLoading}
          type="submit"
          disabled={isLoading}
        >
          <span class="btn__label">
            Create account
            <svg class="btn__arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
          <span class="btn__spinner" aria-hidden="true"></span>
        </button>
      </form>

      <div class="divider">or</div>

      <!-- Google accounts skip email verification: Google has already checked the email -->
      <GoogleButton text="signup_with" onerror={(message) => formError = message} />

      <p class="switch">
        Already have an account? <a class="link" href="/login">Sign in</a>
      </p>
      {/if}
    </div>

    <footer class="auth__footer">
      <span>© 2026 Universal Scraper</span>
      <a href="/terms">Terms</a>
      <a href="/privacy">Privacy</a>
    </footer>
  </section>
</main>
