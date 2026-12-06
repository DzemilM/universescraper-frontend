<script>
  import AuthShell from '../SignIn/AuthShell.svelte'
  import { resetPassword } from '../../lib/api/auth'
  import { validatePassword } from '../../lib/validation'

  // Opened from the link in the reset email: /reset-password?token=...
  const token = new URLSearchParams(window.location.search).get("token");

  let password = $state("");
  let confirmPassword = $state("");
  let passwordError = $state("");
  let confirmPasswordError = $state("");
  let formError = $state("");
  let isLoading = $state(false);
  let isPasswordVisible = $state(false);
  let isDone = $state(false);

  async function handleSubmit(event) {
    event.preventDefault();
    formError = "";
    passwordError = validatePassword(password);
    confirmPasswordError = password === confirmPassword ? "" : "Passwords do not match";
    if (passwordError || confirmPasswordError) {
      return;
    }

    isLoading = true;
    try {
      await resetPassword(token, password);
      isDone = true;
    } catch (error) {
      formError = error.message;
    } finally {
      isLoading = false;
    }
  }
</script>

<AuthShell>
  {#if !token}
    <h1>This link is incomplete</h1>
    <p class="subtitle">It's missing its code. Open the link from your email again, or ask for a new one.</p>
    <a class="btn btn--primary" href="/forgot-password">
      <span class="btn__label">Get a new link</span>
    </a>
  {:else if isDone}
    <div role="status">
      <h1>Password changed</h1>
      <p class="subtitle">You can now sign in with your new password.</p>
    </div>
    <a class="btn btn--primary" href="/login">
      <span class="btn__label">Go to sign in</span>
    </a>
  {:else}
    <h1>Choose a new password</h1>
    <p class="subtitle">At least 8 characters.</p>

    {#if formError}
      <div class="form-alert" role="alert">
        <span>{formError}. <a class="link" href="/forgot-password">Get a new link</a></span>
      </div>
    {/if}

    <form novalidate onsubmit={handleSubmit}>
      <div class="field field--password" class:is-invalid={passwordError}>
        <label for="password">New password</label>
        <div class="field__control">
          <input
            id="password"
            name="password"
            type={isPasswordVisible ? "text" : "password"}
            autocomplete="new-password"
            placeholder="At least 8 characters"
            bind:value={password}
            aria-invalid={passwordError.length > 0}
            aria-describedby="password-error"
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
        <p class="field__error" id="password-error" aria-live="polite">{passwordError}</p>
      </div>

      <div class="field" class:is-invalid={confirmPasswordError}>
        <label for="confirm-password">Repeat new password</label>
        <div class="field__control">
          <input
            id="confirm-password"
            name="confirm-password"
            type={isPasswordVisible ? "text" : "password"}
            autocomplete="new-password"
            placeholder="Repeat your password"
            bind:value={confirmPassword}
            aria-invalid={confirmPasswordError.length > 0}
            aria-describedby="confirm-error"
          />
        </div>
        <p class="field__error" id="confirm-error" aria-live="polite">{confirmPasswordError}</p>
      </div>

      <button class="btn btn--primary" class:is-loading={isLoading} type="submit" disabled={isLoading}>
        <span class="btn__label">Save new password</span>
        <span class="btn__spinner" aria-hidden="true"></span>
      </button>
    </form>
  {/if}
</AuthShell>
