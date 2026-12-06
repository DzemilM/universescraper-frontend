<script>
  import AuthShell from '../SignIn/AuthShell.svelte'
  import ResendVerification from '../../lib/components/ResendVerification.svelte'
  import { verifyEmail } from '../../lib/api/auth'

  // Opened from the link in the verification email: /verify-email?token=...
  const token = new URLSearchParams(window.location.search).get("token");

  let status = $state("checking"); // "checking" | "verified" | "failed"
  let errorMessage = $state("");

  async function verify() {
    if (!token) {
      status = "failed";
      errorMessage = "This link is missing its code. Open the link from your email again.";
      return;
    }
    try {
      await verifyEmail(token);
      status = "verified";
    } catch (error) {
      status = "failed";
      errorMessage = error.message;
    }
  }

  verify();
</script>

<AuthShell>
  {#if status === "checking"}
    <h1>Checking your link…</h1>
    <p class="subtitle">This only takes a moment.</p>
  {:else if status === "verified"}
    <div role="status">
      <h1>Email verified</h1>
      <p class="subtitle">Your account is ready. Sign in with your username and password.</p>
    </div>
    <a class="btn btn--primary" href="/login">
      <span class="btn__label">Go to sign in</span>
    </a>
  {:else}
    <h1>This link didn't work</h1>
    <div class="form-alert" role="alert">
      <span>{errorMessage}</span>
    </div>
    <p class="subtitle">Links expire after a while. Get a new one sent to your email:</p>
    <ResendVerification />
    <p class="switch"><a class="link" href="/login">Back to sign in</a></p>
  {/if}
</AuthShell>
