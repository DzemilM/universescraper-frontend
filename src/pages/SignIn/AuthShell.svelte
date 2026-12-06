<script>
  import Brand from '../../lib/components/Brand.svelte'
  import ThemeToggle from '../../lib/components/ThemeToggle.svelte'
  import AuthVisual from './AuthVisual.svelte'
  import './SignIn.css'

  // The sign-in frame (picture on the left, content on the right), shared by
  // the verify-email, forgot-password and reset-password pages.
  let { children } = $props()
</script>

<main class="auth">
  <AuthVisual />

  <section class="auth__panel">
    <header class="auth__top">
      <Brand class="auth__mobile-brand" />
      <ThemeToggle />
    </header>

    <div class="form-wrap">
      {@render children()}
    </div>

    <footer class="auth__footer">
      <span>© 2026 UniverseScrape</span>
      <a href="/terms">Terms</a>
      <a href="/privacy">Privacy</a>
    </footer>
  </section>
</main>
