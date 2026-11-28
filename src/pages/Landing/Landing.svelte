<script>
  import Brand from '../../lib/components/Brand.svelte'
  import ThemeToggle from '../../lib/components/ThemeToggle.svelte'
  import ScrapeScene from '../SignIn/ScrapeScene.svelte'
  import { hasValidToken } from '../../lib/token'
  import '../SignIn/SignIn.css'
  import './Landing.css'

  // Already signed in? Skip the front page and go straight to the app.
  if (hasValidToken()) {
    window.location.href = "/scraper";
  }

  const steps = [
    { title: 'Paste a link', text: 'Any page that starts with http:// or https://.' },
    { title: 'Pick JSON or HTML', text: 'JSON gives you the data on the page, like a name, price or author, when the site provides it. HTML gives you the whole page.' },
    { title: 'Read, copy or download', text: 'See it as a tidy list, raw JSON or a live preview. Then copy it or save it as a file.' },
  ];
</script>

<div class="landing">
  <header class="landing__top">
    <Brand />
    <nav class="landing__nav" aria-label="Account">
      <ThemeToggle />
      <a class="landing__signin" href="/login">Sign in</a>
    </nav>
  </header>

  <main>
    <section class="hero">
      <div class="hero__copy">
        <h1>Turn any page into <span class="hl">clean data.</span></h1>
        <p class="hero__lead">
          Paste a link and get the page back as structured JSON, or as the full HTML.
          No code, no setup.
        </p>
        <div class="hero__actions">
          <a class="btn btn--primary" href="/signup">
            <span class="btn__label">
              Get started
              <svg class="btn__arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </a>
          <a class="btn btn--ghost" href="/login">
            <span class="btn__label">I have an account</span>
          </a>
        </div>
      </div>

      <div class="hero__visual" aria-hidden="true">
        <ScrapeScene />
      </div>
    </section>

    <section class="steps" aria-labelledby="steps-title">
      <h2 id="steps-title">How it works</h2>
      <ol class="steps__list">
        {#each steps as step}
          <li>
            <b>{step.title}</b>
            <span>{step.text}</span>
          </li>
        {/each}
      </ol>
    </section>
  </main>

  <footer class="landing__footer">
    <span>© 2026 Universal Scraper</span>
    <a href="/terms">Terms</a>
    <a href="/privacy">Privacy</a>
  </footer>
</div>
