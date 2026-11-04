<script>
  import Brand from '../../lib/components/Brand.svelte'
  import ThemeToggle from '../../lib/components/ThemeToggle.svelte'
  import './Legal.css'

  // The frame shared by Terms and Privacy. Each page passes its title and text.
  let { title, children } = $props()
</script>

<div class="legal">
  <header class="legal__top">
    <Brand />
    <ThemeToggle />
  </header>

  <main class="legal__main">
    <h1>{title}</h1>
    <p class="legal__updated">Draft, last updated November 2026</p>

    <div class="legal__draft" role="note">
      This is a draft and hasn't been reviewed by a lawyer yet.
    </div>

    <div class="legal__text">
      {@render children()}
    </div>
  </main>

  <footer class="legal__footer">
    <span>© 2026 Universal Scraper</span>
    <a href="/terms">Terms</a>
    <a href="/privacy">Privacy</a>
  </footer>
</div>
