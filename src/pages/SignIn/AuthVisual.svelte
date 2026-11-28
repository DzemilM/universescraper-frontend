<script>
  import Brand from '../../lib/components/Brand.svelte'
  import ScrapeScene from './ScrapeScene.svelte'
  import './AuthVisual.css'

  // The left panel on sign-in and sign-up. Purely decorative, no logic needed.
</script>

<section class="auth__visual" aria-hidden="true">
  <Brand />

  <ScrapeScene />

  <div class="visual__copy">
    <h2>Turn any page into <span class="hl">clean data.</span></h2>
    <p>Point, scrape, export. Your scrapers and datasets are waiting on the other side.</p>
  </div>
</section>
