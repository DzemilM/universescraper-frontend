<script>
  import Brand from '../../lib/components/Brand.svelte'
  import ThemeToggle from '../../lib/components/ThemeToggle.svelte'
  import '../SignIn/SignIn.css'
  import './Scraper.css'
  import { scrape } from '../../lib/api/scraper';
  import { validateUrl } from '../../lib/validation';
  import DataView from './DataView.svelte';
  import { hasValidToken } from '../../lib/token';

  const hadToken = localStorage.getItem("accessToken") !== null; // read before hasValidToken removes an expired one
  if (!hasValidToken()) {
      // had a token → it expired, so the sign-in page explains why you're there
      window.location.href = hadToken ? "/login?expired=1" : "/login";
  }

  // Sites the backend has a custom parser for — shown as quick-fill chips.
  const examples = [
    { label: 'Book', url: 'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html' },
    { label: 'Pokémon', url: 'https://scrapeme.live/shop/Bulbasaur/' },
    { label: 'Car', url: 'https://webscraper.io/test-sites/product/ferrari-f40-1984-c005' },
  ];

  let url = $state("");
  let format = $state("json"); // what the user asks for: "json" | "html"
  let isLoading = $state(false);
  let formError = $state("");
  let view = $state("preview"); // "preview" | "raw"
  let scrapedUrl = $state("");
  let isCopied = $state(false); // true for a moment after copying → button shows "Copied!"
  let canTryHtml = $state(false); // JSON found nothing → offer the full page as HTML

  // Last scraped links, newest first
  const savedRecent = localStorage.getItem("recentScrapes");
  let recent = $state(savedRecent === null ? [] : JSON.parse(savedRecent));

  // The backend's answer: an object for JSON, a string for HTML, null before the first scrape.
  let result = $state(null);

  // $derived = a value Svelte recalculates whenever `result` changes.
  let isHtml = $derived(typeof result === "string");
  let rawText = $derived(isHtml ? result : JSON.stringify(result, null, 2));
  // <base> makes the page's relative images/CSS load from the real site.
  let htmlPreview = $derived(isHtml ? `<base href="${scrapedUrl}">${result}` : "");

  async function handleSubmit(event){

    event?.preventDefault(); // no event when a button starts the scrape from code
    if (isLoading) return;   // one scrape at a time
    clearError();
    url = url.trim(); // cut spaces from pasting, so the backend gets a clean link
    // "example.com" → "https://example.com", so people can skip typing it
    if (url && !url.includes("://")) url = "https://" + url;
    const token = localStorage.getItem("accessToken");
    const urlError = validateUrl(url);

    if (urlError.length > 0) {
      formError = urlError;
      return;
    }

    if (!token) {
      window.location.href = "/login";
      return;
    }

    isLoading = true;

    try {
      result = await scrape(url, format, token);
      scrapedUrl = url;
      recent = [scrapedUrl, ...recent.filter((r) => r !== scrapedUrl)].slice(0, 5);
      localStorage.setItem("recentScrapes", JSON.stringify(recent));
    } catch(error) {
      result = null; // don't leave the previous site's result under this error
      formError = error.message;
      // 404 "No data found" / 422 "Page structure not recognised" → HTML still works
      canTryHtml = format === "json" && (error.status === 404 || error.status === 422);
      if (canTryHtml) formError = "Couldn't turn this page into JSON.";
    } finally {
      isLoading = false;
    }
  
    
  }

  // Switching JSON/HTML after a scrape fetches the page again in the new format.
  function chooseFormat(newFormat) {
    if (newFormat === format) return;
    format = newFormat;
    if (result !== null || canTryHtml) handleSubmit();
  }

  // "Try" and "Recent" buttons: fill the box and scrape right away.
  function scrapeLink(link) {
    url = link;
    handleSubmit();
  }

  function clearError() {
    formError = "";
    canTryHtml = false;
  }

  function logout(){
      localStorage.removeItem("accessToken");
      window.location.href = "/login";
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(rawText); // waits until the browser says yes or no
      isCopied = true;
      setTimeout(() => {
        isCopied = false;
      }, 2000);
    } catch {
      formError = "Couldn't copy. Open the JSON/Code tab, select the text and press Ctrl+C.";
    }
  }

  function downloadResult() {
    const file = new Blob([rawText], { 
      type: isHtml ? "text/html" : "application/json" 
    });
    const link = document.createElement("a");   // 1. make a new <a> link (not on the page)
    link.href = URL.createObjectURL(file);      // 2. give the file a temporary address, point the link at it
    const site = new URL(scrapedUrl).hostname.replace(/^www\./, ""); // "https://www.example.com/x" → "example.com"
    link.download = site + (isHtml ? ".html" : ".json");             // 3. the file name to save as
    link.click();                               // 4. click it from code → download starts
  }

  function clearRecent() {
    recent = [];
    localStorage.removeItem("recentScrapes");
  }

  // "https://www.example.com/page/" → "example.com/page"
  function shortLink(link){
    return link.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  }
</script>

<div class="app">
  <header class="app__top">
    <Brand />
    <div class="app__actions">
      <ThemeToggle />
      <button class="logout" onclick={logout} type="button" aria-label="Log out">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
        </svg>
        <span class="logout__label">Log out</span>
      </button>
    </div>
  </header>

  <main class="app__main">
    <section class="hero">
      <h1>Scrape any page</h1>
      <p class="subtitle">Paste a link and get structured data or the full page back.</p>

      <form class="url-bar" class:is-invalid={formError.length > 0} novalidate onsubmit={handleSubmit}>
        <svg class="url-bar__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
        <label class="sr-only" for="url">Page URL</label>
        <input
          id="url"
          name="url"
          type="url"
          inputmode="url"
          autocomplete="off"
          spellcheck="false"
          placeholder="example.com/product/123"
          bind:value={url}
          oninput={clearError}
        />
        <button class="btn btn--primary url-bar__submit" class:is-loading={isLoading} type="submit" disabled={isLoading}>
          <span class="btn__label">
            Scrape
            <svg class="btn__arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
          <span class="btn__spinner" aria-hidden="true"></span>
        </button>
      </form>

      <div class="hero__options">
        <div class="examples">
          <span>Try:</span>
          {#each examples as example}
            <button class="chip" type="button" onclick={() => scrapeLink(example.url)}>
              {example.label}
            </button>
          {/each}
        </div>

        <div class="format">
          <span id="format-label">Output</span>
          <div class="segmented" role="group" aria-labelledby="format-label">
            <button type="button" aria-pressed={format === "json"} disabled={isLoading} onclick={() => chooseFormat("json")}>JSON</button>
            <button type="button" aria-pressed={format === "html"} disabled={isLoading} onclick={() => chooseFormat("html")}>HTML</button>
          </div>
        </div>
      </div>

      {#if recent.length > 0}
        <div class="recent">
          <span class="recent__label" id="recent-label">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            Recent
          </span>
          <ul class="recent__list" aria-labelledby="recent-label">
            {#each recent as link}
              <li>
                <button 
                  class="recent__item" 
                  type="button" 
                  title={link}
                  onclick={() => scrapeLink(link)}
                  >
                  {shortLink(link)}
                </button>
              </li>
            {/each}
          </ul>
          <button class="recent__clear" onclick={clearRecent} type="button">Clear</button>
        </div>
      {/if}
    </section>

    <div class="form-alert" role="alert" hidden={!formError}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4.5M12 16h.01" />
      </svg>
      <span>{formError}</span>
      {#if canTryHtml}
        <button class="form-alert__action" type="button" onclick={() => chooseFormat("html")}>Try HTML instead</button>
      {/if}
    </div>

    {#if isLoading}
      <section class="result" aria-busy="true">
        <div class="result__head"><span class="skeleton skeleton--title"></span></div>
        <div class="result__body">
          {#each [1, 2, 3, 4] as row}
            <div class="skeleton-row">
              <span class="skeleton skeleton--key"></span>
              <span class="skeleton skeleton--value"></span>
            </div>
          {/each}
        </div>
      </section>
    {:else if result}
      <section class="result">
        <div class="result__head">
          <div class="result__source">
            <span class="badge">{isHtml ? "HTML" : "JSON"}</span>
            <a href={scrapedUrl} target="_blank" rel="noreferrer">{scrapedUrl}</a>
          </div>

          <div class="result__tools">
            <div class="tabs" role="tablist" aria-label="Result view">
              <button role="tab" type="button" aria-selected={view === "preview"} onclick={() => view = "preview"}>Preview</button>
              <button role="tab" type="button" aria-selected={view === "raw"} onclick={() => view = "raw"}>{isHtml ? "Code" : "JSON"}</button>
            </div>
            <button 
              class="icon-btn"
              class:is-copied={isCopied}
              onclick={copyResult}
              type="button"
              aria-label={isHtml ? "Copy HTML" : "Copy JSON"}>
              {#if isCopied}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                <span>Copied!</span>
              {:else}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="9" y="9" width="12" height="12" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
              {/if}
            </button>
            <span class="sr-only" aria-live="polite">{isCopied ? "Copied to clipboard" : ""}</span>
            <button
              class="icon-btn"
              onclick={downloadResult}
              type="button"
              aria-label={isHtml ? "Download HTML file" : "Download JSON file"}
              title={isHtml ? "Download .html" : "Download .json"}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 3v12M7 10l5 5 5-5" />
                <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
              </svg>
            </button>
          </div>
        </div>

        {#if isHtml && format === "json"}
          <p class="result__note">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5M12 8h.01" />
            </svg>
            No structured data for this site yet, so here's the full page instead.
          </p>
        {/if}

        <div class="result__body">
          {#if view === "preview" && isHtml}
            <!-- sandbox="" blocks the scraped page's scripts, forms and popups -->
            <iframe class="page-frame" title="Scraped page preview" sandbox="" srcdoc={htmlPreview}></iframe>
          {:else if view === "preview"}
              <DataView value={result} />
          {:else}
            <pre class="code"><code>{rawText}</code></pre>
          {/if}
        </div>
      </section>
    {:else}
      <section class="empty">
        <svg width="28" height="28" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
          <path d="M2 5V3.5A1.5 1.5 0 0 1 3.5 2H5M11 2h1.5A1.5 1.5 0 0 1 14 3.5V5M14 11v1.5a1.5 1.5 0 0 1-1.5 1.5H11M5 14H3.5A1.5 1.5 0 0 1 2 12.5V11M4.5 8h7" />
        </svg>
        <p>Your results will show up here.</p>
      </section>
    {/if}
  </main>
</div>
