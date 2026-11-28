<script>
  import { resendVerification } from '../api/auth'
  import { validateEmail } from '../validation'

  // Asks the backend to send the verification link again.
  // Pass `email` when it's already known (after sign-up); otherwise the user types it in.
  let { email = "" } = $props()

  let typedEmail = $state("");
  let status = $state("");
  let isSending = $state(false);

  async function resend(event){
    event.preventDefault();
    const address = (email || typedEmail).trim();

    status = validateEmail(address);
    if (status) {
      return;
    }

    isSending = true;
    try {
      status = await resendVerification(address);
    } catch (error) {
      status = error.message;
    } finally {
      isSending = false;
    }
  }
</script>

<form class="resend" novalidate onsubmit={resend}>
  {#if !email}
    <div class="field">
      <label for="resend-email">Email you signed up with</label>
      <div class="field__control">
        <input
          id="resend-email"
          name="email"
          type="email"
          autocomplete="email"
          placeholder="you@company.com"
          bind:value={typedEmail}
        />
      </div>
    </div>
  {/if}

  <button class="btn btn--ghost" class:is-loading={isSending} type="submit" disabled={isSending}>
    <span class="btn__label">Resend email</span>
    <span class="btn__spinner" aria-hidden="true"></span>
  </button>

  <p class="resend__status" aria-live="polite">{status}</p>
</form>
