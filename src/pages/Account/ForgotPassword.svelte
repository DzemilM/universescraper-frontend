<script>
  import AuthShell from '../SignIn/AuthShell.svelte'
  import { forgotPassword } from '../../lib/api/auth'
  import { validateEmail } from '../../lib/validation'

  let email = $state("");
  let emailError = $state("");
  let formError = $state("");
  let isLoading = $state(false);
  let sentTo = $state(""); // shows the "Check your inbox" screen

  async function handleSubmit(event) {
    event.preventDefault();
    formError = "";
    emailError = validateEmail(email);
    if (emailError) {
      return;
    }

    isLoading = true;
    try {
      await forgotPassword(email.trim());
      // Same screen whether or not the email has an account, like the backend.
      sentTo = email.trim();
    } catch (error) {
      formError = error.message;
    } finally {
      isLoading = false;
    }
  }
</script>

<AuthShell>
  {#if sentTo}
    <div role="status">
      <h1>Check your inbox</h1>
      <p class="subtitle">
        If <strong>{sentTo}</strong> has an account, we sent it a link to choose a new password.
        The link works once, for 30 minutes.
      </p>
    </div>
    <a class="btn btn--primary" href="/login">
      <span class="btn__label">Back to sign in</span>
    </a>
  {:else}
    <h1>Forgot your password?</h1>
    <p class="subtitle">Enter the email you signed up with and we'll send you a link to choose a new one.</p>

    {#if formError}
      <div class="form-alert" role="alert"><span>{formError}</span></div>
    {/if}

    <form novalidate onsubmit={handleSubmit}>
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
            aria-describedby="email-error"
          />
        </div>
        <p class="field__error" id="email-error" aria-live="polite">{emailError}</p>
      </div>

      <button class="btn btn--primary" class:is-loading={isLoading} type="submit" disabled={isLoading}>
        <span class="btn__label">Send reset link</span>
        <span class="btn__spinner" aria-hidden="true"></span>
      </button>
    </form>

    <p class="switch">Remembered it? <a class="link" href="/login">Sign in</a></p>
  {/if}
</AuthShell>
