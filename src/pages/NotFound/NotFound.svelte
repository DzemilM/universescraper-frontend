<script>
  import Brand from '../../lib/components/Brand.svelte'
  import ThemeToggle from '../../lib/components/ThemeToggle.svelte'
  import '../SignIn/SignIn.css'
  import './NotFound.css'

  const address = window.location.pathname;
</script>

<div class="not-found">
  <header class="not-found__top">
    <Brand />
    <ThemeToggle />
  </header>

  <main class="not-found__main">
    <p class="not-found__code">404</p>
    <h1>This page doesn't exist</h1>
    <p class="subtitle">
      Nothing was found at <code class="not-found__address">{address}</code>.
      Check the address, or head back.
    </p>
    <a class="btn btn--primary not-found__home" href="/">
      <span class="btn__label">
        Back to Universal Scraper
        <svg class="btn__arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </a>
  </main>
</div>
